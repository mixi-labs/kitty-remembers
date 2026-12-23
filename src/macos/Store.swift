import Foundation
import ImageIO
import UniformTypeIdentifiers

struct Problem: LocalizedError {
    let reason: String
    init(_ s:String){reason=s}
    var errorDescription:String? { reason }
}
final class Store {
    let root:URL
    let fm=FileManager.default
    var records:URL { root.appendingPathComponent("记录.json") }
    var previous:URL { root.appendingPathComponent("上次保存.json") }
    var files:URL { root.appendingPathComponent("附件",isDirectory:true) }
    var pending=[String:FileHandle]()
    var readable=false
    init(_ url: URL){root=url}
    func file(_ id:String) throws -> URL {
        guard UUID(uuidString:id) != nil else {throw Problem("附件编号无效")}
        return files.appendingPathComponent(id)
    }
    func validate(_ data:Data) throws -> Set<String> {
        guard let raw=try JSONSerialization.jsonObject(with:data) as? [String:Any],
              raw["version"] as? Int == 1,let db=raw["db"] as? [String:Any],
              db["seq"] is Int,db["tasks"] is [[String:Any]],
              let notes=db["notes"] as? [[String:Any]],let drafts=raw["drafts"] as? [[Any]] else {throw Problem("记录格式异常")}
        var refs=Set<String>()
        for obj in notes+drafts.compactMap({$0.last as? [String:Any]}) {
            if obj["tags"] != nil && !(obj["tags"] is [String]) {throw Problem("随笔标签格式异常")}
            guard let list=obj["files"] as? [[String:Any]] else {throw Problem("附件信息不完整")}
            for entry in list {
                guard let id=entry["id"] as? String, UUID(uuidString:id) != nil else {throw Problem("附件信息不完整")}
                refs.insert(id)
            }
        }
        return refs
    }
    func load() throws -> String {
        readable=false
        try fm.createDirectory(at:files,withIntermediateDirectories:true,attributes:[.posixPermissions:0o700])
        guard fm.fileExists(atPath:records.path) else {
            if fm.fileExists(atPath:previous.path){throw Problem("请检查记录文件和上次保存的副本。")}
            readable=true;return ""
        }
        let data=try Data(contentsOf:records)
        var refs=try validate(data)
        if fm.fileExists(atPath:previous.path){refs.formUnion(try validate(Data(contentsOf:previous)))}
        // Retain referenced files in both generations. Clean only our own old orphan uploads.
        for url in (try? fm.contentsOfDirectory(at:files,includingPropertiesForKeys:[.contentModificationDateKey])) ?? [] {
            guard UUID(uuidString:url.deletingPathExtension().lastPathComponent) != nil,
                  ["","part"].contains(url.pathExtension),!refs.contains(url.lastPathComponent),
                  let date=try? url.resourceValues(forKeys:[.contentModificationDateKey]).contentModificationDate,
                  date.timeIntervalSinceNow < -86400 else {continue}
            try? fm.removeItem(at:url)
        }
        readable=true
        return String(decoding:data,as:UTF8.self)
    }
    func save(_ json:String) throws {
        guard readable else {throw Problem("请先检查原记录。")}
        let data=Data(json.utf8)
        _=try validate(data)
        if fm.fileExists(atPath:records.path){
            let old=try Data(contentsOf:records)
            if old==data{return}
            try old.write(to:previous,options:.atomic)
        }
        try data.write(to:records,options:.atomic)
    }
    func begin() throws -> String {
        let id=UUID().uuidString
        let url=try file(id).appendingPathExtension("part")
        guard fm.createFile(atPath:url.path,contents:nil) else {throw Problem("无法创建附件")}
        pending[id]=try FileHandle(forWritingTo:url)
        return id
    }
    func append(_ id:String,_ encoded:String) throws {
        guard let stream=pending[id], let bytes=Data(base64Encoded:encoded) else{throw Problem("附件读取失败")}
        try stream.write(contentsOf:bytes)
    }
    func finish(_ id:String,_ size:Int) throws {
        guard let stream=pending.removeValue(forKey:id) else {throw Problem("附件保存失败")}
        try stream.close()
        let url=try file(id),src=url.appendingPathExtension("part")
        guard try src.resourceValues(forKeys:[.fileSizeKey]).fileSize==size else {throw Problem("附件不完整")}
        try fm.moveItem(at:src,to:url)
    }
    func thumb(_ id:String) throws -> String {
        let target=NSMutableData()
        let opts:[CFString:Any]=[kCGImageSourceCreateThumbnailFromImageAlways:true,kCGImageSourceCreateThumbnailWithTransform:true,kCGImageSourceThumbnailMaxPixelSize:100]
        guard let src=CGImageSourceCreateWithURL(try file(id) as CFURL,nil),
              let image=CGImageSourceCreateThumbnailAtIndex(src,0,opts as CFDictionary),
              let dest=CGImageDestinationCreateWithData(target,UTType.png.identifier as CFString,1,nil) else {return ""}
        CGImageDestinationAddImage(dest,image,nil)
        guard CGImageDestinationFinalize(dest) else{return ""}
        return "data:image/png;base64,"+target.base64EncodedString()
    }
}

extension Store {
    // Assemble in the destination volume and publish only after every copy succeeded.
    func exportFolder(to parent:URL, text:String,entries:[[String:String]],name:String) throws -> URL {
        let base=(name as NSString).lastPathComponent
        guard base.hasPrefix("小猫记得-") else{throw Problem("文件夹名称无效")}
        let stage=parent.appendingPathComponent(".CatDays-"+UUID().uuidString,isDirectory:true)
        try fm.createDirectory(at:stage,withIntermediateDirectories:false)
        do{
            try Data(text.utf8).write(to:stage.appendingPathComponent("全部记录.md"))
            let folder=stage.appendingPathComponent("附件",isDirectory:true)
            if !entries.isEmpty{try fm.createDirectory(at:folder,withIntermediateDirectories:false)}
            for entry in entries{
                guard let id=entry["id"],let filename=entry["filename"],filename.range(of:"^[0-9]+([.][A-Za-z0-9]+)?$",options:.regularExpression) != nil else{throw Problem("附件名称无效")}
                try fm.copyItem(at:file(id),to:folder.appendingPathComponent(filename))
            }
            var dest=parent.appendingPathComponent(base,isDirectory:true),i=1
            while fm.fileExists(atPath:dest.path){i+=1;dest=parent.appendingPathComponent(base+" \(i)",isDirectory:true)}
            try fm.moveItem(at:stage,to:dest)
            return dest
        }catch{
            try? fm.removeItem(at:stage)
            throw error
        }
    }
}
