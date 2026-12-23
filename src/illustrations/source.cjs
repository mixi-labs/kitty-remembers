const fs=require('fs'),path=require('path')
const load=name=>fs.readFileSync(path.join(__dirname,name+'.js'),'utf8')
// The notebook and the standalone album use the same twelve renderers.
module.exports=()=>load('sketch')+load('classic')+load('engine')+['first','middle','last'].map(load).join('\n')
