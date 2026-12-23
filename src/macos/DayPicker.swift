import AppKit

// A native single-selection month grid. Dates cross the bridge as local calendar days.
final class DayPicker: NSViewController, NSPopoverDelegate {
    let popover=NSPopover()
    private let calendar: Calendar = {
        var c=Calendar(identifier:.gregorian)
        c.firstWeekday=2
        return c
    }()
    private let format:DateFormatter = {
        let f=DateFormatter()
        f.locale=Locale(identifier:"en_US_POSIX")
        f.dateFormat="yyyy-MM-dd"
        f.timeZone = .current
        return f
    }()
    let sage=NSColor(srgbRed:0.22,green:0.4,blue:0.29,alpha:1)
    let ink=NSColor(srgbRed:0.19,green:0.23,blue:0.19,alpha:1)
    let muted=NSColor(srgbRed:0.42,green:0.46,blue:0.4,alpha:1)
    let paper=NSColor(srgbRed:0.996,green:0.991,blue:0.959,alpha:1)
    private var selected=Date(),month=Date(),limited=false,choice=""
    var finished:((String)->Void)?
    private var nextStart:Date { calendar.date(byAdding:.month,value:1,to:month)! }
    override func loadView(){
        view=NSView(frame:NSRect(x:0,y:0,width:276,height:276))
        view.wantsLayer=true
        view.layer?.backgroundColor=paper.cgColor
        view.appearance=NSAppearance(named:.aqua)
    }
    func open(_ args:[String:Any],in web:NSView,done:@escaping(String)->Void){
        guard let value=args["value"] as? String,let date=format.date(from:value),web.window?.isVisible==true else {done("");return}
        selected=date
        limited=args["limit"] as? Bool ?? false
        month=calendar.dateInterval(of:.month,for:date)!.start
        choice="";finished=done
        _=view
        displayMonth()
        popover.contentViewController=self
        popover.behavior = .transient
        popover.delegate=self
        popover.animates=false
        func number(_ key:String)->CGFloat {CGFloat((args[key] as? NSNumber)?.doubleValue ?? 0)}
        let y=web.isFlipped ? number("y"):web.bounds.height-number("y")-number("height")
        let rect=NSRect(x:number("x"),y:y,width:number("width"),height:number("height"))
        popover.show(relativeTo:rect,of:web,preferredEdge:web.isFlipped ? .maxY:.minY)
        if !popover.isShown{finish()}
    }
    private func finish(){
        let callback=finished;finished=nil
        popover.contentViewController=nil
        callback?(choice)
    }
    func popoverDidClose(_ notification:Notification){finish()}
    @objc func turn(_ sender:NSButton){
        month=calendar.date(byAdding:.month,value:sender.tag,to:month)!
        displayMonth()
    }
    @objc func selectDay(_ sender:NSButton){
        guard sender.isEnabled,let value=calendar.date(byAdding:.day,value:sender.tag-1,to:month),!limited || value<=Date() else{return}
        choice=format.string(from:value)
        popover.performClose(nil)
    }
    override func cancelOperation(_ sender:Any?){popover.performClose(nil)}
    func displayMonth(){
        view.subviews.forEach{$0.removeFromSuperview()}
        func text(_ value:String,_ frame:NSRect,_ font:NSFont,_ color:NSColor)->NSTextField{
            let label=NSTextField(labelWithString:value)
            label.frame=frame;label.font=font;label.textColor=color;label.alignment = .center
            view.addSubview(label);return label
        }
        let m=calendar.component(.month,from:month)
        let year=calendar.component(.year,from:month)
        let label=text("\(year) 年 \(m) 月",NSRect(x:20,y:237,width:150,height:23),.systemFont(ofSize:15,weight:.medium),ink)
        label.alignment = .left
        for side in [-1,1]{
            let name=side==1 ? "下个月":"上个月"
            let arrow=NSButton(image:NSImage(systemSymbolName:side==1 ? "chevron.right":"chevron.left",accessibilityDescription:name)!,target:self,action:#selector(turn))
            arrow.frame=NSRect(x:side==1 ? 229:192,y:235,width:30,height:28)
            arrow.isBordered=false;arrow.contentTintColor=sage
            arrow.tag=side;arrow.toolTip=name
            arrow.isEnabled=side==1 ? (!limited || nextStart<=Date()) && (year<9999 || m<12) : year>1 || m>1
            view.addSubview(arrow)
        }
        for (i,w) in ["一","二","三","四","五","六","日"].enumerated(){
            _=text(w,NSRect(x:12+i*36,y:208,width:36,height:19),.systemFont(ofSize:12),i<5 ? muted:NSColor(srgbRed:0.72,green:0.34,blue:0.18,alpha:1))
        }
        let offset=(calendar.component(.weekday,from:month)+5)%7
        for day in calendar.range(of:.day,in:.month,for:month)!{
            let date=calendar.date(byAdding:.day,value:day-1,to:month)!
            let index=offset+day-1
            let button=NSButton(title:String(day),target:self,action:#selector(selectDay))
            button.frame=NSRect(x:15+index%7*36,y:175-index/7*32,width:30,height:29)
            button.tag=day
            button.setAccessibilityLabel(format.string(from:date))
            button.isBordered=false;button.wantsLayer=true
            button.layer?.cornerRadius=8
            let active=calendar.isDate(selected,inSameDayAs:date)
            let now=calendar.isDateInToday(date)
            let future=limited && date>Date()
            let color=active ? NSColor.white : (future ? muted.withAlphaComponent(0.32):ink)
            button.attributedTitle=NSAttributedString(string:String(day),attributes:[.foregroundColor:color,.font:NSFont(name:active ? "Georgia-Bold":"Georgia",size:14) ?? NSFont.systemFont(ofSize:14)])
            if active{button.layer?.backgroundColor=sage.cgColor}
            else if now{button.layer?.backgroundColor=sage.withAlphaComponent(0.12).cgColor}
            button.isEnabled = !future
            view.addSubview(button)
        }
    }
}
