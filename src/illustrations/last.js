case 10:{
 const amber='#df8932',honey='#f8c348',butter='#edcf55',bark='#985b39'
 // Each fan is split in the middle, with a fine stalk and radiating veins.
 function fan(x,y,r,s,col){
  g(x,y,r,s,()=>{
   line('M1 10Q0 1 -5 -13',amber,2.4)
   path('M0 0C-11 -14 -24 -9 -35 -26Q-37 -31 -31 -34Q-30 -40 -23 -39Q-19 -47 -13 -44Q-9 -50 -4 -46L-2 -32Q1 -51 8 -47Q12 -50 16 -45Q24 -46 25 -41Q32 -41 31 -35Q42 -29 33 -24Q13 -14 0 0',col)
   line('M0 -2Q-11 -19 -22 -27M0 -3L-9 -30M1 -2L13 -28M2 -2L24 -24',amber,1.35)
  })
 }
 layer(()=>{
  // A single outline from the tilted ear all the way around the curled tail.
  path('M183 132Q164 126 162 104L158 64Q158 56 164 61L197 78Q215 71 235 72L258 50Q263 45 265 53L276 92Q281 114 266 129Q292 163 282 197C314 205 335 190 341 167C345 151 364 156 360 172Q345 229 272 216Q249 222 207 219C153 218 151 174 183 132Z',white,bark,4.1)
  path('M227 73L236 73L261 50Q264 56 273 86Q247 101 227 73',honey)
  line('M172 111L143 111M174 117L149 125M265 97L292 88M266 103L294 105',bark,2.6)
 },q=>pivot(q,225,216,-.035*wave()))
 layer(()=>fan(382,208,1.15,.69,honey))
 for(const [x,y,r,s,col,k] of [[110,96,-.66,1.03,honey,0],[328,67,.63,.75,butter,.17]]){
  layer(()=>fan(x,y,r,s,col),q=>{
   const v=bump(k,.52+k,.99)
   q.translate(15*sin(tau*t)*v,(x===110?60:43)*v)
   pivot(q,x,y,-1.12*v)
  })
 }
 break
}
case 11:{
 // Match the grain of the selected fourth coffee study.
 seed=14*977
 const jade='#508e7d',cream='#fff3d2',coffee='#8c4931',caramel='#d48745',amber='#f5ba49'
 function mug(x,y,s,col,side){
  g(x,y,0,side*s,()=>{
   line('M43 18C90 -10 90 49 42 49',col,10)
   path('M-55 0Q-53 66 -24 71Q0 76 24 71Q54 66 55 0Z',col)
   oval(0,0,55,14,cream)
   oval(0,1,50,11,coffee)
   line('M-41 -1Q-34 -7 -17 -6M24 6Q37 5 41 1',caramel,2.2)
   path('M0 7C-33 -1 -14 -9 0 -3C13 -10 31 -1 0 7Z',cream)
   line('M-43 22Q-42 35 -37 42',cream,3)
  },s)
 }
 const lean=()=>bump(.04,.52,.98)
 layer(()=>line('M51 194Q206 199 409 193',jade,3.7))
 for(const [x,side,col,ink,expression] of [[157,1,'#82abc0',navy,'joy'],[302,-1,white,red,'nap']]){
  layer(()=>g(x,138,side*.085,1,()=>{
   path('M-70 51Q-71 20 -61 1Q-69 -12 -65 -45L-60 -88Q-60 -95 -54 -90L-25 -65Q-8 -69 21 -65L50 -90Q56 -95 57 -86L63 -40Q68 -13 59 0Q70 18 70 51Q0 57 -70 51Z',col,col===white?ink:null,4.3)
   if(col===white)path('M-62 -56L-59 -89L-29 -64Q-31 -35 -62 -37',amber)
   face(side*3,-24,0,.94,ink,expression)
  }),q=>pivot(q,x,188,.045*side*lean()))
  layer(()=>{
   mug(x-side*14,142,.76,side===1?red:jade,-side)
   g(x,186,0,side,()=>{
    const edge=col===white?ink:'#447a9b'
    path('M-70 -26C-45 -40 -29 -4 -59 -4Q-73 -3 -74 -12Q-75 -19 -70 -26Z',col,col===white?ink:null,3.1)
    path('M40 -26C14 -39 3 -6 27 -4Q34 -3 41 -6',col,edge,2.6)
   },1)
  })
 }
 layer(()=>g(230,28,0,.84,()=>path('M0 15C-40 -14 -9 -24 0 -9C11 -25 40 -12 0 15',red)),q=>{q.translate(0,-6*lean());pivot(q,230,28,.13*wave(),1+.2*lean())})
 break
}
}
 return function(ctx,phase=0){
  t=phase
  ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,460,260)
  for(const {el,x,y,motion} of layers){
   ctx.save();if(motion)motion(ctx);ctx.drawImage(el,x,y,el.width/2,el.height/2);ctx.restore()
  }
 }
}
