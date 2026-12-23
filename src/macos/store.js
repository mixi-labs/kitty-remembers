// Only the native host writes files. Messages are serialized so a slow attachment
// cannot overtake a later edit. A read failure never initializes a replacement book.
const host=(action,args={})=>window.webkit.messageHandlers.days.postMessage({action,...args})
let ready=false,dirty=false,revision=0,job=null,delay,hotkey=''
async function init(){
 try{
  const state=await host('load')
  hotkey=state.shortcut
  slim=!state.wide
  if(state.data){
   const book=JSON.parse(state.data)
   db=book.db
   if(book.version!==1||!Array.isArray(db?.tasks)||!Array.isArray(db?.notes)||!Number.isSafeInteger(db.seq))throw Error('记录格式异常')
   for(const [date,d] of book.drafts)drafts.set(date,d)
  }else db=blank()
  render()
  ready=true
  await host('ready')
 }catch(e){
  ready=false
  document.body.innerHTML='<main style="padding:35px"><h2>未能打开本地记录</h2><p>原文件已保留。请在菜单栏打开数据文件夹检查。</p><p id="reason"></p><button class="primary" onclick="location.reload()">重试</button></main>'
  $('reason').textContent=String(e)
 }
}
function statusLine(){
 if($('saveState'))$('saveState').hidden=!storageError
}
function persist(lazy=false){
 if(!ready)return
 dirty=true; revision++;statusLine()
 clearTimeout(delay)
 if(lazy===true)delay=setTimeout(flush,280)
 else flush()
}
async function snapshot(){
 const values=[...drafts].filter(([date,d])=>d.text||d.task||d.files.length||tagsOf(d).length)
 const encode=async item=>({...item,files:await Promise.all(item.files.map(archive))})
 const base={version:1,db:{seq:db.seq,tasks:db.tasks,notes:await Promise.all(db.notes.map(encode))},drafts:await Promise.all(values.map(async ([date,d])=>[date,await encode(d)]))}
 return JSON.stringify(base)
}
function flush(){
 clearTimeout(delay)
 if(job)return job
 if(!ready||!dirty)return Promise.resolve(ready)
 job=(async()=>{
  try{
   while(dirty){
    const id=revision
    const data=await snapshot()
    if(id!==revision)continue
    await host('save',{data})
    dirty=id!==revision
    storageError=false
   }
   return true
  }catch(e){
   storageError=true
   toast('本地保存失败，请重试。'+String(e))
   return false
  }finally{job=null;statusLine()}
 })()
 return job
}
document.addEventListener('input',e=>{if(e.target.matches('#entry,#todo'))persist(true)})
window.addEventListener('blur',()=>flush())
