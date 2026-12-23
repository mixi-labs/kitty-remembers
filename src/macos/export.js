async function download(name,text){
 try{if(await host('export',{name:name+'.md',text}))toast('已导出文字和附件名')}catch(e){toast('未能导出。'+String(e))}
}
function exportReport(){download('小猫记得-'+chosen.slice(0,7),markdown())}
function exportNotes(){download('随笔-'+today,filteredNotes().map(n=>'## '+n.date+'\n'+noteText(n)).join('\n\n'))}

// Group by scheduled date and note date, even across years. Each task is listed once.
function allMarkdown(files=null){
 const byDate=new Map(),source=new Map(notes().map(n=>[n.id,n]))
 function day(d){
  if(!byDate.has(d))byDate.set(d,{plan:[],journal:[]})
  return byDate.get(d)
 }
 for(const t of ordered())day(t.due).plan.push(t)
 for(const n of notes())day(n.date).journal.push(n)
 const lines=['# 小猫记得 · 全部记录','',tasks().length+' 件待办，已完成 '+tasks().filter(t=>t.done).length+' 件，随笔 '+notes().length+' 条。']
 for(const d of [...byDate.keys()].sort()){
  const {plan,journal}=day(d)
  lines.push('','## '+d)
  if(plan.length)lines.push('','### 待办','')
  for(const t of plan){
   const origin=source.get(t.origin)
   const done=t.done?' · 完成于 '+t.done+(t.at?' '+t.at:''):''
   lines.push('- ['+(t.done?'x':' ')+'] '+(t.star?'★ ':'')+t.text.replaceAll('\n','\n  ')+done)
   if(origin)lines.push('  - 来自 '+origin.date+' '+origin.at+' 的随笔')
  }
  if(journal.length)lines.push('','### 随笔')
  for(const n of journal){
   lines.push('','#### '+n.at,'',n.text)
   if(tagText(n))lines.push('',tagText(n))
   for(const f of n.files){
    const label=f.name.replace(/[\r\n]/g,' ').replace(/[\\[\]]/g,'\\$&')
    lines.push('',files?'附件 ['+label+'](<'+files.get(f)+'>)':'附件　'+label)
   }
  }
 }
 return lines.join('\n')+'\n'
}
function allExportMenu(){
 pop('导出全部',`<p class="minor">所有日期的 ${tasks().length} 件待办、${notes().length} 条随笔，不含输入框草稿。</p>
 <div class="menu"><button onclick="shut();exportFolder()">导出文件夹（含附件原件） ${I('down')}</button>
 <button onclick="shut();download('小猫记得-全部记录-'+today,allMarkdown())">导出 Markdown（仅文字和附件名） ${I('down')}</button>
 <button onclick="agent(true)">准备给 Agent ${I('right')}</button></div>`)
}
async function exportFolder(){
 try{
  if(!await flush())return
  const files=new Map(),entries=[]
  for(const f of notes().flatMap(n=>n.files)){
   if(files.has(f))continue
   const {id,name}=await archive(f)
   const ext=name.match(/\.[a-zA-Z0-9]{1,15}$/)?.[0]||''
   const filename=String(entries.length+1).padStart(3,'0')+ext
   files.set(f,'附件/'+filename)
   entries.push({id,filename})
  }
  if(await host('exportFolder',{entries,text:allMarkdown(files),name:'小猫记得-全部记录-'+today}))toast('已导出全部记录和附件')
 }catch(e){toast('未能导出。'+String(e))}
}
