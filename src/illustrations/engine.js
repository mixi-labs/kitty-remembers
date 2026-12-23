const names=['新年烟火','橘子熟了','冒出新芽','去追蝴蝶','荡秋千','顺流而下','分一口夏天','听一首歌','读到秋天','去看银杏','一起喝一杯','围巾和初雪']
const captions=['左爪一束，右爪一束，新年就亮了。','橘子滚了一圈，午觉还没睡完。','春天刚到，泥土里就探出了一对猫耳朵。','前面那只蝴蝶，等等我们。','荡到最高处，刚好碰到五月的风。','小船晃呀晃，鱼儿在前面带路。','中间那一口最甜。','耳机里是夏天，尾巴跟着打拍子。','读完这一页，就去晒太阳。','坐一会儿，等一把金色的小扇子落下来。','天气冷了，坐近一点。','第一片雪，落在了谁的鼻尖上？']
const red='#db5938',brick='#a8432a',sun='#efad3c',gold='#f7c64e',grass='#95ac40',light='#deda5c',lake='#589ec7',blue='#377ba4',lilac='#ab89b0',green='#609062',pink='#e9b09a',white='#fffef9',plum='#573255',moss='#617e2b',navy='#235775'
const {sin,cos,PI}=Math,tau=2*PI
const W=920,H=520
const stage=document.createElement('canvas');stage.width=W;stage.height=H
const c=stage.getContext('2d',{willReadFrequently:true})
c.setTransform(2,0,0,2,0,0);c.lineJoin=c.lineCap='round'
function path(d,fill,stroke,w=3){
 const shape=typeof d==='string'?new Path2D(d):d
 if(fill){c.fillStyle=fill;c.fill(shape)}
 if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(shape)}
}
function line(d,col,w=3){path(d,null,col,w)}
function oval(x,y,a,b,col,r=0,stroke,w){const q=new Path2D;q.ellipse(x,y,a,b,r,0,tau);path(q,col,stroke,w)}
function g(x,y,r,s,fn,sy=s){c.save();c.translate(x,y);c.rotate(r);c.scale(s,sy);fn();c.restore()}
function face(x,y,r,s,ink=brick,eye='open'){
 g(x,y,r,s,()=>{
  line('M-26 1Q-48 -4 -64 -2 M-26 2Q-48 5 -60 14 M25 2Q42 -3 65 -1 M26 3Q46 6 60 15',ink,2.15)
  line('M-4 1L0 5L4 1M0 5L0 11M-7 10Q-2 14 0 10Q4 14 8 10',ink,2.5)
  for(const u of [-17,17]){
   if(eye==='nap'||eye==='joy'||eye==='wink'&&u>0)line('M'+(u-6)+' -11q6 '+(eye==='nap'?5:-6)+' 12 0',ink,2.9)
   else if(eye==='flat')line('M'+(u-5)+' -10h10',ink,3)
   else oval(u,-11,2.85,eye==='dot'?3.9:5.6,ink,.15)
  }
 })
}
function spark(x,y,s,col,r=.2){g(x,y,r,s,()=>line('M0 -12L0 12M-11 0H11M-7 -8L7 8M-7 7L7 -7',col,3.8))}
function star(x,y,s,col,r=.25){g(x,y,r,s,()=>path('M0 -32L9 -9L34 -7L14 7L20 27L0 16L-22 27L-15 6L-34 -9L-10 -10Z',col))}
function leaf(x,y,r,s,col){g(x,y,r,s,()=>{path('M0 1Q-27 -30 6 -57Q25 -22 0 1Z',col);line('M0 7Q-3 -10 3 -38',green,1.7)})}
function flower(x,y,s,col){g(x,y,.23,s,()=>{for(let i=0;i<6;i++)g(0,0,i*1.047,1,()=>oval(0,-14,8,12,col));oval(0,0,7,7,gold)})}
function limb(d,col,ink,w=20){
 if(col===white)line(d,ink,w+8)
 line(d,col,w)
}
function catHead(col,ink,eye,r=0){
 path('M-53 6Q-56 -8 -46 -45Q-45 -51 -39 -46L-19 -29Q0 -33 20 -29L41 -48Q45 -51 47 -45L52 -9Q60 14 40 24Q20 35 -19 31Q-51 29 -53 6Z',col,col===white?ink:null,4.5)
 face(0,1,r,.82,ink,eye)
}
function dumpling(col,ink,eye='nap'){
 path('M-88 16Q-91 -21 -44 -23Q-22 -24 -8 -19L6 -43Q9 -50 15 -44L27 -29L53 -28L71 -45Q76 -48 77 -39L81 -14Q98 24 67 32Q24 39 -53 35Q-85 34 -88 16',col,col===white?ink:null,4.8)
 face(42,1,0,.72,ink,eye)
 line('M23 17Q-3 16 4 34',ink,2.5)
}
function longCat(col,ink,eye){
 path('M-133 -17Q-157 -15 -177 14Q-182 26 -166 27L-124 10L-148 43Q-150 57 -133 53L-85 21Q-23 33 29 17Q69 9 113 31Q138 41 136 26Q129 15 98 5Q147 2 154 -13Q158 -24 139 -21L119 -19L108 -58Q105 -65 85 -40L49 -35L27 -55Q19 -61 18 -30Q-21 -19 -74 -25Q-115 -33 -133 -17Z',col,col===white?ink:null,4.5)
 face(74,-12,-.13,.76,ink,eye)
}
// Grain follows the moving drawing. Transparent margins are discarded after each layer is painted.
function scene(month){
 if([2,9].includes(month))return sketchScene(month)
 if(month===6||month===12)return classicScene(month)
 let seed=month*977
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const layers=[]
 function layer(paint,motion){
  c.clearRect(0,0,460,260);c.save();paint();c.restore()
  const src=c.getImageData(0,0,W,H).data
  let x0=W,x1=0,y0=H,y1=0
  for(let j=0;j<H;j++){
   let a=0,b=W-1
   while(a<=b&&!src[(j*W+a)*4+3])a++
   if(a>b)continue
   while(!src[(j*W+b)*4+3])b--
   x0=Math.min(x0,a);x1=Math.max(x1,b);y0=Math.min(y0,j);y1=j
  }
  x0-=4;y0-=4
  const el=document.createElement('canvas'),w=el.width=x1-x0+5,h=el.height=y1-y0+5
  const brush=el.getContext('2d'),im=brush.createImageData(w,h),dst=im.data
  const rough=month===10||month===5?.78:1
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const u=Math.round(i+x0+(.82*sin(j*.24)+.42*sin((i+j)*.63)+(rand()-.5)*3.7)*rough)
   const v=Math.round(j+y0+(.75*sin(i*.16)+(rand()-.5)*3.65)*rough)
   const pos=(v*W+u)*4;if(!src[pos+3])continue
   const idx=(j*w+i)*4
   const val=(rand()-.5)*49+sin((j+i*.68)*2.15+sin(i*.044)*3+sin(j*.06+i*.02))*5+6*sin(i*.064+j*.03)
   for(let k=0;k<3;k++)dst[idx+k]=src[pos+k]+val
   dst[idx+3]=src[pos+3]*(rand()<.045?.42+rand()*.49:.86+rand()*.14)
  }
  brush.putImageData(im,0,0)
  layers.push({el,x:x0/2,y:y0/2,motion})
 }
 let t=0
 const step=(a,b)=>{const k=Math.min(1,Math.max(0,(t-a)/(b-a)));return k*k*(3-2*k)}
 const bump=(a,b,d)=>step(a,b)*(1-step(b,d))
 const wave=()=>sin(PI*t)**2
 const nod=(x,y,offset=0,amp=.08)=>q=>{const u=bump(.04+offset,.36+offset,.8+offset);q.translate(0,-6*u);pivot(q,x,y,amp*u)}
 function pivot(q,x,y,r,sx=1,sy=sx){q.translate(x,y);q.rotate(r);q.scale(sx,sy);q.translate(-x,-y)}
 switch(month){
