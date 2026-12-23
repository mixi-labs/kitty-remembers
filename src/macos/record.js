function dayHeading(){
 const [year,month,day]=chosen.split('-').map(Number)
 const current=chosen===today
 const extra=current?'<span class="todayLine">今天</span>':'<button class="tiny green" onclick="selectDay(today)">回到今天</button>'
 return `<h1 class="dayHeading" aria-label="${year}年${month}月${day}日 星期${weekdays[week(chosen)]}">
  <span class="dayNumber" aria-hidden="true">${bigMonth(day,35)}</span>
  <span class="dayStamp"><span>${year} 年 ${month} 月</span><span>星期${weekdays[week(chosen)]}</span></span>
 </h1><div class="dayNav" role="group" aria-label="切换日期">
  ${icon('left','前一天','stepDay(-1)')}${extra}${icon('right','后一天','stepDay(1)')}
 </div>`
}
function stepDay(delta){
 const hadFocus=document.activeElement?.closest('.dayNav')!=null
 selectDay(addDay(chosen,delta))
 if(hadFocus)document.querySelector(delta<0?'.dayNav button:first-child':'.dayNav button:last-child')?.focus({preventScroll:true})
}
function noteRow(n){
 const t=linked(n.id)
 const stamp=(mode==='day'?'':(n.date.slice(0,4)===today.slice(0,4)?short(n.date):n.date.replaceAll('-','.'))+'　')+n.at
 return `<article class="note">
  <div class="noteBody">${noteTags(n)}${n.text?'<button class="noteText" title="编辑随笔" onclick="editNote('+n.id+')">'+formatNote(n.text)+'</button>':''}${attachments(n)}</div>
  <div class="noteActions">
   <button class="noteTime" title="编辑随笔" onclick="editNote(${n.id})"><time datetime="${n.date}T${n.at}">${stamp}</time></button>
   <div class="row">${icon('trash','删除随笔','delItem(true,'+n.id+')')}<button class="convert" onclick="editTask(${t?.id||0},${n.id})">${t?'查看待办':'转待办'} ${I('arrow')}</button></div>
  </div>
 </article>`
}
