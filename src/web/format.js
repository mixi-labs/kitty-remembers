const mdStyles=[
 {title:'加粗',key:'b',start:'**',icon:'<b>B</b>'},
 {title:'斜体',key:'i',start:'*',icon:'<i>I</i>'},
 {title:'下划线',key:'u',start:'<u>',end:'</u>',icon:'<u>U</u>'},
 {title:'删除线',key:'x',shift:true,start:'~~',icon:'<s>S</s>'},
 {title:'行内代码',key:'e',start:'`',icon:'&lt;/&gt;'}
]
function mdLine(line,plain=false,depth=0){
 const text=plain?s=>s:esc
 if(depth>=8)return text(line)
 const pairs=/`([^`]+)`|\*\*\*(.+?)\*\*\*|\*\*(.+?)\*\*|\*([^*]+)\*|~~(.+?)~~|<u>(.+?)<\/u>/g
 let out='',i=0
 for(const match of line.matchAll(pairs)){
  const [,code,both,bold,italic,strike,under]=match
  const tag=bold?'strong':italic?'em':strike?'del':'u'
  const inner=code?text(code):mdLine(both||bold||italic||strike||under,plain,depth+1)
  out+=text(line.slice(i,match.index))
  out+=plain?inner:code?'<code>'+inner+'</code>':both?'<strong><em>'+inner+'</em></strong>':'<'+tag+'>'+inner+'</'+tag+'>'
  i=match.index+match[0].length
 }
 return out+text(line.slice(i))
}
function formatNote(raw){
 return raw.split(/\r?\n/).map(line=>mdLine(line.replace(/^(\s*)[-+*]\s+/,'$1• '))).join('<br>')
}
function plainNote(raw){
 return raw.split(/\r?\n/).map(line=>mdLine(line,true)).join('\n')
}
function mdTools(id){
 return '<span class="mdTools" role="group" aria-label="随笔格式" data-md="'+esc(id)+'">'+mdStyles.map((m,i)=>
  '<button type="button" data-style="'+i+'" title="'+m.title+'  ⌘'+(m.shift?'⇧':'')+m.key.toUpperCase()+'" aria-label="'+m.title+'">'+m.icon+'</button>').join('')+'</span>'
}
function styleNote(area,m){
 const {value,selectionStart:a,selectionEnd:b}=area
 const open=m.start,close=m.end||open
 const selected=value.slice(a,b)
 const marked=s=>s.length>=open.length+close.length&&s.startsWith(open)&&s.endsWith(close)&&!(open==='*'&&s.length>2&&s.startsWith('**')&&!s.startsWith('***'))
 const strip=s=>s.slice(open.length,-close.length)
 const lines=selected.split('\n')
 let from=a,to=b,insert,selStart,selEnd
 if(lines.length>1){
  const remove=lines.every(s=>!s||marked(s))
  insert=lines.map(s=>!s?'':remove?strip(s):open+s+close).join('\n')
 }else if(marked(selected)){
  insert=strip(selected)
 }else if(a>=open.length&&marked(value.slice(a-open.length,b+close.length))&&!(open==='*'&&value.slice(a-2,a)==='**'&&value.slice(a-3,a)!=='***')){
  from-=open.length;to+=close.length;insert=selected
 }else{
  insert=open+selected+close
  selStart=a+open.length;selEnd=b+open.length
 }
 area.focus()
 area.setRangeText(insert,from,to,'end')
 area.setSelectionRange(selStart??from,selEnd??from+insert.length)
 area.dispatchEvent(new Event('input',{bubbles:true}))
}
document.addEventListener('click',event=>{
 const button=event.target.closest('.mdTools button')
 if(button)styleNote(document.getElementById(button.parentElement.dataset.md),mdStyles[button.dataset.style])
})
document.addEventListener('keydown',event=>{
 const area=event.target
 if(event.isComposing||event.altKey||!(event.metaKey||event.ctrlKey))return
 if(!area.matches('#entry,#dialog #text')||!document.querySelector('.mdTools[data-md="'+area.id+'"]'))return
 const m=mdStyles.find(m=>m.key===event.key.toLowerCase()&&!!m.shift===event.shiftKey)
 if(m){event.preventDefault();styleNote(area,m)}
})
