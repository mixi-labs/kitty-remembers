const fileRefs=new WeakMap(),previews=new WeakMap(),previewIDs=new Map()
function base64(file){
 return new Promise((ok,no)=>{
  const r=new FileReader()
  r.onload=()=>ok(r.result.split(',')[1])
  r.onerror=()=>no(r.error)
  r.readAsDataURL(file)
 })
}
async function archive(f){
 if(!(f instanceof Blob))return f
 if(fileRefs.has(f))return fileRefs.get(f)
 const upload=(async()=>{
  const id=await host('begin')
  for(let i=0;i<f.size;i+=512*1024){
   await host('chunk',{id,data:await base64(f.slice(i,i+512*1024))})
  }
  await host('finish',{id,size:f.size})
  return {id,name:f.name,type:f.type,size:f.size}
 })()
 fileRefs.set(f,upload)
 try{return await upload}catch(err){fileRefs.delete(f);throw err}
}
function preview(f){
 if(!previews.has(f)){
  const id=String(previewIDs.size)
  previews.set(f,id)
  previewIDs.set(id,f)
  host('thumbnail',{id:f.id}).then(data=>{
   if(data){previewIDs.set(id,data);document.querySelectorAll('[data-thumb="'+id+'"]').forEach(el=>el.src=data)}
  }).catch(()=>{})
 }
 const id=previews.get(f),data=previewIDs.get(id)
 return '<img data-thumb="'+id+'" alt="" '+(typeof data==='string'?'src="'+data+'"':'')+'>'
}
function chip(f,remove=''){
 let art=I('file')
 if(/^image\/(jpeg|png|webp|gif|avif)$/.test(f.type)){
  if(f instanceof Blob){
   if(!previews.has(f))previews.set(f,URL.createObjectURL(f))
   art='<img src="'+previews.get(f)+'" alt="">'
  }else art=preview(f)
 }
 return '<span class="chip" title="'+esc(f.name)+'">'+art+'<span>'+esc(f.name)+'</span>'+remove+'</span>'
}
function attachments(n){
 return '<div class="attached">'+n.files.map((f,i)=>'<button type="button" style="max-width:100%" title="另存附件" onclick="saveFile('+n.id+','+i+')">'+chip(f)+'</button>').join('')+'</div>'
}
async function saveFile(id,i){
 try{const f=await archive(note(id).files[i]);await host('download',{id:f.id,name:f.name})}catch(e){toast('文件无法保存。'+String(e))}
}
