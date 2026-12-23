// A missing tags field is an untagged note. Names are display text, never code.
const tagsOf=item=>item.tags||[]
const tagKey=s=>s.normalize('NFC').toLowerCase()
function tagCounts(){
 const map=new Map()
 for(const n of notes())for(const name of tagsOf(n)){
  const key=tagKey(name)
  if(!map.has(key))map.set(key,{name,count:0})
  map.get(key).count++
 }
 return [...map.values()].sort((a,b)=>b.count-a.count)
}
function tagButton(name,attrs='',suffix=''){
 return '<button type="button" class="topic" '+attrs+'><span>'+esc(name)+'</span>'+suffix+'</button>'
}
function noteTags(n){
 return !tagsOf(n).length?'':'<div class="topicList">'+n.tags.map(name=>
  tagButton(name,'data-topic="'+esc(name)+'" onclick="listView(\'notes\',this.dataset.topic)"')).join('')+'</div>'
}
function tagField(id){
 return '<div class="topicEditor" id="'+id+'"><div class="topicList"></div>'+
  '<div class="topicPicker" id="'+id+'Picker" role="group" aria-label="添加标签" hidden>'+
  '<div class="row"><input aria-label="标签名" autocomplete="off" placeholder="查找或新建标签">'+
  '<button type="button" title="回车添加" aria-label="确认添加">'+I('enter')+'</button></div>'+
  '<div class="suggestions"></div></div></div>'
}
paths.tag='M9.5 3 6 21M18 3l-3.5 18M4 9h17M3 15h17'
function tagToggle(id){
 return '<button type="button" aria-label="添加标签" aria-expanded="false" aria-controls="'+id+'Picker" title="添加标签" class="icon topicToggle">'+I('tag')+'</button>'
}
let activePicker=null
function dismissTags(){
 activePicker?.close()
}
function bindTags(id,initial,onChange){
 const field=$(id),toggle=document.querySelector('[aria-controls="'+id+'Picker"]')
 const [chips,picker]=field.children,input=picker.querySelector('input'),suggestions=picker.lastElementChild
 const area=$(id==='draftTags'?'entry':'text')
 const bar=toggle.closest('.editTools,.tools')
 const format=bar?.querySelector('.mdTools')
 const selected=tagsOf(initial).slice()
 const names=()=>input.value.split(/[,，、\n]+|\s+(?=[#＃])/).map(s=>s.trim().replace(/^[#＃]+/,'').trim().replace(/\s+/g,' ')).filter(Boolean)
 const has=name=>selected.some(v=>tagKey(v)===tagKey(name))
 function refresh(){
  chips.innerHTML=selected.map(name=>tagButton(name,'aria-label="移除标签 '+esc(name)+'" title="移除标签"',I('close'))).join('')
  chips.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
   selected.splice(i,1);update();area.focus({preventScroll:true})
  })
 }
 function update(){
  onChange?.(selected.slice())
  refresh()
 }
 function place(){
  if(picker.hidden)return
  const r=toggle.getBoundingClientRect()
  // A transformed book in the standalone preview is a fixed-position container.
  picker.style.left=picker.style.top='0px'
  const boundary=bar?.querySelector('.link')||$('compose')?.querySelector('.primary')
  const right=boundary?.getBoundingClientRect().left||innerWidth
  const left=r.right+5
  const cancel=toggle.closest('#edit')?.querySelector('.bottom .plain')
  const gap=(cancel?.getBoundingClientRect().left||right)-left-5
  const width=Math.min(195,right-left-5,gap>=124?gap:Infinity)
  const inline=!!bar&&width>=124
  if(format)format.style.visibility=inline?'hidden':''
  picker.classList.toggle('inlinePicker',inline)
  picker.style.width=inline?width+'px':''
  const box=picker.getBoundingClientRect()
  const below=inline?r.top+(r.height-picker.firstElementChild.offsetHeight)/2-4:r.bottom+6
  const above=below+box.height>innerHeight-8||!!cancel&&gap<width
  picker.classList.toggle('upwards',above)
  const y=above?(inline?below+picker.firstElementChild.offsetHeight+8:r.top-6)-box.height:below
  const x=inline?left:r.left-5
  picker.style.left=(Math.max(8,Math.min(x,innerWidth-8-box.width))-box.left)+'px'
  picker.style.top=(Math.max(8,Math.min(y,innerHeight-8-box.height))-box.top)+'px'
 }
 let pool=[]
 function suggest(){
  const q=tagKey(names().at(-1)||'')
  const choices=pool.filter(({name})=>!has(name)&&tagKey(name).includes(q))
  suggestions.innerHTML=choices.map(({name})=>tagButton(name)).join('')
  suggestions.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>add([...names().slice(0,-1),choices[i].name]))
  picker.querySelector('.row button').disabled=!q
  place()
 }
 function commit(values=names()){
  if(!values.length)return
  for(const raw of values){
   if(!has(raw))selected.push(pool.find(v=>tagKey(v.name)===tagKey(raw))?.name||raw)
  }
  input.value=''
  update()
 }
 function close(restore=false){
  if(format)format.style.visibility=''
  picker.hidden=true
  input.value=''
  toggle.setAttribute('aria-expanded','false')
  activePicker=null
  document.removeEventListener('pointerdown',outside,true)
  document.removeEventListener('focusin',outside,true)
  document.removeEventListener('scroll',scrolled,true)
  window.removeEventListener('resize',place)
  if(restore)area.focus({preventScroll:true})
 }
 function outside(e){
  if(picker.contains(e.target)||toggle.contains(e.target))return
  // Saving reads pending input too. Do not move the button before mouseup.
  if(e.target.closest('#save,#compose .primary'))return
  close()
 }
 function scrolled(e){
  if(e.target===$('content')||e.target===$('dialog'))place()
 }
 function add(values){
  commit(values)
  close(true)
 }
 toggle.onclick=()=>{
  if(!picker.hidden){close(true);return}
  dismissTags()
  activePicker={close}
  picker.hidden=false
  toggle.setAttribute('aria-expanded','true')
  pool=tagCounts()
  suggest()
  input.focus({preventScroll:true})
  document.addEventListener('pointerdown',outside,true)
  document.addEventListener('focusin',outside,true)
  document.addEventListener('scroll',scrolled,true)
  window.addEventListener('resize',place)
 }
 picker.querySelector('.row button').onclick=()=>add()
 input.oninput=suggest
 picker.onkeydown=e=>{
  if(e.isComposing||e.keyCode===229)return
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close(true)}
  if(e.key==='Enter'&&e.target===input){e.preventDefault();add()}
 }
 picker.onmousedown=e=>{if(e.target.closest('button'))e.preventDefault()}
 field.readTags=()=>{if(!picker.hidden){commit();close()}return selected.slice()}
 refresh()
}
let topicFilter=null // null = all, empty string = untagged
function filteredNotes(){
 if(topicFilter===null)return notes()
 return notes().filter(n=>topicFilter===''?!tagsOf(n).length:tagsOf(n).some(v=>tagKey(v)===tagKey(topicFilter)))
}
function collection(){
 const list=filteredNotes(),topics=tagCounts()
 const untagged=notes().filter(n=>!tagsOf(n).length).length
 const choice=(name,key,count)=>tagButton(name,'aria-pressed="'+(key===topicFilter)+'"','<small>'+count+'</small>')
 if(topicFilter&&!topics.some(v=>tagKey(v.name)===tagKey(topicFilter)))topics.unshift({name:topicFilter,count:0})
 const options=[null,'',...topics.map(v=>v.name)]
 const current=topics.find(v=>tagKey(v.name)===tagKey(topicFilter||''))
 if(current)topicFilter=current.name
 $('content').innerHTML='<div id="header"><h1>全部随笔</h1><small>'+list.length+' 条</small></div>'+
  '<div id="topics" role="group" aria-label="按标签筛选">'+choice('全部',null,notes().length)+choice('未加标签','',untagged)+
  topics.map(({name,count})=>choice(name,name,count)).join('')+'</div>'+
  (list.map(noteRow).join('')||'<p class="pad muted">'+(topicFilter===null?'暂时没有记录':'这里暂时没有随笔')+'</p>')
 $('topics').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>listView('notes',options[i]))
 const active=$('topics').querySelector('[aria-pressed=true]')
 if(active)$('topics').scrollTop=Math.max(0,active.offsetTop-4)
 $('bottom').innerHTML='<button onclick="selectDay(today)">回到今天</button><button onclick="exportNotes()" '+(list.length?'':'disabled')+'>'+(topicFilter===null?'导出随笔':'导出筛选结果')+' '+I('down')+'</button>'
}
function tagText(n){
 return tagsOf(n).map(v=>'#'+v).join(' ')
}
