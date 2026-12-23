// Three illustrated scenes from the seasonal sketchbook.
function sketchScene(m){
const red='#d85737',brick='#ad4329',sun='#efae3c',gold='#f6c650',grass='#91a93e',light='#deda5c',lake='#579ac1',blue='#336f95',lilac='#a581a1',green='#56855d',pink='#e9ac95',white='#fffdf5'
 const tau=Math.PI*2, {sin,cos,PI}=Math, olive='#527338',plum='#542d53'
 const scratch=document.createElement('canvas')
 scratch.width=920;scratch.height=440
 const paper=scratch.getContext('2d',{willReadFrequently:true})
 paper.setTransform(2,0,0,2,460,220)
 let seed=m*977,c=paper,t,b,blink,p
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 function path(d,fill,stroke,w=3){
  const shape=typeof d==='string'?new Path2D(d):d
  if(fill){c.fillStyle=fill;c.fill(shape)}
  if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(shape)}
 }
 function line(d,color,w=3){path(d,null,color,w)}
 function oval(x,y,a,h,color,r=0,stroke,w){const shape=new Path2D();shape.ellipse(x,y,a,h,r,0,tau);path(shape,color,stroke,w)}
 function group(x,y,r,fn,sx=1,sy=sx){c.save();c.translate(x,y);c.rotate(r);c.scale(sx,sy);fn();c.restore()}
 // Bake the grain once in local coordinates. Only the painted rectangle is retained.
 function crayon(paint){
  c=paper;c.clearRect(-230,-110,460,220);c.lineJoin=c.lineCap='round';paint()
  const src=c.getImageData(0,0,920,440).data
  let x0=920,x1=0,y0=440,y1=0
  for(let j=0;j<440;j++){
   let a=0,z=919
   while(a<=z&&!src[(j*920+a)*4+3])a++
   if(a>z)continue
   while(!src[(j*920+z)*4+3])z--
   x0=Math.min(x0,a);x1=Math.max(x1,z);y0=Math.min(y0,j);y1=j
  }
  x0-=4;y0-=4
  const sheet=document.createElement('canvas'),w=sheet.width=x1-x0+5,h=sheet.height=y1-y0+5
  const brush=sheet.getContext('2d'),im=brush.createImageData(w,h),dst=im.data
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const u=Math.round(i+x0+.76*sin(j*.24)+.43*sin((i+j)*.63)+(rand()-.5)*3.3)
   const v=Math.round(j+y0+.72*sin(i*.16)+(rand()-.5)*3.3)
   const pos=(v*920+u)*4;if(!src[pos+3])continue
   const idx=(j*w+i)*4
   const val=(rand()-.5)*49+sin((j+i*.68)*2.15+sin(i*.044)*3+sin(j*.06+i*.02))*5+6*sin(i*.064+j*.03)
   for(let k=0;k<3;k++)dst[idx+k]=src[pos+k]+val
   dst[idx+3]=src[pos+3]*(rand()<.052?.4+rand()*.52:.86+rand()*.14)
  }
  brush.putImageData(im,0,0)
  return (x,y,r=0,sx=1,sy=sx,alpha=1)=>{
   if(alpha<=0||!sx||!sy)return
   group(x,y,r,()=>{c.globalAlpha*=alpha;c.drawImage(sheet,x0/2-230,y0/2-110,w/2,h/2)},sx,sy)
  }
 }
 const step=(a,z)=>{const u=Math.min(1,Math.max(0,(p-a)/(z-a)));return u*u*(3-2*u)}
 const pulse=(a,peak,z)=>step(a,peak)*(1-step(peak,z))
 const drawScene=fn=>(ctx,phase=0)=>{
  const seconds=phase*PI/2.2
  c=ctx;t=seconds;p=phase;b=sin(2.2*t);blink=t>0&&(t+m*.33)%4.75>4.59
  c.setTransform(2,0,0,2,0,40);c.clearRect(0,-20,460,260);c.lineJoin=c.lineCap='round'
  fn()
 }
 function leaf(x,y,r,s,col){group(x,y,r,()=>{path('M0 1Q-27 -30 6 -57Q25 -22 0 1Z',col);line('M0 7Q-3 -10 3 -38',green,1.6)},s)}
 function flower(x,y,s,col){group(x,y,.23,()=>{for(let i=0;i<6;i++)group(0,0,i*tau/6,()=>oval(0,-14,8,12,col));oval(0,0,7,7,gold)},s)}

 function face(x,y,r,s,ink,mood,look=0,dy=0){
  group(x,y,r,()=>{
   line('M-23 2Q-43 -3 -58 -2M-23 3Q-40 5 -54 14M23 2Q41 -3 57 -1M23 3Q42 6 53 15',ink,1.7)
   line('M-4 0Q0 6 4 0M0 3L0 8',ink,2.4)
   line('M-8 8Q-4 13 0 8Q4 13 8 8',ink,2)
   for(const sign of [-1,1])group(sign*15,-11,0,()=>{
    if(mood==='nap')line('M-6 0Q0 5 6 0',ink,2.5)
    else if(blink)line('M-5 0L5 0',ink,2.5)
    else oval(look*sign,dy,2.65,5.2,ink,.12*sign)
   },sign,1)
  },s)
 }
 switch(m){
 case 2:{
  const fruit=crayon(()=>{
   path('M-87 8C-88 -48 -43 -54 -8 -49C37 -60 89 -40 87 11C85 57 32 62 -12 59Q-88 58 -87 8',sun)
   for(let i=0;i<32;i++)oval(rand()*117-59,rand()*36+2,1.2,2,red,.6)
   line('M-10 -43L2 -49L12 -44',brick,2)
  })
  const cat=crayon(()=>{
   path('M-74 23C-95 24 -109 23 -115 10C-124 -8 -150 -9 -160 10C-167 22 -156 27 -150 28C-139 31 -144 43 -155 41C-200 31 -171 -39 -106 -5L-102 -8Q-76 -28 -22 -21L-12 -47Q-9 -52 8 -30L41 -29L66 -49L71 -12Q81 16 50 22Q36 29 13 19Q-39 14 -74 23Z',white,red,4)
  })
  const paw=crayon(()=>{line('M0 0Q-8 18 4 33',red,24);line('M2 -6Q-8 18 4 33',white,17)})
  const leaves=crayon(()=>{leaf(1,1,.9,1,grass);leaf(-2,0,1.74,.7,green)})
  return drawScene(()=>{
   const roll=sin(tau*p*1.45)*sin(PI*p)**2,cling=pulse(.16,.43,.89)
   group(229+36*roll,137,-.085+.31*roll,()=>{
    fruit(0,0);leaves(62,-31,.08*b-.32*roll)
    cat(0,-63+1.5*b);face(29,-68+1.5*b,.02,.83,red,cling>.32?'open':'nap',-2*roll,1)
    paw(-30,-55,-.28+.5*roll);paw(49,-49,.15+.6*roll,-1,1)
   })
  })
 }
 case 9:{
  const book=crayon(()=>{
   path('M-136 -31Q-65 -42 0 -7Q56 -45 132 -37L106 34Q60 22 2 47Q-49 21 -114 34Z',gold)
   line('M0 -7L2 46M-132 -34Q-69 -49 -2 -11M5 -11Q59 -48 127 -40',brick,2)
   path('M61 -29L59 17L69 8L78 15L80 -33Z',red)
  })
  const head=crayon(()=>{
   path('M-67 31Q-74 9 -61 -12L-53 -50Q-52 -57 -23 -32Q2 -37 26 -32L61 -54L63 -6Q85 40 21 47L-37 47Q-65 43 -67 31',lilac)
   line('M-42 -9L-62 -18M40 -9L64 -19M-7 -8Q0 -13 7 -8',plum,2.6)
   for(const x of [-24,24])oval(x,-7,18,17,'#fcf4df',0,plum,3)
  })
  const tail=crayon(()=>line('M0 0C57 13 103 -21 80 -55Q69 -68 55 -53',lilac,16))
  return drawScene(()=>{
   const turn=step(.09,.83),lift=sin(PI*turn),read=step(.09,.42)-step(.66,.94)
   tail(291,141,.1*b-.29*lift)
   group(222+13*read,81+1.5*b-7*lift,-.08+.19*read,()=>{
    head(0,0)
    for(const x of [-24,24])if(blink||lift>.93)line('M'+(x-6)+' -5h12',plum,2.8);else oval(x-4+10*read+b,-4,3,5.3,plum)
    line('M-4 2L0 5L4 2M0 5V11M-6 11Q0 9 6 11M-19 11L-75 6M-20 13L-72 21M19 11L75 6M20 13L72 21',plum,2)
   })
   book(230,147)
   if(lift>.001)group(230,139,0,()=>{
    const x=119*cos(PI*turn),y=-28-16*lift
    path('M0 0 Q'+(x*.62+31*lift)+' '+(y-11)+' '+x+' '+y+' l'+(-x*.14)+' 63 Q'+(x*.5)+' '+(y+56)+' 2 53Z','#fff7d9','#c59858',1.8)
   })
   oval(142,113,18,11,lilac,.03);oval(316+7*lift,108-8*lift,18,11,lilac,-.11)
  })
 }
 }
}
