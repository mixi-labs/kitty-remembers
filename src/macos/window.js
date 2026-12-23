function switchSize(){
 slim=!slim;document.body.classList.remove('cal');host('width',{wide:!slim});render()
}
function pin(){fixed=!fixed;toolBar();host('pin',{fixed});toast(fixed?'已固定':'已取消固定',null,850)}
function openCal(){document.body.classList.add('cal');cal()}
function hide(force=false){if((fixed&&!force)||$('dialog').open)return;flush();host('hide')}
function reopen(){}
function summon(){
 if(!ready||$('dialog').open)return
 updateDay()
 selectDay(today)
 $('entry').focus()
}
function busy(){
 return $('dialog').open||document.activeElement?.matches('input,textarea,[contenteditable]')||!!document.querySelector('.dragging')
}
