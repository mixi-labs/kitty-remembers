case 5:{
 const rope='#829b4a',wood='#a67547'
 const milk='#fffaf0',ginger='#f2ab60',ink='#ba623d'
 const angle=()=>-.145*cos(tau*t)
 const ride=q=>q.translate(-145*sin(angle()),145*(cos(angle())-1))
 const lag=()=>sin(tau*t)*wave()
 const perch=q=>{ride(q);q.translate(-12,0)}
 layer(()=>{
  line('M80 46Q130 34 184 38Q288 43 349 34L378 31',wood,5.2)
  line('M113 41Q97 35 91 25M346 34Q359 36 369 46',wood,3)
  leaf(99,35,-1.16,.55,grass);leaf(108,39,.49,.53,green)
  leaf(351,34,.52,.55,grass);leaf(362,41,2.03,.57,green)
  // A single blossom at the fork, with loosely overlapping petals.
  g(96,38,-.22,1,()=>{
   for(let i=0;i<5;i++)g(0,0,tau*i/5,1,()=>oval(0,-8.8,6.5,8.4,'#e97859',.12))
   oval(0,0,4.8,4.3,gold)
  })
 })
 for(const x of [135,325]){
  layer(()=>{line('M'+x+' 37v151',rope,4.1);oval(x,38,4,5,rope)},q=>pivot(q,x,38,angle()))
 }
 // Curl the tail under the seat, with a slight lag on the return swing.
 layer(()=>{
  line('M183 157C135 159 162 221 117 223Q97 222 98 203',ginger,15)
  line('M145 207l-9 -6M136 217l-7 -9','#d88143',4.6)
 },
  q=>{perch(q);pivot(q,183,157,.29*lag())})
 layer(()=>{
  path('M119 180Q210 183 341 179L340 194Q213 198 119 193Z',red)
  line('M134 181L134 193M325 180L325 194',brick,3.5)
 },ride)
 layer(()=>{
  const body=new Path2D('M154 157C155 127 181 118 208 117L207 89Q207 82 214 86L239 102Q253 97 272 96L293 73Q299 67 301 77L309 118C322 150 303 180 276 182Q234 187 185 183Q152 184 154 157Z')
  path(body,milk)
  c.save()
  c.clip(body)
  path('M144 112L188 111C204 120 203 142 187 149Q173 155 172 167Q170 177 155 175L143 155Z',ginger)
  path('M200 76L240 89Q237 106 221 110Q209 114 200 111Z',ginger)
  path('M256 89C272 96 274 110 292 113Q309 116 315 130L312 66L282 60Z',ginger)
  c.restore()
  path(body,null,ink,3.6)
  face(258,133,-.13,.9,brick,'joy')
 },q=>{perch(q);pivot(q,233,182,.035*lag())})
 for(const [x,y,r,amount] of [[219,161,.08,30],[282,156,-.09,40]]){
  layer(()=>g(x,y,r,1,()=>{
   path('M-13 0Q-15 12 -12 '+amount+'C-10 '+(amount+16)+' 11 '+(amount+16)+' 12 '+amount+'L12 0',milk,ink,3.5)
   oval(0,1,11,6,milk)
   line('M-4 '+(amount+5)+'v5M3 '+(amount+5)+'v5',brick,1.7)
  }),q=>{perch(q);pivot(q,x,y,-.26*lag())})
 }
 for(const [x,y,r,s] of [[67,135,.88,.45],[378,107,-.93,.41]]){
  layer(()=>leaf(x,y,r,s,grass),q=>{q.translate(14*lag(),24*wave());pivot(q,x,y,.7*wave())})
 }
 break
}
case 7:{
 const blush='#f5b7b4',rose='#a54b49'
 const friends=[[119,109,-.17,.96,sun,brick,'joy'],[230,100,-.035,1.1,white,red,'dot'],[341,103,.16,.96,blush,rose,'open']]
 for(const [i,[x,y,r,s,col,ink,eye]] of friends.entries()){
  layer(()=>g(x,y,r,s,()=>{
   if(i===1){
    // Carry the cheeks down behind the melon, so no chin line crosses the little paws.
    path('M-46 48Q-60 23 -53 -7L-45 -45Q-44 -50 -39 -46L-19 -29Q0 -33 20 -29L41 -48Q45 -51 47 -45L53 -7Q59 20 46 48Z',white,red,3.55)
    face(0,2,.01,.82,red,eye)
   }else catHead(col,ink,eye)
  }),nod(x,y+25,.09*i,i===2?-.13:.11))
 }
 layer(()=>{
  path('M61 137Q92 221 227 223Q371 222 398 124Z',green)
  path('M68 136Q112 217 229 214Q358 210 391 124Z',light)
  path('M76 135Q113 206 229 206Q345 205 382 125Z',red)
  for(let i=0;i<10;i++)oval(117+25*i,146+12*(i%2),2.4,5,'#6c322b',.12*i-.5)
  for(let i=0;i<5;i++)oval(169+31*i,180-i%2*4,2.35,4.8,'#6c322b',.3)
  for(const [x,y,col] of [[94,135,sun],[145,133,sun],[198,131,white],[262,128,white],[316,126,blush],[365,125,blush]]){
   if(col===white)g(x,y,0,1.1,()=>{
    path('M-11 -6Q-14 9 -3 10Q12 12 11 -5',white,red,3)
    oval(0,-5,9,6,white)
   })
   else oval(x,y,11.6,9.7,col,.06)
  }
 },q=>pivot(q,230,174,.036*sin(tau*t)*wave()))
 break
}
case 8:{
 const beat=()=>sin(tau*2*t)*wave()
 const ink='#477f9e',mist='#98bacc'
 const mirror=q=>{q.translate(460,0);q.scale(-1,1)}
 const relax=q=>{mirror(q);pivot(q,214,193,.016*beat(),1,1-.044*wave())}
 layer(()=>{
  line('M319 144C374 145 298 221 367 218C413 215 412 132 377 148',blue,2.65)
  g(370,176,.13,.84,()=>{
   path('M-28 -26Q-30 -31 -21 -31L25 -30Q32 -30 31 -22L32 20Q32 25 25 25L-23 27Q-29 26 -29 19Z',red)
   path('M-19 -18L21 -19L21 3L-20 4Z','#fff3ce')
   line('M-10 -7L10 -8',navy,2)
   for(const x of [-10,10])oval(x,-7,4.1,4.2,navy)
   line('M-16 15L-11 15M-4 15H3M11 15H15',white,3)
   line('M5 -31V-37',navy,5)
  })
 },mirror)
 // The tail rocks about its root. The unbroken belly tucks the paws under the chin.
 layer(()=>{
  path('M125 151C88 169 60 149 62 118C63 105 47 105 46 119C43 156 73 185 119 170L126 166Z',mist,ink,3.8)
 },q=>{relax(q);pivot(q,112,160,.24*beat())})
 layer(()=>{
  g(260,133,.105,1,()=>line('M-65 4C-68 -99 71 -96 65 5',red,9))
  const body=new Path2D('M99 156C107 117 161 110 201 119L214 81Q216 72 223 78L244 98Q264 97 280 103L302 88Q309 84 309 93L312 121C316 146 305 153 302 163C299 172 311 184 294 191C283 196 259 193 232 195C189 198 139 200 116 192Q102 188 99 172')
  path(body,white)
  c.save()
  c.clip(body)
  path('M88 103L165 102C180 117 174 139 155 144C138 148 145 171 122 176Q104 180 90 171Z',mist)
  path('M264 90C279 108 286 123 319 124L321 73Z',mist)
  c.restore()
  path(body,null,ink,3.9)
  g(260,133,.105,1,()=>{
   face(1,5,0,.78,blue,'nap')
   for(const sign of [-1,1])g(61*sign,3,-sign*.12,1,()=>{
    oval(4*sign,-1,13,21,red)
    oval(-3*sign,1,8,22,sun)
    line('M0 -10Q3 0 0 11',gold,2.5)
   })
  })
 },relax)
 const song=(x,y,r,s,col,double,k)=>layer(()=>g(x,y,r,s,()=>{
  oval(0,2,8,5.2,col,-.38);line('M6 0V-26',col,4)
  if(double){line('M6 -23L28 -27L29 -4',col,4);oval(23,-2,8,5.2,col,-.38)}
  else line('M6 -25Q7 -20 15 -17',col,4)
 }),q=>{q.translate(5*beat(),-16*bump(k,k+.34,.97));pivot(q,x,y,.21*beat())})
 song(314,91,-.23,.89,red,true,.11);song(270,59,.17,.81,blue,false,.02);song(65,98,.19,.75,grass,true,.3)
 break
}
