const rank=t=>t.rank??t.id
function ordered(){return tasks().slice().sort((a,b)=>rank(b)-rank(a))}
function single(t){
 const when=t.done?t.done:t.due
 const dateText=t.done?(when===chosen&&t.at?t.at:dayLabel(when)):I('date')
 return `<div class="task ${t.done?'done':''}" data-id="${t.id}">
 <button class="grip" aria-label="拖动排序，或按上下键移动" title="拖动排序，或按上下键移动" onpointerdown="dragStart(event)" onkeydown="moveKey(event)">${I('grip')}</button>
 <button class="tick" onclick="toggle(${t.id})" aria-label="${t.done?'取消完成':'完成'}${esc(t.text)}">${t.done?I('check'):''}</button>
 <button class="text ${t.origin?'linked':''}" onclick="editTask(${t.id})">${esc(t.text)}</button>
 <button class="when" aria-label="${t.done?'完成日期 '+t.done:'改期 · '+t.due}" title="${t.done?'完成 '+t.done:'改期 · '+t.due}" onclick="${t.done?'editTask':'moveTask'}(${t.id})">${dateText}</button>
 <button class="star" aria-label="${t.star?'取消星标':'设置星标'}" title="${t.star?'取消星标':'设置星标'}" aria-pressed="${!!t.star}" onclick="starTask(${t.id})">${I('star')}</button>
 ${icon('trash','删除待办','delItem(false,'+t.id+')')}</div>`
}
function starTask(id){const t=task(id);t.star=!t.star;changed()}
function resetOrder(){
 const old=tasks().map(t=>[t,t.rank])
 for(const t of tasks())delete t.rank
 shut();changed('已按创建时间倒序排列',()=>old.forEach(([t,n])=>t.rank=n))
}
function reorder(row,index){
 const rows=[...row.parentNode.children],i=rows.indexOf(row)
 if(i===index||index<0||index>=rows.length)return
 const items=rows.map(r=>task(+r.dataset.id)),ranks=items.map(rank)
 items.splice(index,0,items.splice(i,1)[0])
 items.forEach((t,j)=>t.rank=ranks[j])
 changed()
}
function moveKey(e){
 if(!['ArrowUp','ArrowDown'].includes(e.key))return
 e.preventDefault()
 const row=e.currentTarget.parentNode,index=[...row.parentNode.children].indexOf(row)
 reorder(row,index+(e.key==='ArrowUp'?-1:1))
 document.querySelector('.task[data-id="'+row.dataset.id+'"] .grip')?.focus()
}
function dragStart(e){
 if(e.button!==0||!e.isPrimary)return
 const handle=e.currentTarget,row=handle.parentNode,list=row.parentNode,box=$('content'),start=e.clientY
 const rows=[...list.children],initial=rows.indexOf(row)
 let pointer=start,destination=initial,last,frame,ghost
 function draw(){
 if(!ghost)return
 const b=box.getBoundingClientRect()
 box.scrollTop+=pointer<b.top+25?-8:pointer>b.bottom-25?8:0
 ghost.style.top=(pointer-start+last.top)+'px'
 const others=rows.filter(el=>el!==row)
 destination=others.filter(el=>{const rect=el.getBoundingClientRect();return rect.top+rect.height/2<pointer}).length
 rows.forEach(el=>el.classList.remove('before','after'))
 if(destination!==initial){
 const next=others[destination]
 ;(next||others[others.length-1]).classList.add(next?'before':'after')
 }
 frame=requestAnimationFrame(draw)
 }
 function move(ev){
 pointer=ev.clientY
 if(ghost||Math.abs(pointer-start)<4)return
 last=row.getBoundingClientRect();ghost=row.cloneNode(true);ghost.inert=true;ghost.classList.add('ghost')
 Object.assign(ghost.style,{left:last.left+'px',width:last.width+'px'})
 document.body.append(ghost);row.classList.add('dragging');draw()
 }
 function stop(ev){
 cancelAnimationFrame(frame);ghost?.remove();row.classList.remove('dragging')
 rows.forEach(el=>el.classList.remove('before','after'))
 handle.onpointermove=handle.onpointerup=handle.onlostpointercapture=null
 if(ev.type==='pointerup')reorder(row,destination)
 }
 handle.setPointerCapture(e.pointerId)
 handle.onpointermove=move;handle.onpointerup=handle.onlostpointercapture=stop
}
