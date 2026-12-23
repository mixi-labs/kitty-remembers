import AppKit
import WebKit
extension Days {
    func runUI(){
        pinned=true
        show()
        Task { @MainActor in
            func wait(_ ms:UInt64=250) async throws{try await Task.sleep(nanoseconds:ms*1000000)}
            @MainActor func run(_ code:String) async throws {
                _ = try await withCheckedThrowingContinuation { (result:CheckedContinuation<Any, Error>) in web.callAsyncJavaScript(code,arguments:[:],in:nil,in:.page){result.resume(with:$0)} }
            }
            func snap(_ name:String) async throws{
                try await wait()
                let image=try await web.takeSnapshot(configuration:nil)
                let data=NSBitmapImageRep(data:image.tiffRepresentation!)!.representation(using:.png,properties:[:])!
                try data.write(to:URL(fileURLWithPath:"build/"+name+".png"))
            }
            do{
                try await wait(500)
                try await run("""
                const a='2026-12-22'
                today=a
                db.tasks=[{id:1,text:'健身 — 背',due:a,done:'',at:''},{id:2,text:'浇花',due:a,done:a,at:'12:43'}]
                db.notes=[{id:3,text:'今天做了个 app',at:'16:57',date:a,files:[]},{id:4,text:'北窗的光很好看。把路过的面包店和常来晒太阳的猫，画在同一张小地图上。',at:'11:26',date:a,files:[]}]
                db.seq=4;selectDay(a);switchSize()
                """)
                // Observe a changed frame and then the original frame. The first
                // requestAnimationFrame may be delayed on a busy desktop.
                func checkScene(_ canvas:String, _ trigger:String) async throws {
                    try await run("""
                    const view=$('\(canvas)'), ctx=view.getContext('2d')
                    // Compare visible changes, allowing minor WebKit rasterization
                    // noise and ignoring RGB in transparent pixels.
                    const pixels=()=>ctx.getImageData(0,0,view.width,view.height).data
                    const before=pixels()
                    function difference(){
                      const frame=pixels()
                      let count=0
                      for(let i=0;i<before.length;i+=4){
                        if(Math.abs(before[i+3]-frame[i+3])>12 ||
                          (Math.min(before[i+3],frame[i+3])>64 &&
                          Math.max(...[0,1,2].map(k=>Math.abs(before[i+k]-frame[i+k])))>24)) count++
                      }
                      return count/(view.width*view.height)
                    }
                    if(!$('painting').getAttribute('aria-label').includes('围巾和初雪'))throw Error('December scene')
                    $('\(trigger)').click()
                    const start=performance.now()
                    let peak=0, delta=0
                    while(performance.now()-start<5000){
                      await new Promise(resolve=>setTimeout(resolve,140))
                      delta=difference()
                      peak=Math.max(peak,delta)
                      if(peak>0.005 && performance.now()-start>=1800 && delta<0.001)break
                    }
                    if(peak<=0.005)throw Error('\(canvas) animation '+peak)
                    if(delta>=0.001)throw Error('\(canvas) reset '+delta+' peak '+peak)
                    """)
                }
                try await run("""
                // A legacy note stays visible while new tags survive both draft and note snapshots.
                const day=chosen
                const press=(el)=>el.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}))
                const typeTags=(target,text)=>{
                  const box=$(target).parentElement
                  const height=box.offsetHeight
                  document.querySelector('[aria-controls="'+target+'Picker"]').click()
                  const input=$(target).querySelector('input')
                  if(!input.offsetWidth||box.offsetHeight!==height)throw Error('tag popup reflow')
                  input.value=text;press(input)
                  if(input.offsetWidth||document.activeElement!==$('entry'))throw Error('tag popup focus')
                  if($(target).getBoundingClientRect().bottom>$('entry').getBoundingClientRect().top+1)throw Error('draft tag order')
                }
                typeTags('draftTags','工作，灵感，工作')
                if(!await flush()||!JSON.parse(await snapshot()).drafts.some(([date,v])=>date===day&&v.tags?.length===2))throw Error('tag-only draft')
                stepDay(1);stepDay(-1)
                if(document.querySelectorAll('#draftTags .topicList button').length!==2)throw Error('draft tags')
                $('entry').value='春天';$('entry').dispatchEvent(new Event('input',{bubbles:true}))
                addNote()
                const id=db.seq
                if(tagText(note(id))!=='#工作 #灵感'||!markdown().includes('#工作 #灵感')||!allMarkdown().includes('#工作 #灵感'))throw Error('tags')
                if(document.querySelector('.noteBody').firstElementChild.className!=='topicList')throw Error('saved tag order')
                document.querySelector('.note .topic').click()
                if(filteredNotes().length!==1||topicFilter!=='工作')throw Error('filter')
                editNote(id)
                if($('editTags').getBoundingClientRect().bottom>$('text').getBoundingClientRect().top+1)throw Error('edit tag order')
                $('editTags').querySelector('button').click();shut()
                if(note(id).tags.length!==2)throw Error('cancel tags')
                editNote(id);$('editTags').querySelector('button').click();$('save').click()
                if(filteredNotes().length||tagText(note(id))!=='#灵感')throw Error('remove tag')
                listView('notes','')
                if(filteredNotes().length!==2)throw Error('untagged')
                selectDay(day)
                db.notes.shift();db.seq=4
                render()
                stepDay(1)
                stepDay(-1);stepDay(-1);stepDay(1)
                if(chosen!==day||document.querySelector('.pageEdge')||$('content').getAnimations().length)throw Error('instant navigation')
                clearTimeout(toastTimer);$('toast').textContent=''
                if(!await flush())throw Error('tag save')
                """)
                // DOM click() misses WebKit's default focus transfer on mouse down.
                @MainActor func saveOnce(_ setup:String) async throws {
                    try await run(setup)
                    let center="(()=>{const r=$('save').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()"
                    guard let xy=try await web.evaluateJavaScript(center) as? [CGFloat] else{throw Problem("save button bounds")}
                    let point=web.convert(NSPoint(x:xy[0],y:xy[1]),to:nil)
                    for type in [NSEvent.EventType.mouseMoved,.leftMouseDown,.leftMouseUp] {
                        let event=NSEvent.mouseEvent(with:type,location:point,modifierFlags:[],timestamp:ProcessInfo.processInfo.systemUptime,windowNumber:panel.windowNumber,context:nil,eventNumber:1,clickCount:1,pressure:type == .leftMouseDown ? 1:0)!
                        panel.sendEvent(event)
                        try await wait(60)
                    }
                    try await run("""
                    const deadline=performance.now()+1000
                    while($('dialog').open && performance.now()<deadline)await new Promise(done=>setTimeout(done,20))
                    if($('dialog').open)throw Error('first click did not close '+$('dialog').querySelector('h2').textContent)
                    if(!await flush())throw Error('save failed')
                    """)
                }
                try await run("""
                db.notes.push({id:5,text:'随笔',at:'12:03',date:chosen,files:[]})
                db.tasks.push({id:6,text:'待办',due:chosen,done:'',at:''})
                db.seq=6
                """)
                try await saveOnce("editTask(6);$('text').select();document.execCommand('insertText',false,'浇水')")
                try await saveOnce("editNote(5);$('text').select();document.execCommand('insertText',false,'春天')")
                try await run("if(note(5).text!=='春天')throw Error('note body')")
                try await saveOnce("editNote(5);document.querySelector('#edit .topicToggle').click();document.execCommand('insertText',false,'植物')")
                try await run("""
                const saved=JSON.parse((await host('load')).data).db
                const n=saved.notes.find(item=>item.id===5)
                if(n.text!=='春天'||tagText(n)!=='#植物'||saved.tasks.find(item=>item.id===6).text!=='浇水')throw Error('first click content')
                db.notes=db.notes.filter(item=>item.id!==5)
                db.tasks=db.tasks.filter(item=>item.id!==6)
                db.seq=4;persist();render()
                clearTimeout(toastTimer);$('toast').textContent=''
                """)
                print("single-click task, note and pending tag saved to disk")
                try await snap("wide")
                try await checkScene("painting","picture")
                try await run("switchSize()")
                try await snap("narrow")
                try await checkScene("little","sidecat")
                try await run("""
                if(document.querySelector('.todayLine')?.textContent!=='今天'||$('clock')||document.querySelector('.noteTime time').textContent!=='16:57')throw Error('day and note timestamps')
                const h=$('header')
                if(h.parentNode!==$('page'))throw Error('header not fixed')
                const top=h.getBoundingClientRect().top
                const element=document.createElement('div')
                element.style.height='2400px';$('content').append(element)
                $('content').scrollTop=800
                if($('content').scrollTop<400||top!==h.getBoundingClientRect().top)throw Error('scroll')
                element.remove()
                if(h.scrollWidth>h.clientWidth+1)throw Error('narrow overflow')
                $('entry').value='未提交';$('entry').dispatchEvent(new Event('input',{bubbles:true}))
                document.querySelector('[title="前一天"]').click()
                if(chosen!=='2026-12-21'||$('entry').value)throw Error('previous')
                document.querySelector('[title="后一天"]').click()
                if($('entry').value!=='未提交'||$('content').scrollTop>0)throw Error('draft')
                selectDay('2027-01-01');stepDay(-1)
                if(chosen!=='2026-12-31'||!$('painting').getAttribute('aria-label').includes('12 月'))throw Error('year')
                stepDay(1)
                if(chosen!=='2027-01-01'||!$('painting').getAttribute('aria-label').includes('1 月'))throw Error('january')
                selectDay('2028-03-01');stepDay(-1)
                if(chosen!=='2028-02-29')throw Error('leap')
                selectDay(today)
                menu()
                if($('dialog').innerText.includes('排序')||!$('dialog').innerText.includes('导出全部'))throw Error('menu')
                """)
                try await snap("newmenu")
                try await run("""
                document.querySelector('.menu button:nth-child(2)').click()
                if(!$('dialog').innerText.includes('含附件原件'))throw Error('choice')
                """)
                try await snap("all-export")
                try await run("""
                shut()
                db.tasks.push({id:7,due:'2028-01-01',done:'2027-12-31',star:true,text:'跨年完成'})
                db.notes.push({id:8,date:'2021-11-11',at:'19:21',text:'旧随笔',files:[{name:'同名.txt'}]})
                const body=allMarkdown()
                if(!body.includes('旧随笔')||!body.includes('★ 跨年完成')||body.split('跨年完成').length!==2||body.includes('未提交')||!body.includes('同名.txt'))throw Error('all markdown')
                if(markdown().includes('跨年完成'))throw Error('monthly')
                db.tasks.pop();db.notes.pop();db.seq=4
                $('entry').value='';$('entry').dispatchEvent(new Event('input',{bubbles:true}))
                if(!await flush())throw Error('draft reset')
                """)
                let uid=try store.begin()
                try store.append(uid,Data("abc".utf8).base64EncodedString())
                try store.finish(uid,3)
                for _ in 0..<2{
                    let dest=try store.exportFolder(to:root,text:"[纸](<附件/001.txt>)",entries:[["id":uid,"filename":"001.txt"]],name:"小猫记得-示例")
                    guard try String(contentsOf:dest.appendingPathComponent("附件/001.txt"))=="abc" else{throw Problem("attachment copy")}
                }
                let art=menuCat()
                let icon=NSBitmapImageRep(data:art.tiffRepresentation!)!
                try icon.representation(using:.png,properties:[:])!.write(to:URL(fileURLWithPath:"build/menucat.png"))
                print("fixed heading, date navigation, drafts, menu, export OK")
                try await run("""
                if($('bottom').innerText.includes('本地记录')||!$('bottom').innerText.includes('完成 1 件')||$('journal').innerText.includes('全部随笔'))throw Error('footer')
                document.querySelector('.noteTime').click()
                if(document.activeElement!==$('text'))throw Error('edit focus')
                """)
                try await snap("edit")
                try await run("""
                $('text').select()
                document.querySelector('#edit .mdTools button').click()
                if($('text').value!=='**今天做了个 app**')throw Error('markdown')
                $('save').click()
                clearTimeout(toastTimer);$('toast').textContent='';moveTask(1)
                """)
                try await snap("due")
                try await run("""
                document.querySelector('.shortcut[data-offset="1"]').click()
                if($('due').value!==addDay(today,1))throw Error('tomorrow')
                document.querySelector('.shortcut[data-offset="0"]').click()
                if($('due').value!==today)throw Error('today')
                $('duePicker').click()
                """)
                try await wait(400)
                guard dayPicker.popover.isShown else{throw Problem("date panel not shown")}
                for attempt in 1...6 {
                    dayPicker.popover.performClose(nil)
                    try await wait(150)
                    guard !modal && !dayPicker.popover.isShown else{throw Problem("modal not dismissed")}
                    try await run("if($('due').value!==today)throw Error('cancel');$('duePicker').click()")
                    try await wait(220)
                    guard dayPicker.popover.isShown else{throw Problem("retry failure")}
                    print("open",attempt)
                }
                let view=dayPicker.view
                let rep=view.bitmapImageRepForCachingDisplay(in:view.bounds)!
                view.cacheDisplay(in:view.bounds,to:rep)
                try rep.representation(using:.png,properties:[:])!.write(to:URL(fileURLWithPath:"build/native.png"))
                let buttons=view.subviews.compactMap{$0 as? NSButton}
                buttons.first{$0.tag==1}!.performClick(nil)
                try await wait()
                dayPicker.view.subviews.compactMap{$0 as? NSButton}.first{$0.tag==17}!.performClick(nil)
                try await wait(300)
                try await run("""
                if($('due').value!=='2027-01-17')throw Error($('due').value)
                $('save').click()
                if(task(1).due!=='2027-01-17')throw Error('reschedule')
                editTask(2);$('finishedPicker').click()
                """)
                try await wait()
                guard dayPicker.popover.isShown else{throw Problem("second picker")}
                dayPicker.popover.performClose(nil)
                try await wait()
                try await run("""
                shut()
                document.querySelector('.convert').click()
                if($('text').value!=='今天做了个 app')throw Error('conversion')
                $('save').click()
                menu();document.querySelector('.menu button').click()
                if(!document.querySelector('.noteTime').innerText.includes('12.22'))throw Error('collection')
                pin()
                """)
                try await wait(1000)
                try await run("if($('toast').innerText)throw Error('pin');await flush()")
                hide()
                try await wait()
                guard let surface=tab.contentView as? Tab,let area=screen?.visibleFrame else{throw Problem("tab")}
                @MainActor func moveHandle(_ target:NSPoint) throws{
                    @MainActor func mouse(_ type:NSEvent.EventType,_ point:NSPoint)->NSEvent{
                        NSEvent.mouseEvent(with:type,location:point,modifierFlags:[],timestamp:ProcessInfo.processInfo.systemUptime,windowNumber:tab.windowNumber,context:nil,eventNumber:0,clickCount:1,pressure:1)!
                    }
                    let grip=NSPoint(x:15,y:32)
                    surface.mouseDown(with:mouse(.leftMouseDown,grip))
                    surface.mouseDragged(with:mouse(.leftMouseDragged,tab.convertPoint(fromScreen:target)))
                    surface.mouseUp(with:mouse(.leftMouseUp,grip))
                    if !hidden || !tab.isVisible || !area.contains(tab.frame){throw Problem("drag bounds")}
                }
                try moveHandle(NSPoint(x:area.minX+11,y:area.maxY-4))
                guard edge.left,tab.frame.minX==area.minX,tab.frame.maxY==area.maxY,panel.frame.minX==area.minX+8 else{throw Problem("left")}
                try moveHandle(NSPoint(x:area.maxX-8,y:area.minY+4))
                guard !edge.left,tab.frame.maxX==area.maxX,tab.frame.minY==area.minY else{throw Problem("right")}
                print("drag and edge snap OK")
                try? FileManager.default.removeItem(at:root)
                print("UI PASS")
                exit(0)
            }catch{print("FAIL",error,(error as NSError).userInfo);exit(1)}
        }
    }
}
