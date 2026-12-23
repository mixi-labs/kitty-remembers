const path = require('node:path')
const fs = require('node:fs')
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8')

module.exports = function prepare(html) {
  function splice(start,end,replacement){
   const a=html.indexOf(start),b=html.indexOf(end,a+start.length)
   if(a<0||b<0)throw Error(start)
   html=html.slice(0,a)+replacement+'\n'+html.slice(b)
  }
  function swap(s,v){
   if(!html.includes(s))throw Error(s)
   html=html.replace(s,()=>v)
  }
  swap('<style>',`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: blob:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><style>`)
  swap('</style>',read('desktop.css')+'</style>')
  swap("personal=location.hash==='#personal'","personal=true")
  swap("slim=innerWidth<=840","slim=true")
  splice('function demo(){','function toast(',read('store.js'))
  swap("if(storageError)toast('当前浏览器未能保存，请先导出记录');else if(s)toast(s,undo)","if(s)toast(s,undo)")
  splice('const urls=new Map()', 'function showFiles(',read('files.js'))
  splice('function menu(){','function summary(){',read('menu.js'))
  splice('function download(name,s)', 'function agent(){',read('export.js'))
  splice('function switchSize()', "document.addEventListener('keydown',e=>{\n if($('dialog')",read('window.js'))
  splice("window.addEventListener('blur',()=>{if(slim", "$('loops').innerHTML","")
  swap("if(e.altKey&&e.code==='KeyN')","if(e.altKey&&!e.metaKey&&e.code==='KeyN')")
  swap("function render(top=false){","function render(top=false){\n if(!db)return")
  swap("splice(i,1);showFiles(edit)}","splice(i,1);showFiles(edit);if(!edit)persist(true)}")
  swap("push(...files);showFiles(edit)}","push(...files);showFiles(edit);if(!edit)persist(true)}")
  swap("$('content').scrollTop=old","$('content').scrollTop=old;statusLine()")
  require('./desktop-changes.cjs')({splice,swap,read})
  new Function(html.split('<script>')[1].split('</script>')[0])
  return html
}
