const pad=i=>String(i).padStart(2,'0'),iso=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-'),dateOf=d=>new Date(d+'T12:00:00'),addDay=(d,n)=>{const a=dateOf(d);a.setDate(a.getDate()+n);return iso(a)},week=d=>(dateOf(d).getDay()+6)%7,pretty=d=>+d.slice(5,7)+' 月 '+ +d.slice(-2)+' 日',short=d=>d.slice(5).replace('-','.'),time=()=>new Date().toTimeString().slice(0,5)
let today=iso(new Date()),chosen=today,metric=0,mode='day',doneOpen=false,slim=innerWidth<=840,fixed=false,peekTimer,toastTimer,db,storage,personal=location.hash==='#personal',saving=0,storageError=false
const tasks=()=>db.tasks,notes=()=>db.notes,task=id=>tasks().find(t=>t.id===id),note=id=>notes().find(n=>n.id===id),linked=id=>tasks().find(t=>t.origin===id)
const blank=()=>({seq:0,tasks:[],notes:[]})
function demo(){
const b=blank(),day=i=>addDay(today,i)
function t(text,due,done='',at='',origin=0){b.tasks.push({id:++b.seq,text,due,done,at,origin})}
function n(text,date,at){b.notes.unshift({id:++b.seq,text,date,at,files:[]});return b.seq}
const samples=['买一束花','整理旧照片','浇窗台的薄荷','寄出样书','把访谈整理成文字','去图书馆还书','逛早市','慢跑半小时','确认印厂的纸张','画一页分镜','读二十页书','更新项目进度','写下旅行开销','整理相册','复核封面文案','把相机充上电','去公园散步','更新作品集','收拾书桌','洗晒床单','挑几张底片','给家里打电话','整理灵感板','听完播客','画张速写','听一张唱片','去面包店','去花店挑花']
for(let i=95;i>0;i--){
 const count=[3,1,0,4,2,1,3,5,2,0,2,4,0,3,5,1,2,0,1,4,3,2,0,3,4,1,0,5,2,4,1][i%31]
 for(let j=0;j<count;j++)t(samples[(i*7+j)%samples.length],day(-i),day(-i),pad(9+2*j)+':'+pad((i+j*7)%60))
 if(i%4===2||i%9===0){
 const late=i>2
 t(samples[(i*7+7)%samples.length],day(-i),late?day(1-i):'',late?'18:15':'')
 }
}
n('下午四点，工作室北窗的光特别适合拍静物。',day(-4),'16:04')
const id=n('在旧书店翻到一本植物图鉴，封面的灰绿和米白很搭。',day(-1),'18:32')
t('确定小册子的封面配色',today,'','',id);t('去取冲洗好的胶卷',today);t('傍晚沿着河边走一圈',today)
t('给阳台的薄荷浇水',today,today,'08:16');t('把照片发给小夏',today,today,'10:25')
t('去图书馆还书',day(1));b.tasks.at(-1).star=true
n('想把常走的几条散步路线画成一张**小地图**。\n标上路边的<u>面包店</u>，还有经常睡在窗台上的猫。',today,'10:38')
return b
}
const key=()=>personal?'personal':'demo'
async function init(){
 try{
 storage=await new Promise((ok,no)=>{const req=indexedDB.open('catDaysBook',1);req.onupgradeneeded=()=>req.result.createObjectStore('sheets');req.onsuccess=()=>ok(req.result);req.onerror=()=>no(req.error)})
 db=await new Promise((ok,no)=>{const r=storage.transaction('sheets').objectStore('sheets').get(key());r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})
 }catch{storageError=true}
 if(!db){db=personal?blank():demo();persist()}
 render()
}
function persist(){
 if(!storage){storageError=true;return}
 try{const tx=storage.transaction('sheets','readwrite');saving++;tx.oncomplete=()=>{saving--;storageError=false};tx.onabort=()=>{saving--;storageError=true;toast('存储空间不足或不可用，本次改动仅在本页有效')};tx.objectStore('sheets').put(db,key())}catch{storageError=true}
}
function toast(s,undo){clearTimeout(toastTimer);$('toast').textContent=s
 if(undo){const b=document.createElement('button');b.textContent='撤销';b.onclick=()=>{undo();persist();render();$('toast').textContent=''};$('toast').append(b)}
 toastTimer=setTimeout(()=>$('toast').textContent='',3700)
}
function changed(s,undo){persist();render();if(storageError)toast('当前浏览器未能保存，请先导出记录');else if(s)toast(s,undo)}
function stats(d){
 const plan=tasks().filter(t=>t.due===d),done=tasks().filter(t=>t.done===d),hit=plan.filter(t=>t.done&&t.done<=d).length,total=plan.length,ns=notes().filter(n=>n.date===d),rate=total?hit/total:null
 return {plan,done,hit,total,ns,rate}
}
const weekdays=['一','二','三','四','五','六','日']
const numerals=['M12 2C-1 4 0 44 12 42C26 41 26 1 12 2','M6 10L15 2Q12 25 15 42','M3 9C9 -4 27 0 20 13Q16 24 1 38Q7 41 25 40','M2 4L22 2L8 18C35 15 21 48 2 39','M18 42L18 2L1 29L26 27','M22 3L4 4L3 20C29 10 26 46 3 39','M19 2Q1 16 3 33C8 50 31 39 21 25Q15 18 4 27','M1 5Q8 2 24 4L8 42','M11 19C25 15 25 1 14 2C0 3 3 13 12 20C28 29 26 42 13 42C-1 42 -2 30 11 19','M22 12C20 -2 6 1 3 13C1 27 18 24 22 12L14 42']
function bigMonth(m){return '<svg viewBox="0 0 '+(m>9?58:29)+' 49">'+[...String(m)].map((d,i)=>`<path transform="translate(${i*29+1} 3) rotate(${i?3:-4} 14 22)" d="${numerals[d]}" stroke="#333a31" fill="none" stroke-width="4.6" stroke-linejoin="round" stroke-linecap="round"/>`).join('')+'</svg>'}
function closeDayTip(){
 $('grid').querySelector('[aria-describedby="dayTip"]')?.removeAttribute('aria-describedby')
 if($('dayTip'))$('dayTip').hidden=true
}
function showDayTip(cell){
 if(cell.hasAttribute('aria-describedby'))return
 closeDayTip()
 const d=cell.dataset.day,{plan,done,total,rate,ns}=stats(d),tip=$('dayTip')
 const count=d>today?(total?'计划 '+total+' 件':'暂无计划'):'完成 '+done.length+' 件'
 const items=done.slice(0,3).map(t=>`<div class="tipTask">${I('check')}${esc(t.text)}</div>`).join('')
 const details=[]
 if(done.length>3)details.push('另有 '+(done.length-3)+' 件')
 if(total){
   const finished=plan.filter(t=>t.done).length
   if(d<=today||finished)details.push(`当日计划已完成 ${finished}/${total} 件`)
   if(metric&&d<=today)details.push('按期率 '+Math.round(rate*100)+'%')
 }else if(d<=today)details.push('当天没有安排待办')
 if(ns.length)details.push('随笔 '+ns.length+' 条')
 tip.innerHTML=`<div class="pair">${pretty(d)}<strong>${count}</strong></div>${items}`+
   (details.length?`<div class="tipDetail">${details.join(' · ')}</div>`:'')
 tip.hidden=false
 cell.setAttribute('aria-describedby','dayTip')
 const center=cell.offsetLeft+cell.offsetWidth/2
 const left=Math.max(0,Math.min(center-tip.offsetWidth/2,$('grid').clientWidth-tip.offsetWidth))
 const below=cell.getBoundingClientRect().top-$('calendar').getBoundingClientRect().top<tip.offsetHeight+12
 tip.classList.toggle('below',below)
 tip.style.left=left+'px'
 tip.style.setProperty('--point',center-left+'px')
 tip.style.top=(cell.offsetTop+(below?cell.offsetHeight+10:-tip.offsetHeight-10))+'px'
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('dayTip')&&!$('dayTip').hidden&&!$('dialog').open){
   closeDayTip()
   e.stopImmediatePropagation()
 }
})
window.addEventListener('resize',closeDayTip)
function cal(){
 const m=+chosen.slice(5,7),y=+chosen.slice(0,4),first=chosen.slice(0,8)+'01',count=new Date(y,m,0).getDate()
 $('monthHead').innerHTML=`<div class="row" id="month"><div id="monthNum" class="${m<10?'single':''}">${bigMonth(m)}</div><div class="year">${y}<span>${['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'][m-1]}</span></div></div><div class="tools">${icon('left','上个月','shiftMonth(-1)')}<button class="plain" onclick="selectDay(today)">今天</button>${icon('right','下个月','shiftMonth(1)')}${slim?icon('close','回到记录','selectDay(chosen)'):''}</div>`
 catArt(m)
 let html=weekdays.map((w,i)=>`<span class="weekday ${i>4?'weekend':''}">${w}</span>`).join('')+'<span></span>'.repeat(week(first))
 for(let i=1;i<=count;i++){
 const d=first.slice(0,8)+pad(i),{total,hit,rate,done,ns}=stats(d)
 const level=metric?(rate===null?'free':rate===1?'l4':rate>=.67?'l3':rate>=.34?'l2':rate>0?'l1':'l0'):'l'+Math.min(4,done.length)
 const name=d+(d>today?' 计划 '+total+' 件':' 完成 '+done.length+' 件，'+(total?'按期完成 '+hit+' / '+total:'无计划'))+'，随笔 '+ns.length+' 条'
 html+=`<button data-day="${d}" class="d ${d>today?'later':level} ${d===chosen?'picked':''} ${d===today?'today':''}" onclick="selectDay('${d}')" aria-label="${name}" aria-pressed="${d===chosen}"
 onpointermove="if(event.pointerType!=='touch')showDayTip(this)" onpointerleave="closeDayTip()"
 onfocus="if(this.matches(':focus-visible'))showDayTip(this)" onblur="closeDayTip()"><span class="${d>today&&total?'planned':''}">${i}</span></button>`
 }
 $('grid').innerHTML=html+'<div id="dayTip" role="tooltip" hidden></div>'
 $('measure').innerHTML=seg(['完成数','按期率'],metric,'setMetric')
 $('key').innerHTML=(metric?'0%':'0')+[0,1,2,3,4].map((n)=>`<i class="sw l${n}" title="${metric?['0%','不足 34%','34% 至不足 67%','67% 至不足 100%','100%'][n]:n===4?'4 件及以上':n+' 件'}"></i>`).join('')+(metric?'100%':'4+ 件')
 showTotals()
}
function setMetric(i){metric=i;cal()}
function shiftMonth(delta){
 const a=dateOf(chosen),b=new Date(a.getFullYear(),a.getMonth()+delta,1)
 b.setDate(Math.min(a.getDate(),new Date(b.getFullYear(),b.getMonth()+1,0).getDate()))
 chosen=iso(b);mode='day';render(true)
}
function selectDay(d){chosen=d;mode='day';document.body.classList.remove('cal');render(true)}
function dayLabel(d){return d===today?'今天':d===addDay(today,-1)?'昨天':d===addDay(today,1)?'明天':short(d)}
function toolBar(){
 $('toolbar').innerHTML=`<div class="tools">${slim?'<button class="back" onclick="openCal()">'+I('date')+' 月历</button>':''}${mode==='day'?'':'<button class="back" onclick="selectDay(chosen)">'+I('left')+' 返回记录</button>'}</div><div class="tools">${icon('search','搜索记录 ⌘ K','search()')}${icon('more','更多选项','menu()')}${icon('pin',fixed?'取消固定':'固定窗口','pin()','pin')}${icon(slim?'expand':'fold',slim?'展开台历':'窄侧栏','switchSize()','resize')}${icon('right','收起 Esc','hide(true)')}</div>`
 $('pin').classList.toggle('active',fixed)
}
const drafts=new Map()
function draft(){if(!drafts.has(chosen))drafts.set(chosen,{text:'',task:'',files:[]});return drafts.get(chosen)}
function render(top=false){
 dismissTags()
 document.body.classList.toggle('slim',slim)
 const old=top?0:$('content').scrollTop
 cal();toolBar();if(mode==='day')daily();else collection()
 $('content').scrollTop=old
}
function daily(){
 const {done,ns}=stats(chosen),d=draft()
 const visible=ordered().filter(t=>t.due===chosen||t.done===chosen)
 const pending=visible.filter(t=>!t.done),completed=visible.filter(t=>t.done)
 $('content').innerHTML=`<div id="header"><h1>${pretty(chosen)}</h1><small>星期${weekdays[week(chosen)]}</small>${chosen===today?'<small class="green">今天</small>':'<button class="manual tiny green" onclick="selectDay(today)">回到今天</button>'}<button id="sidecat" title="摸摸猫" onclick="pat()"><canvas width="276" height="156" id="little"></canvas></button></div>
 <div class="caption" id="pendingCaption">${catTitle(0,'待完成')}<span class="minor">${pending.length}</span></div>
 <form id="quick" class="row"><button title="添加待办">${I('plus')}</button><input id="todo" aria-label="添加待办" placeholder="添加待办" autocomplete="off" value="${esc(d.task)}"><button class="submit" title="回车添加">${I('enter')}</button></form>
 <div class="taskset" id="pending">${pending.map(single).join('')}</div>
 <button id="doneToggle" onclick="doneOpen=!doneOpen;render()" aria-expanded="${doneOpen}">${catTitle(1,'已完成')}<span class="minor">${completed.length}</span>${I('right')}</button>
 <div class="taskset" id="completed" ${doneOpen?'':'hidden'}>${doneOpen?completed.map(single).join(''):''}</div>
 <div class="caption" id="journal">${catTitle(2,'随笔')}<span class="minor">${ns.length||''}</span><button class="right" onclick="listView('notes')">全部随笔 ${I('right')}</button></div>
 <div id="compose">${tagField('draftTags')}<textarea id="entry" aria-label="写随笔" placeholder="随手记一句…">${esc(d.text)}</textarea><div id="files" class="attached"></div><div class="pair"><div class="tools">${icon('paper','添加附件','chooseFiles(false)')}${tagToggle('draftTags')}${mdTools('entry')}</div><button class="primary" onclick="addNote()">记下 ${I('enter')}</button></div></div>
 ${ns.map(noteRow).join('')}`
 copySideCat()
 $('todo').oninput=e=>d.task=e.target.value
 $('quick').onsubmit=e=>{e.preventDefault();if(!d.task.trim())return $('todo').focus();const t={id:++db.seq,text:d.task.trim(),due:chosen,done:'',at:'',origin:0,star:false};tasks().unshift(t);d.task='';changed();$('todo').focus()}
 $('entry').oninput=e=>{d.text=e.target.value;e.target.style.height='42px';e.target.style.height=Math.min(120,e.target.scrollHeight)+'px'}
 $('entry').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&!e.shiftKey){e.preventDefault();addNote()}}
 bindTags('draftTags',d,tags=>{d.tags=tags;persist(true)})
 showFiles()
 $('bottom').innerHTML=`<span>${dayLabel(chosen)}　完成 ${done.length} 件 · 随笔 ${ns.length} 条</span><button onclick="menu()">${personal?'个人记录':'演示记录'}</button>`
}
function toggle(id){
 const t=task(id),old={done:t.done,at:t.at}
 if(t.done){t.done='';t.at=''}else{t.done=today;t.at=time();pat()}
 changed(t.done?'已计入今天的完成数':'已恢复待办',()=>Object.assign(t,old))
}
function noteRow(n){
const t=linked(n.id)
return `<div class="note">${noteTags(n)}${n.text?'<button class="noteText" onclick="editNote('+n.id+')">'+formatNote(n.text)+'</button>':''}${attachments(n)}<div class="pair"><button title="编辑随笔" onclick="editNote(${n.id})"><time>${mode==='day'?n.at:n.date+'　'+n.at}</time>${n.text?'':'　编辑'}</button><div class="row"><button onclick="editTask(${t?.id||0},${n.id})">${t?'查看待办':'转待办'} ${I('arrow')}</button>${icon('trash','删除随笔','delItem(true,'+n.id+')')}</div></div></div>`
}
function listView(x,filter=null){
 mode=x;topicFilter=filter;render(true)
}
