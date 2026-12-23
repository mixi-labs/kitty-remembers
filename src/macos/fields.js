function dateLabel(d){
 const [y,m,day]=d.split('-').map(Number)
 return y+' 年 '+m+' 月 '+day+' 日'
}
function dateInput(d,id='due'){
 const plan=id==='due',title=plan?'计划日期':'实际完成日期'
 const options=plan?[[0,'今天'],[1,'明天']]:[[-1,'昨天'],[0,'今天']]
 return `<label for="${id}Picker">${title}</label>
 <div class="dateRow">
 <input id="${id}" type="hidden" value="${esc(d)}">
 <button type="button" class="dateField" id="${id}Picker" aria-haspopup="dialog" onclick="pickDate('${id}')">${I('date')}<span>${dateLabel(d)}</span>${I('right')}</button>
 ${options.map(([offset,name])=>`<button type="button" class="shortcut" data-offset="${offset}" aria-pressed="${d===addDay(today,offset)}" onclick="setDateField('${id}',addDay(today,${offset}))">${name}</button>`).join('')}
 </div>`
}
function setDateField(id,value){
 if(!/^\d{4}-\d\d-\d\d$/.test(value)||(id==='finished'&&value>today))return
 $(id).value=value
 $(id+'Picker').querySelector('span').textContent=dateLabel(value)
 for(const b of $(id).parentNode.querySelectorAll('[data-offset]'))b.setAttribute('aria-pressed',value===addDay(today,+b.dataset.offset))
}
async function pickDate(id){
 const field=$(id),button=$(id+'Picker')
 const {x,y,width,height}=button.getBoundingClientRect()
 button.classList.add('picking')
 try{
  const choice=await host('date',{x,y,width,height,value:field.value,limit:id==='finished'})
  if(choice&&field===$(id))setDateField(id,choice)
 }finally{button.classList.remove('picking')}
}
function editNote(id){
 const n=note(id);editFiles=n.files.slice()
 const tools='<div class="editTools">'+tagToggle('editTags')+mdTools('text')+'<button class="link" type="button" onclick="chooseFiles(true)">'+I('paper')+' 添加附件</button></div>'
 const form='<label for="text">'+dateLabel(n.date)+'　'+esc(n.at)+'</label><div class="editPaper">'+tagField('editTags')+'<textarea id="text" autofocus>'+esc(n.text)+'</textarea><div class="attached" id="editFiles"></div>'+tools+'</div>'
 edit('编辑随笔',form,'保存',()=>{
  if(!$('text').value.trim()&&!editFiles.length)return $('text').focus()
  n.text=$('text').value.trim();n.files=editFiles;n.tags=$('editTags').readTags();shut();changed('随笔已保存')
 },'<button type="button" class="left" onclick="delItem(true,'+id+')">删除</button>')
 bindTags('editTags',n)
 showFiles(true)
 const area=$('text')
 area.focus({preventScroll:true})
 area.setSelectionRange(area.value.length,area.value.length)
}
