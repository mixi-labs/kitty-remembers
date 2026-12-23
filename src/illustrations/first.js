case 1:{
 // The paws, shoulders and cheeks share a single wax-crayon edge.
 const sway=q=>pivot(q,229,209,.041*sin(tau*t)*wave(),1,1+.034*wave())
 layer(()=>{
  path('M142 137Q150 105 174 58C178 51 182 53 187 59L208 82Q230 78 253 82L279 55Q286 47 290 58Q308 93 315 132Q344 128 373 110C406 94 427 132 403 153C370 181 289 208 229 209C168 211 86 186 53 163C25 143 43 101 72 113Q112 132 142 137Z',gold)
  face(228,126,-.045,1.18,brick)
  line('M60 69Q72 105 73 146M397 67Q388 103 385 142',red,4.3)
  line('M73 134L73 146M386 131L385 142',red,7)
 },sway)
 for(const [x,y,delay,r] of [[60,68,.01,.07],[397,66,.17,-.26]]){
  layer(()=>g(x,y,r,1,()=>{
   for(let i=0;i<9;i++)g(0,0,i*tau/9,1,()=>{
    const len=[27,21,25,16,24,20,28,19,23][i]
    path('M-4 3Q-4 -9 -1 -'+len+'Q5 -12 4 1Z',red)
   })
   oval(0,0,7,7,red)
  }),q=>{sway(q);pivot(q,x,y,.29*wave(),1+.18*bump(delay,.32+delay,.79+delay))})
  for(let j=0;j<2;j++)layer(()=>{
   for(let i=0;i<4;i++)g(x,y,r+.32+(i*2+j)*tau/8,1,()=>{
    line('M0 29l1 5',j?sun:red,3.8)
   })
  },q=>{
   const pulse=bump(delay+j*.12,.3+delay+j*.12,.71+delay+j*.12)
   sway(q);pivot(q,x,y,.22*pulse,1+.45*pulse);q.globalAlpha=1-.48*pulse
  })
 }
 break
}
case 3:{
 const rise=q=>{q.translate(0,-11*wave());pivot(q,230,186,.075*sin(tau*t)*wave())}
 layer(()=>{
  path('M156 194Q145 161 162 130L176 83Q178 77 184 83L208 107Q233 103 254 110L285 93Q293 89 292 98L292 140Q300 176 283 203L161 207Z',light)
  face(225,148,.09,1.02,moss)
 },rise)
 layer(()=>{
  line('M230 112Q238 91 236 76',green,4.3)
  path('M236 82Q194 91 177 51Q225 47 236 82Z',grass)
  path('M236 81C233 58 258 36 294 42Q281 80 236 81Z',green)
  line('M236 81L201 64M236 81L268 55',moss,2.2)
 },q=>{rise(q);pivot(q,231,109,.14*sin(tau*2*t)*wave(),1+.17*wave(),1+.09*wave())})
 layer(()=>{
  path('M72 205Q92 194 123 195Q167 171 206 183Q233 179 253 184Q294 180 324 194Q362 193 387 208Q301 215 228 213Q138 216 72 205', '#dd8c59')
  for(const [x,y] of [[120,203],[144,198],[213,196],[236,203],[251,193],[309,200],[330,204]])oval(x,y,3.4,1.7,brick,-.23)
  for(const [x,y] of [[174,184],[274,187]])g(x,y,.06,1,()=>{
   oval(0,0,18,14,light)
   line('M-5 6V13M4 6V13',moss,2.1)
  })
 })
 for(const [x,y,r,s] of [[102,199,-.26,.92],[353,200,.25,1.14]]){
  layer(()=>g(x,y,r,s,()=>{
   line('M0 0Q3 -17 0 -29',green,3)
   leaf(1,-17,-1.11,.69,green);leaf(1,-22,.79,.73,grass)
  }),q=>pivot(q,x,y,.09*sin(tau*t)*wave(),1,1+.17*wave()))
 }
 break
}
case 4:{
 layer(()=>{
  g(181,82,-.09,.75,()=>{line('M-108 -13Q-162 -29 -182 -57',sun,16);longCat(sun,brick,'open')})
 },q=>q.translate(27*bump(.01,.37,.8),-10*wave()))
 layer(()=>{
  g(258,155,-.08,.78,()=>{
   c.scale(-1,1);limb('M-105 -4Q-179 4 -196 -55',white,grass,12);longCat(white,grass,'joy');line('M-130 -4Q-160 -7 -174 -19',white,10)
  })
 },q=>q.translate(-22*bump(.16,.51,.93),-6*wave()))
 layer(()=>g(216,213,-.05,.61,()=>dumpling(grass,white,'nap')),nod(192,219,.19,.07))
 layer(()=>g(355,64,.36,.83,()=>line('M0 4C-49 -42 -44 19 -16 14Q-32 43 -11 35L0 9Q33 55 21 17C57 -4 33 -31 0 4M0 4L-7 -20M0 4L12 -18',red,4)),q=>{q.translate(26*sin(PI*t),-11*sin(tau*t));pivot(q,355,64,-.3*wave(),1-.44*sin(PI*t*5)**2,1)})
 break
}
