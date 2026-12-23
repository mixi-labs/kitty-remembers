// Original paper boat and winter cat, centered on the taller album page.
function classicScene(m){
const red='#d85737',brick='#ad4329',sun='#efae3c',gold='#f6c650',grass='#91a93e',light='#deda5c',lake='#579ac1',blue='#336f95',lilac='#a581a1',green='#56855d',pink='#e9ac95',white='#fffdf5'
let seed=m*977;const rand=()=>((seed=seed*16807%2147483647)/2147483647)
const W=920,H=440
let layers=[],c,faces=[]
function start(){const a=document.createElement('canvas');a.width=W;a.height=H;c=a.getContext('2d',{willReadFrequently:true});c.scale(2,2);c.lineJoin=c.lineCap='round'}
function path(d,fill,stroke,w=3){
 const shape=typeof d==='string'?new Path2D(d):d
 if(fill){c.fillStyle=fill;c.fill(shape)}
 if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(shape)}
}
function line(d,color,w=3){path(d,null,color,w)}
function oval(x,y,a,b,color,r=0,stroke,w){const p=new Path2D;p.ellipse(x,y,a,b,r,0,Math.PI*2);path(p,color,stroke,w)}
function g(x,y,r,s,fn){c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);fn();c.restore()}
function end(action='still',x=230,y=110){
 const src=c.getImageData(0,0,W,H).data
 const image=c.createImageData(W,H),dst=image.data
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 const idx=(j*W+i)*4
 const u=Math.round(i+1.1*Math.sin(j*.24)+.6*Math.sin((i+j)*.63)+(rand()-.5)*3.9),v=Math.round(j+.9*Math.sin(i*.16)+(rand()-.5)*4)
 const pos=(v*W+u)*4;if(!src[pos+3])continue
 const a=rand(),b=rand()
 const streak=Math.sin((j+i*.68)*2.15+Math.sin(i*.044)*3+Math.sin(j*.06+i*.02))*5
 const val=(a-.5)*48+streak+6*Math.sin(i*.064+j*.03)
 for(let k=0;k<3;k++)dst[idx+k]=src[pos+k]+val
 dst[idx+3]=src[pos+3]*(b<.051?.38+rand()*.52:.86+rand()*.14)
 }
 c.putImageData(image,0,0);layers.push({canvas:c.canvas,action,x,y});start()
}
function face(x,y,r,s,color=brick,eyes="open"){
 faces.push({x,y,r,s,color,eyes})
 g(x,y,r,s,()=>{
 line('M-28 1Q-48 -4 -67 -2 M-28 2Q-48 5 -64 13 M25 2Q42 -3 65 -1 M26 3Q46 6 62 14',color,1.65)
 line('M-4 2L0 5L4 1M0 5L0 11M-7 10Q-2 14 0 10Q4 14 8 10',color,2.15)
 })
}
function spark(x,y,s,col){g(x,y,.2,s,()=>line('M0 -12L0 12M-11 0H11M-7 -8L7 8M-7 7L7 -7',col,3.7))}
function leaf(x,y,r,s,col){g(x,y,r,s,()=>{path('M0 1Q-27 -30 6 -57Q25 -22 0 1Z',col);line('M0 7Q-3 -10 3 -38',green,1.6)})}
function fir(x,y,s,col){g(x,y,0,s,()=>{line('M-1 3L0 -35',brick,4);path('M-2 -104L-26 -56L-15 -58L-39 -15Q-7 -9 35 -15L17 -53L25 -54Z',col);line('M-14 -68L-2 -107L12 -81M-24 -31L-16 -47L-5 -44',white,4)})}
function fish(x,y,r,s,col){g(x,y,r,s,()=>{path('M-27 1Q-8 -22 13 -6L30 -17L28 14L14 7Q-6 22 -27 1Z',col);oval(-14,-3,2,2,white)})}
start()
switch(m){
case 6:
line('M44 173Q76 182 98 171T149 171T200 173T250 171T300 171T351 170T402 172M142 189Q202 195 280 189',lake,3.5)
fish(376,118,-.4,.91,gold);end('float',220,170)
path('M145 137Q155 92 195 90L213 40Q216 32 223 42L240 67L274 76L302 61Q309 58 306 69L296 113L277 145Q200 149 145 137Z',gold)
face(258,104,.23,.89,brick);end('cat',225,153)
path('M80 111L230 143L366 103L311 173L140 173Z',lake);line('M144 169L230 143L309 171',white,2)
oval(242,141,12,10,gold,-.14);oval(279,130,12,10,gold,-.25);end();break
case 12:
fir(87,163,.92,grass);fir(43,171,.56,green);fir(396,163,1.15,green);fir(425,173,.66,grass)
line('M29 176Q131 162 203 174T429 176',green,2.1);end()

path('M108 157C87 113 128 77 187 84Q217 88 243 83Q252 64 265 42Q268 38 273 43L292 67L322 69L346 44Q353 41 354 51L356 95C384 155 339 173 290 172Q224 169 190 174Q116 183 108 157Z',gold)
line('M266 141Q247 143 243 155Q243 168 266 171M300 147Q280 144 270 159Q270 170 305 172',brick,2.2)
face(301,115,.105,.97,brick,'open')
path('M246 79Q219 101 235 169L257 170Q241 111 263 64Z',red)
line('M251 83Q205 70 176 36Q158 25 136 33',red,14)
line('M139 28L123 25M135 33L121 33M140 37L125 42',red,3.6)
line('M229 135L248 134M229 125L248 122M184 31L174 42M191 40L182 51',white,3)
end('cat',220,168)
line('M181 164Q120 185 111 142C105 118 141 107 144 130',sun,16);end('tail',181,164)
for(let i=0;i<6;i++)spark(...[[47,61,.5],[218,28,.55],[367,52,.65],[139,69,.46],[300,31,.42],[411,91,.41]][i],'#8eb5c5')
end('float',220,73);break
}

function eyes(closed){
 const image=document.createElement('canvas')
 image.width=W;image.height=H
 const ctx=image.getContext('2d')
 ctx.scale(2,2)
 for(const f of faces){
  ctx.save()
  ctx.translate(f.x,f.y);ctx.rotate(f.r);ctx.scale(f.s,f.s)
  ctx.fillStyle=ctx.strokeStyle=f.color;ctx.lineCap='round';ctx.lineWidth=2.45
  for(const x of [-17,17]){
   ctx.beginPath()
   if(closed){ctx.moveTo(x-5.5,-10);ctx.quadraticCurveTo(x,-15,x+5.5,-10);ctx.stroke()}
   else{ctx.ellipse(x,-11,2.55,5.5,.16,0,Math.PI*2);ctx.fill()}
  }
  ctx.restore()
 }
 return image
}
const openEyes=eyes(false),closedEyes=eyes(true)
return (ctx,t=0)=>{
 const lift=Math.sin(t*Math.PI)**2,rock=Math.sin(t*2*Math.PI)*lift
 ctx.setTransform(2,0,0,2,0,40)
 ctx.clearRect(0,-20,460,260)
 for(const l of layers){
  ctx.save()
  if(m===6){
   if(l.action==='float')ctx.translate(4*rock,-4*lift)
   else {ctx.translate(223,157);ctx.rotate(.064*rock);ctx.translate(-223,-157-4*lift)}
  }else{
   if(l.action==='float')ctx.translate(8*rock,21*lift)
   if(l.action==='tail'){ctx.translate(l.x,l.y);ctx.rotate(.18*lift);ctx.translate(-l.x,-l.y)}
   if(l.action==='cat'){ctx.translate(220,168);ctx.scale(1,1+.026*lift);ctx.translate(-220,-168)}
  }
  ctx.drawImage(l.canvas,0,0,460,220)
  if(l.action==='cat')ctx.drawImage(lift<.82?openEyes:closedEyes,0,0,460,220)
  ctx.restore()
 }
}
}
