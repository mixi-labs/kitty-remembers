import AppKit

struct EdgePosition {
    var left=false
    var fraction:CGFloat=0.5
    static let width:CGFloat=31, height:CGFloat=64
    static func read()->Self{
        let defaults=UserDefaults.standard
        let y=defaults.object(forKey:"edgeHeight") as? Double ?? 0.5
        return EdgePosition(left:defaults.bool(forKey:"edgeLeft"),fraction:min(1,max(0,y)))
    }
    func save(){
        UserDefaults.standard.set(left,forKey:"edgeLeft")
        UserDefaults.standard.set(Double(fraction),forKey:"edgeHeight")
    }
    mutating func dock(center:NSPoint,area:NSRect){
        left=center.x<area.midX
        fraction=min(1,max(0,(center.y-area.minY-Self.height/2)/max(1,area.height-Self.height)))
    }
    func frame(_ area:NSRect)->NSRect{
        NSRect(x:left ? area.minX:area.maxX-Self.width,y:round(area.minY+fraction*(area.height-Self.height)),width:Self.width,height:Self.height)
    }
}

func menuCat()->NSImage{
    let image=NSImage(size:NSSize(width:20,height:18),flipped:false){_ in
        NSColor.black.set()
        let head=NSBezierPath()
        head.move(to:NSPoint(x:2.7,y:9.3))
        head.line(to:NSPoint(x:3.5,y:15.8))
        head.line(to:NSPoint(x:7.5,y:13))
        head.curve(to:NSPoint(x:12.5,y:13),controlPoint1:NSPoint(x:9,y:13.5),controlPoint2:NSPoint(x:11,y:13.5))
        head.line(to:NSPoint(x:16.5,y:15.8))
        head.line(to:NSPoint(x:17.3,y:9.3))
        head.curve(to:NSPoint(x:10,y:2.6),controlPoint1:NSPoint(x:18.4,y:4.8),controlPoint2:NSPoint(x:14.7,y:2.6))
        head.curve(to:NSPoint(x:2.7,y:9.3),controlPoint1:NSPoint(x:5.3,y:2.6),controlPoint2:NSPoint(x:1.6,y:4.8))
        head.lineWidth=1.45;head.lineJoinStyle = .round;head.stroke()
        for x:CGFloat in [6.45,11.95] {NSBezierPath(ovalIn:NSRect(x:x,y:8.1,width:1.6,height:2.35)).fill()}
        let whiskers=NSBezierPath()
        for (x,y,u,v) in [(0.6,8.0,4.9,7.3),(0.8,5.0,4.9,6.4),(15.1,7.3,19.4,8.0),(15.1,6.4,19.2,5.0),(9,7.2,10,6.4),(10,6.4,11,7.2)]{
            whiskers.move(to:NSPoint(x:x,y:y));whiskers.line(to:NSPoint(x:u,y:v))
        }
        whiskers.lineWidth=1.15;whiskers.lineCapStyle = .round;whiskers.stroke()
        return true
    }
    image.isTemplate=true
    image.accessibilityDescription="小猫记得"
    return image
}

final class Tab:NSView {
    private var pending:DispatchWorkItem?
    private var start:NSPoint?,offset=NSPoint.zero
    private var dragging=false
    private var pauseUntilExit=false
    var dockedLeft=false{didSet{needsDisplay=true}}
    override func acceptsFirstMouse(for event:NSEvent?)->Bool{true}
    override func resetCursorRects(){addCursorRect(bounds,cursor:.openHand)}
    override func updateTrackingAreas(){
        super.updateTrackingAreas()
        trackingAreas.forEach{removeTrackingArea($0)}
        addTrackingArea(NSTrackingArea(rect:bounds,options:[.mouseEnteredAndExited,.activeAlways,.inVisibleRect],owner:self))
    }
    override func mouseEntered(with event:NSEvent){
        pending?.cancel()
        guard start==nil,!pauseUntilExit else{return}
        let task=DispatchWorkItem{[weak self] in
            guard let self=self,self.start==nil,!self.pauseUntilExit,app.hidden,NSEvent.pressedMouseButtons==0,
                  self.window?.frame.contains(NSEvent.mouseLocation)==true else{return}
            app.show(hover:true)
        }
        pending=task;DispatchQueue.main.asyncAfter(deadline:.now()+0.45,execute:task)
    }
    override func mouseExited(with event:NSEvent){pending?.cancel();pauseUntilExit=false}
    override func mouseDown(with event:NSEvent){
        pending?.cancel()
        guard let win=window else{return}
        start=win.convertPoint(toScreen:event.locationInWindow)
        offset=event.locationInWindow
        dragging=false
    }
    override func mouseDragged(with event:NSEvent){
        guard let start=start,let win=window else{return}
        let p=win.convertPoint(toScreen:event.locationInWindow)
        guard dragging || hypot(p.x-start.x,p.y-start.y)>3 else{return}
        if !dragging{dragging=true;NSCursor.closedHand.push()}
        win.setFrameOrigin(NSPoint(x:p.x-offset.x,y:p.y-offset.y))
    }
    override func mouseUp(with event:NSEvent){
        guard start != nil,let win=window else{return}
        start=nil
        if !dragging{app.show();return}
        dragging=false;NSCursor.pop()
        let point=win.convertPoint(toScreen:event.locationInWindow)
        let display=NSScreen.screens.first{$0.frame.contains(point)} ?? win.screen ?? NSScreen.main
        guard let target=display else{return}
        app.screen=target
        app.edge.dock(center:NSPoint(x:win.frame.midX,y:win.frame.midY),area:target.visibleFrame)
        if !testing{app.edge.save()}
        pauseUntilExit=app.edge.frame(target.visibleFrame).contains(point)
        app.place()
        win.invalidateShadow()
    }
    override func draw(_ dirtyRect:NSRect){
        NSColor(srgbRed:0.99,green:0.98,blue:0.94,alpha:1).setFill()
        NSBezierPath(roundedRect:NSRect(x:dockedLeft ? -12:0,y:0,width:bounds.width+12,height:bounds.height),xRadius:12,yRadius:12).fill()
        let ink=NSColor(srgbRed:0.22,green:0.39,blue:0.29,alpha:1)
        ink.set()
        let face=NSBezierPath()
        face.move(to:NSPoint(x:6,y:42));face.line(to:NSPoint(x:8,y:50));face.line(to:NSPoint(x:13,y:46));face.line(to:NSPoint(x:19,y:46));face.line(to:NSPoint(x:24,y:50));face.line(to:NSPoint(x:26,y:41))
        face.curve(to:NSPoint(x:6,y:42),controlPoint1:NSPoint(x:29,y:31),controlPoint2:NSPoint(x:3,y:31))
        face.lineJoinStyle = .round; face.lineWidth=1.5;face.stroke()
        for x in [12,19] {NSBezierPath(ovalIn:NSRect(x:x,y:40,width:2,height:3)).fill()}
        for y in [14,19,24] {NSBezierPath(ovalIn:NSRect(x:15,y:y,width:2,height:2)).fill()}
    }
}
