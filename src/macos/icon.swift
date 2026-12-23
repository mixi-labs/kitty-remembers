import AppKit
let paper=NSColor(srgbRed:0.998,green:0.986,blue:0.938,alpha:1)
let green=NSColor(srgbRed:0.21,green:0.405,blue:0.317,alpha:1)
let gold=NSColor(srgbRed:1,green:0.75,blue:0.29,alpha:1)
let ink=NSColor(srgbRed:0.57,green:0.23,blue:0.10,alpha:1)
for size in [16,32,128,256,512]{
 for scale in [1,2]{
 let s=size*scale
 let b=NSBitmapImageRep(bitmapDataPlanes:nil,pixelsWide:s,pixelsHigh:s,bitsPerSample:8,samplesPerPixel:4,hasAlpha:true,isPlanar:false,colorSpaceName:.deviceRGB,bytesPerRow:0,bitsPerPixel:0)!
 let ctx=NSGraphicsContext(bitmapImageRep:b)!
 NSGraphicsContext.current=ctx
 let c=ctx.cgContext
 c.scaleBy(x:CGFloat(s)/1024,y:CGFloat(s)/1024)
 c.translateBy(x:0,y:1024);c.scaleBy(x:1,y:-1)
 func round(_ x:Int,_ y:Int,_ w:Int,_ h:Int,_ r:Int,_ color:NSColor){
 color.setFill();NSBezierPath(roundedRect:NSRect(x:x,y:y,width:w,height:h),xRadius:CGFloat(r),yRadius:CGFloat(r)).fill()
 }
 func stroke(_ pts:[(Int,Int)],_ w:CGFloat,_ color:NSColor){
 let p=NSBezierPath();p.lineCapStyle = .round;p.lineJoinStyle = .round;p.lineWidth=w
 for (i,v) in pts.enumerated(){let a=NSPoint(x:v.0,y:v.1);if i==0{p.move(to:a)}else{p.line(to:a)}}
 color.setStroke();p.stroke()
 }
 c.saveGState();c.setShadow(offset:CGSize(width:0,height:-14),blur:18,color:NSColor.black.withAlphaComponent(0.22).cgColor)
 round(91,91,842,849,191,green);c.restoreGState()
 round(91,86,842,822,191,paper)
 round(91,86,842,822,191,paper)
 c.saveGState();NSBezierPath(roundedRect:NSRect(x:91,y:86,width:842,height:822),xRadius:191,yRadius:191).addClip()
 round(85,76,860,219,0,green)
 for x in [290,512,734]{round(x-25,138,50,101,25,paper)}
 let cat=CGMutablePath()
 cat.move(to:CGPoint(x:195,y:622))
 cat.addQuadCurve(to:CGPoint(x:254,y:366),control:CGPoint(x:210,y:490))
 cat.addQuadCurve(to:CGPoint(x:290,y:364),control:CGPoint(x:265,y:343))
 cat.addLine(to:CGPoint(x:416,y:459));cat.addQuadCurve(to:CGPoint(x:610,y:459),control:CGPoint(x:515,y:439))
 cat.addLine(to:CGPoint(x:737,y:364));cat.addQuadCurve(to:CGPoint(x:775,y:373),control:CGPoint(x:766,y:342))
 cat.addQuadCurve(to:CGPoint(x:830,y:629),control:CGPoint(x:821,y:529))
 cat.addCurve(to:CGPoint(x:195,y:622),control1:CGPoint(x:881,y:908),control2:CGPoint(x:142,y:916))
 c.addPath(cat);gold.setFill();c.fillPath()
 for x in [423,598]{round(x-14,565,29,57,14,ink)}
 stroke([(491,640),(512,657),(533,640)],13,ink)
 stroke([(512,657),(512,692)],12,ink)
 stroke([(475,689),(496,699),(512,691),(531,698),(548,686)],12,ink)
 for side in [1,-1]{
 func xx(_ i:Int)->Int{512+side*i}
 stroke([(xx(131),657),(xx(228),637),(xx(331),630)],12,ink)
 stroke([(xx(131),662),(xx(228),674),(xx(318),700)],12,ink)
 }
 c.restoreGState()
 let name="build/CatDays.iconset/icon_\(size)x\(size)"+(scale==1 ? "":"@2x")+".png"
 try b.representation(using:.png,properties:[:])!.write(to:URL(fileURLWithPath:name))
 }
}
