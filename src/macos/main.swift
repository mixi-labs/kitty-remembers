import AppKit
import WebKit
import Carbon.HIToolbox
import ServiceManagement

let testing=CommandLine.arguments.contains("--self-check")
// Keep the original on-disk directory across display name changes.
let root:URL = testing ? FileManager.default.temporaryDirectory.appendingPathComponent("CatDaysTest-"+UUID().uuidString) : FileManager.default.urls(for:.applicationSupportDirectory,in:.userDomainMask)[0].appendingPathComponent("猫与日子",isDirectory:true)
final class Panel:NSPanel {
    override var canBecomeKey:Bool {true}
    override var canBecomeMain:Bool {true}
}
final class Paper:WKWebView {
    override func acceptsFirstMouse(for event:NSEvent?)->Bool{true}
    override func performKeyEquivalent(with event:NSEvent)->Bool{
        if event.modifierFlags.intersection(.deviceIndependentFlagsMask) == .command {
            if let action=["c":"copy:","x":"cut:","v":"paste:","a":"selectAll:","z":"undo:"][event.charactersIgnoringModifiers ?? ""]{
                return NSApp.sendAction(NSSelectorFromString(action),to:nil,from:self)
            }
            if event.charactersIgnoringModifiers=="q"{NSApp.terminate(nil);return true}
            if event.charactersIgnoringModifiers=="w"{app.hide();return true}
        }
        return super.performKeyEquivalent(with:event)
    }
}
final class Days:NSObject,NSApplicationDelegate,NSWindowDelegate,WKNavigationDelegate,WKUIDelegate,WKScriptMessageHandlerWithReply {
    let store=Store(root)
    let disk=DispatchQueue(label:"local.maoyurizi.files",qos:.userInitiated)
    var panel:Panel!,tab:NSPanel!,web:Paper!,item:NSStatusItem!
    var hot:EventHotKeyRef?,handler:EventHandlerRef?,shortcut=""
    var hidden=true,pinned=false,wide=false,ready=false,quick=false,modal=false,leaving=false
    var screen:NSScreen?
    var edge=testing ? EdgePosition():EdgePosition.read()
    var outside:Date?,hovered=false
    let dayPicker=DayPicker()
    var login=NSMenuItem()
    func applicationDidFinishLaunching(_ note:Notification){
        if !testing {
            let peers=NSRunningApplication.runningApplications(withBundleIdentifier:Bundle.main.bundleIdentifier!).filter{$0.processIdentifier != ProcessInfo.processInfo.processIdentifier}
            if let first=peers.first{first.activate(options:.activateIgnoringOtherApps);exit(0)}
            wide=UserDefaults.standard.bool(forKey:"wide")
        }
        screen=NSScreen.main
        panel=Panel(contentRect:.zero,styleMask:[.borderless],backing:.buffered,defer:false)
        tab=NSPanel(contentRect:.zero,styleMask:[.borderless,.nonactivatingPanel],backing:.buffered,defer:false)
        for win in [panel!,tab!]{
            win.level = .floating;win.collectionBehavior=[.canJoinAllSpaces,.fullScreenAuxiliary,.stationary,.ignoresCycle]
            win.isOpaque=false;win.backgroundColor = .clear;win.hasShadow=true;win.hidesOnDeactivate=false
            win.isReleasedWhenClosed=false;win.animationBehavior = .none
        }
        panel.delegate=self
        panel.title="小猫记得"
        let handle=Tab();handle.toolTip="小猫记得 · 按住拖动，松手贴边";tab.contentView=handle
        let cfg=WKWebViewConfiguration()
        cfg.websiteDataStore = .nonPersistent()
        cfg.userContentController.addScriptMessageHandler(self,contentWorld:.page,name:"days")
        web=Paper(frame:.zero,configuration:cfg)
        web.navigationDelegate=self;web.uiDelegate=self
        let container=NSView()
        container.wantsLayer=true;container.layer?.cornerRadius=14;container.layer?.masksToBounds=true
        panel.contentView=container;web.autoresizingMask=[.width,.height];container.addSubview(web)
        place()
        web.frame=container.bounds
        registerKeys()
        if !testing{makeMenu()}
        web.loadFileURL(pageURL,allowingReadAccessTo:pageURL.deletingLastPathComponent())
        NotificationCenter.default.addObserver(self,selector:#selector(screensChanged),name:NSApplication.didChangeScreenParametersNotification,object:nil)
        NSWorkspace.shared.notificationCenter.addObserver(self,selector:#selector(screensChanged),name:NSWorkspace.didWakeNotification,object:nil)
        if testing {
            DispatchQueue.main.asyncAfter(deadline:.now()+28){print("SELF CHECK timeout");exit(2)}
        }else{
            if !UserDefaults.standard.bool(forKey:"opened"){show();UserDefaults.standard.set(true,forKey:"opened")}
            else {tab.orderFrontRegardless()}
            Timer.scheduledTimer(withTimeInterval:0.32,repeats:true){[weak self] _ in self?.watchEdge()}
        }
    }
    var pageURL:URL{Bundle.main.url(forResource:"index",withExtension:"html")!}
    func registerKeys(){
        var spec=EventTypeSpec(eventClass:OSType(kEventClassKeyboard),eventKind:UInt32(kEventHotKeyPressed))
        let status=InstallEventHandler(GetApplicationEventTarget(),{_,_,p in
            guard let p=p else{return OSStatus(eventNotHandledErr)}
            let owner=Unmanaged<Days>.fromOpaque(p).takeUnretainedValue()
            DispatchQueue.main.async{owner.show(write:true)}
            return noErr
        },1,&spec,Unmanaged.passUnretained(self).toOpaque(),&handler)
        guard status==noErr else{return}
        for (mods,name) in [(cmdKey|optionKey,"⌘⌥N"),(cmdKey|optionKey|shiftKey,"⌘⌥⇧N")]{
            if RegisterEventHotKey(UInt32(kVK_ANSI_N),UInt32(mods),EventHotKeyID(signature:0x43415444,id:1),GetApplicationEventTarget(),0,&hot)==noErr {shortcut=name;break}
        }
    }
    func makeMenu(){
        item=NSStatusBar.system.statusItem(withLength:NSStatusItem.squareLength)
        item.button?.image=menuCat()
        item.button?.toolTip="小猫记得  "+shortcut
        let menu=NSMenu()
        func add(_ text:String,_ action:Selector)->NSMenuItem{
            let entry=NSMenuItem(title:text,action:action,keyEquivalent:"");entry.target=self;menu.addItem(entry);return entry
        }
        _=add("写随笔　"+(shortcut.isEmpty ? "快捷键被占用" : shortcut),#selector(writeNow))
        _=add("展开或收起",#selector(toggle))
        menu.addItem(.separator())
        login=add("登录时自动启动",#selector(changeLogin))
        updateLogin()
        _=add("打开本地数据文件夹",#selector(folder))
        menu.addItem(.separator())
        _=add("退出小猫记得",#selector(quit))
        item.menu=menu
    }
    func updateLogin(){login.state=SMAppService.mainApp.status == .enabled ? .on : .off}
    @objc func changeLogin(){
        do{
            let service=SMAppService.mainApp
            switch service.status{
            case .enabled:try service.unregister()
            case .requiresApproval:SMAppService.openSystemSettingsLoginItems()
            default:try service.register()
            }
            if service.status == .requiresApproval{SMAppService.openSystemSettingsLoginItems()}
        }catch{NSApp.presentError(error)}
        updateLogin()
    }
    @objc func folder(){NSWorkspace.shared.open(root)}
    @objc func quit(){NSApp.terminate(nil)}
    @objc func writeNow(){show(write:true)}
    @objc func toggle(){if hidden{show()}else{hide()}}
    @objc func screensChanged(){
        screen=NSScreen.screens.first(where:{$0==screen}) ?? NSScreen.main
        place()
        if ready{web.evaluateJavaScript("updateDay()")}
    }
    func place(){
        guard let area=(screen ?? NSScreen.main)?.visibleFrame else{return}
        let w=min(wide ? 1000:424,area.width-16),h=min(wide ? 788:752,area.height-20)
        let handle=edge.frame(area)
        let y=max(area.minY+10,min(area.maxY-h-10,handle.midY-h/2))
        panel.setFrame(NSRect(x:edge.left ? area.minX+8:area.maxX-w-8,y:floor(y),width:w,height:h),display:true)
        (tab.contentView as? Tab)?.dockedLeft=edge.left
        tab.setFrame(handle,display:true)
    }
    func show(write:Bool=false,hover:Bool=false){
        if modal{return}
        if !hover{screen=NSScreen.screens.first{$0.frame.contains(NSEvent.mouseLocation)} ?? screen}
        outside=nil;hidden=false;hovered=hover;tab.orderOut(nil);place()
        if hover{panel.orderFrontRegardless()}
        else{
            NSApp.activate(ignoringOtherApps:true);panel.makeKeyAndOrderFront(nil)
            panel.makeFirstResponder(web)
        }
        if write{quick=true}
        if ready{
            web.evaluateJavaScript(quick ? "summon()" : "updateDay()")
            quick=false
        }
    }
    func hide(){
        guard !hidden,!modal else{return}
        if ready{web.evaluateJavaScript("void flush()")}
        hidden=true;outside=nil;panel.orderOut(nil);tab.orderFrontRegardless()
        if NSApp.isActive && !testing {NSApp.deactivate()}
    }
    func watchEdge(){
        guard !hidden,!pinned,!modal,panel.attachedSheet==nil,NSEvent.pressedMouseButtons==0 else{outside=nil;return}
        if panel.frame.insetBy(dx:-10,dy:-6).contains(NSEvent.mouseLocation){outside=nil;return}
        if outside==nil{outside=Date();return}
        if Date().timeIntervalSince(outside!)>1.4{
            outside=Date()
            web.evaluateJavaScript("busy()"){[weak self] busy,_ in
                guard let self=self,!self.hidden,!self.pinned,self.outside != nil,!self.panel.frame.insetBy(dx:-10,dy:-6).contains(NSEvent.mouseLocation) else{return}
                if self.hovered || (busy as? Bool) != true{self.hide()}
            }
        }
    }
    func windowDidBecomeKey(_ notification:Notification){hovered=false}
    func applicationDidResignActive(_ notification:Notification){scheduleCollapse()}
    func windowDidResignKey(_ notification:Notification){scheduleCollapse()}
    private func scheduleCollapse(){
        DispatchQueue.main.asyncAfter(deadline:.now()+0.16){
            if !self.hidden && !self.pinned && (!NSApp.isActive || !self.panel.isKeyWindow) && !self.modal && !self.hovered && self.panel.attachedSheet==nil && !self.leaving{self.hide()}
        }
    }
    func applicationShouldHandleReopen(_ sender:NSApplication,hasVisibleWindows flag:Bool)->Bool{show();return true}
    func applicationShouldTerminate(_ sender:NSApplication)->NSApplication.TerminateReply{
        if !ready || testing{return .terminateNow}
        if leaving{return .terminateLater}
        leaving=true
        web.callAsyncJavaScript("return await flush()",arguments:[:],in:nil,in:.page){result in
            let ok=(try? result.get()) as? Bool == true
            self.leaving=false
            if !ok{self.show()}
            sender.reply(toApplicationShouldTerminate:ok)
        }
        return .terminateLater
    }
    func applicationWillTerminate(_ notification:Notification){
        if let key=hot{UnregisterEventHotKey(key)}
        if let ref=handler{RemoveEventHandler(ref)}
    }
    func webView(_ webView:WKWebView,decidePolicyFor action:WKNavigationAction,decisionHandler:@escaping(WKNavigationActionPolicy)->Void){
        decisionHandler(action.targetFrame?.isMainFrame==true && action.request.url==pageURL ? .allow:.cancel)
    }
    func webViewWebContentProcessDidTerminate(_ webView:WKWebView){ready=false;webView.reload()}
    func webView(_ webView:WKWebView,runOpenPanelWith parameters:WKOpenPanelParameters,initiatedByFrame frame:WKFrameInfo,completionHandler:@escaping ([URL]?)->Void){
        modal=true
        let picker=NSOpenPanel()
        picker.canChooseDirectories=false;picker.allowsMultipleSelection=parameters.allowsMultipleSelection
        picker.beginSheetModal(for:panel){response in
            completionHandler(response == .OK ? picker.urls:nil);self.modal=false
        }
    }
    func userContentController(_ controller:WKUserContentController,didReceive message:WKScriptMessage,replyHandler reply:@escaping(Any?,String?)->Void){
        guard message.frameInfo.isMainFrame,let args=message.body as? [String:Any],let action=args["action"] as? String else{reply(nil,"无效操作");return}
        let id=args["id"] as? String ?? ""
        switch action{
        case "ready":
            ready=true;reply(true,nil)
            if quick{show(write:true)}
            if testing {
                DispatchQueue.main.asyncAfter(deadline: .now()+0.25) {
                    #if UI_CHECK
                    self.runUI()
                    #else
                    self.runTest()
                    #endif
                }
            }
        case "hide":hide();reply(true,nil)
        case "folder":folder();reply(true,nil)
        case "width":
            wide=args["wide"] as? Bool ?? false
            if !testing{UserDefaults.standard.set(wide,forKey:"wide")}
            place();reply(true,nil)
        case "pin":pinned=args["fixed"] as? Bool ?? false;reply(true,nil)
        case "date":
            guard !modal else{reply("",nil);return}
            modal=true
            dayPicker.open(args,in:web){ value in
                self.modal=false
                reply(value,nil)
                if !NSApp.isActive{self.scheduleCollapse()}
            }
        case "exportFolder":
            guard !modal,let entries=args["entries"] as? [[String:String]],let text=args["text"] as? String,let name=args["name"] as? String else{reply(nil,"导出参数无效");return}
            let chooser=NSOpenPanel()
            chooser.canChooseDirectories=true;chooser.canChooseFiles=false;chooser.canCreateDirectories=true
            chooser.prompt="导出到这里";chooser.message="选择存放全部记录和附件的文件夹"
            modal=true
            chooser.beginSheetModal(for:panel){response in
                self.modal=false
                guard response == .OK,let dest=chooser.url else{reply(false,nil);return}
                self.disk.async{
                    do{
                        _=try self.store.exportFolder(to:dest,text:text,entries:entries,name:name)
                        DispatchQueue.main.async{reply(true,nil)}
                    }catch{DispatchQueue.main.async{reply(nil,error.localizedDescription)}}
                }
            }
        case "download","export":
            let save=NSSavePanel()
            save.nameFieldStringValue=((args["name"] as? String ?? "随笔.md") as NSString).lastPathComponent
            modal=true
            save.beginSheetModal(for:panel){response in
                self.modal=false
                guard response == .OK,let dest=save.url else{reply(false,nil);return}
                do{
                    let data:Data
                    if action=="download"{data=try Data(contentsOf:self.store.file(id),options:.mappedIfSafe)}
                    else{data=Data((args["text"] as? String ?? "").utf8)}
                    try data.write(to:dest,options:.atomic);reply(true,nil)
                }catch{reply(nil,error.localizedDescription)}
            }
        default:
            let shortcut=self.shortcut,wide=self.wide
            disk.async{
                do{
                    var value:Any=true
                    switch action{
                    case "load":value=["data":try self.store.load(),"shortcut":shortcut,"wide":wide] as [String:Any]
                    case "save":try self.store.save(args["data"] as? String ?? "")
                    case "begin":value=try self.store.begin()
                    case "chunk":try self.store.append(id,args["data"] as? String ?? "")
                    case "finish":try self.store.finish(id,args["size"] as? Int ?? -1)
                    case "thumbnail":value=try self.store.thumb(id)
                    default:throw Problem("未知操作")
                    }
                    let response=value
                    DispatchQueue.main.async{reply(response,nil)}
                }catch{DispatchQueue.main.async{reply(nil,error.localizedDescription)}}
            }
        }
    }
    var testStep=0
    var otherWindow:NSWindow?
    func runTest(){
        let code=[
        """
        if (db.seq || !slim || !$('little')) throw Error('empty')
        $('todo').value='散步';$('todo').dispatchEvent(new Event('input',{bubbles:true}))
        $('quick').requestSubmit()
        document.querySelector('#pending .tick').click()
        $('entry').value='**牛奶**';$('entry').dispatchEvent(new Event('input',{bubbles:true}))
        acceptFiles([new File(['abcd'], '样本.txt',{type:'text/plain'})])
        document.querySelector('.topicToggle').click()
        $('draftTags').querySelector('input').value='生活，灵感'
        addNote()
        $('entry').value='草稿';$('entry').dispatchEvent(new Event('input',{bubbles:true}))
        if(!await flush())throw Error($('toast').textContent)
        return 'saved'
        """,
        """
        if(tagText(db.notes[0])!=='#生活 #灵感'||db.notes[0].files[0].size!==4||$('entry').value!=='草稿'||!db.tasks[0].done||document.querySelector('.noteText strong').textContent!=='牛奶')throw Error('reload')
        for(let i=1;i<=12;i++){selectDay('2027-'+pad(i)+'-21');if(!$('painting').getAttribute('aria-label').includes(i+' 月'))throw Error('month')}
        selectDay('2027-11-21');switchSize()
        return 'loaded'
        """,
        """
        if (innerWidth<770 || slim || !document.querySelector('#picture').offsetHeight)throw Error('width '+innerWidth)
        pin();return 'wide'
        """,
        """
        pin();switchSize();return 'narrow'
        """,
        """
        if(document.activeElement!==$('entry')||chosen!==today)throw Error('focus')
        return 'ready'
        """
        ][testStep]
        web.callAsyncJavaScript(code,arguments:[:],in:nil,in:.page){result in
            do{
                print("STEP",self.testStep,try result.get(),self.shortcut)
                self.testStep+=1
                if self.testStep==1{
                    guard let f=try FileManager.default.contentsOfDirectory(at:self.store.files,includingPropertiesForKeys:nil).first,try Data(contentsOf:f)==Data("abcd".utf8) else{throw Problem("missing attachment")}
                    self.ready=false;self.web.reload();return
                }
                if self.testStep==3 && !self.pinned{throw Problem("pin")}
                if self.testStep==4{
                    self.show()
                    DispatchQueue.main.asyncAfter(deadline:.now()+0.5){
                    guard self.panel.isKeyWindow else{print("FAIL window activation");exit(1)}
                    self.otherWindow=NSWindow(contentRect:NSRect(x:130,y:120,width:100,height:70),styleMask:[.titled],backing:.buffered,defer:false)
                    self.otherWindow?.alphaValue=0.01
                    self.otherWindow?.makeKeyAndOrderFront(nil)
                    DispatchQueue.main.asyncAfter(deadline:.now()+0.36){
                        print("after",self.panel.isKeyWindow,self.otherWindow!.isKeyWindow,self.hidden,self.panel.isVisible,self.tab.isVisible,NSApp.isActive,self.pinned,self.hovered)
                        guard self.hidden && self.tab.isVisible && !self.panel.isVisible else{print("FAIL auto-hide");exit(1)}
                        self.otherWindow?.orderOut(nil)
                        var event:EventRef?
                        guard CreateEvent(nil,OSType(kEventClassKeyboard),UInt32(kEventHotKeyPressed),0,0,&event)==noErr,let press=event,SendEventToEventTarget(press,GetApplicationEventTarget())==noErr else{print("FAIL shortcut");exit(1)}
                        DispatchQueue.main.asyncAfter(deadline:.now()+0.3){self.runTest()}
                    }
                    }
                    return
                }
                if self.testStep==5{
                    guard !self.hidden && self.panel.isVisible else{throw Problem("shortcut reveal")}
                    try? FileManager.default.removeItem(at:root)
                    print("PASS");exit(0)
                }
                DispatchQueue.main.asyncAfter(deadline:.now()+0.4){self.runTest()}
            }catch{print("FAIL",error as NSError,(error as NSError).userInfo);exit(1)}
        }
    }
}
let app=Days()
let application=NSApplication.shared
application.setActivationPolicy(.accessory)
application.delegate=app
application.run()
