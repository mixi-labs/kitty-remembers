const headingCats = [
 // Peeking over two planted paws.
 `<path fill="#e99828" d="M10 29Q12 19 21 20Q30 19 30 29Z"/>
 <g transform="rotate(-6 20 21)">
  <g class="peekHead" fill="#f6b63e">
   <path class="leftEar" d="M6 18Q5 11 8 5Q9 3 17 13L13 18Z"/>
   <path class="rightEar" d="M23 13Q30 4 32 5Q34 9 34 19Z"/>
   <path d="M5 21C4 15 10 10 19 11C30 10 36 14 35 22C34 31 8 32 5 21Z"/>
   <path d="M16 11.8L17 15M20 11.7V14" stroke="#df8526" stroke-width="2"/>
   <g stroke="#853c21" stroke-width="1.45">
    <path class="peekEyes" d="M16 18L16 20M24 18L24 20" stroke-width="2.3"/>
    <path d="M19 21L20.5 22.4L22 21M20.5 22.4V24M18.5 24Q20.5 25 22.5 24M13 22L2 20M13 23L4 26M28 22L38 20M28 23L36 26" fill="none"/>
   </g>
  </g>
 </g>
 <path fill="#f9c55a" stroke="#d38224" stroke-width="1.1" d="M8 30C8 25 16 25 16 30C16 34 8 34 8 30ZM24 30C24 25 32 25 32 30C32 34 24 34 24 30Z"/>`,
 // Curled up, nose resting on the front paws.
 `<path class="tail" d="M31 25C39 23 37 12 33 10Q30 8 29 11" stroke="#799b4b" stroke-width="5"/>
 <path class="sleepBack" fill="#95b65e" d="M11 28C8 20 13 13 20 12Q34 10 36 22C38 31 22 30 11 28Z"/>
 <g class="sleepHead">
  <path fill="#a1bd65" d="M4 21Q5 14 8 9Q9 8 13 15L20 15Q25 8 26 10L27 20C29 30 3 31 4 21Z"/>
  <path d="M10 20Q12 22.5 14 20M17 20Q19.3 22.5 21.5 20" stroke="#335535" stroke-width="1.9"/>
  <path d="M14.5 23L16 24L17.4 23M16 24V25M9 23L1 22M9 24L2 26M22 23L30 22M22 24L29 26" stroke="#335535" stroke-width="1.4"/>
 </g>
 <path fill="#b2ca79" d="M5 29C5 25 13 25 14 29Q10 32 5 29M15 29C16 25 23 25 24 29Q20 32 15 29"/>
 <path d="M23 28Q33 29 34 23" stroke="#739a47" stroke-width="3.7"/>`,
 // A raised paw reaching for a glint.
 `<path fill="#689cb8" d="M6 31Q6 19 18 19Q27 21 29 31Q17 33 6 31"/>
 <g class="reachPaw">
  <path fill="#79aec8" d="M21 28Q27 25 30 16C32 10 40 14 37 20Q34 29 26 31Z"/>
  <path d="M33 17L33.5 18M36 18L35.8 19" stroke="#386984" stroke-width="1.3"/>
 </g>
 <g transform="rotate(10 16 20)">
  <g class="reachHead">
   <path fill="#79abc5" d="M4 19Q4 12 6 6Q7 4 13 11L19 11Q25 4 26 7L28 18C30 30 2 30 4 19Z"/>
   <path d="M11 17Q13 14 15 17" stroke="#234f6b" stroke-width="1.9"/>
   <path d="M21 15V17" stroke="#234f6b" stroke-width="2.2"/>
   <path d="M16 19L17.5 20L19 18.7M17.5 20Q18 25 21 21M11 20L2 19M11 21L3 24M23 19L30 17M23 20L30 22" stroke="#234f6b" stroke-width="1.45"/>
  </g>
 </g>
 <path class="glint" d="M34 2Q35 7 39 7Q35 8 34 12Q33 8 29 7Q33 6 34 2" fill="#ecaa36"/>`
]

function catTitle(index,label){
 const tag=index===1?'span':'h3'
 return `<${tag} class="catTitle" onpointerenter="greetCat(this,${index})"><svg class="headingMark" aria-hidden="true" viewBox="0 0 40 36" fill="none" stroke-linejoin="round" stroke-linecap="round">${headingCats[index]}</svg><span class="headingName">${label}</span></${tag}>`
}

function greetCat(title,index){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches || title.getAnimations({subtree:true}).length)return
 function move(part,origin,duration,frames,delay=0){
  const node=title.querySelector('.'+part)
  node.style.transformOrigin=origin
  node.animate(frames.map(([offset,transform])=>({offset,transform,easing:'ease-in-out'})),{duration,delay})
 }
 if(index===0){
  move('peekHead','20px 26px',1120,[[0,'none'],[.12,'translateY(1px)'],[.37,'translateY(-3px) rotate(12deg)'],[.65,'translateY(-2.5px) rotate(10deg)'],[1,'none']])
  move('leftEar','10px 15px',390,[[0,'none'],[.36,'rotate(-26deg)'],[.66,'rotate(6deg)'],[1,'none']],120)
  move('rightEar','30px 15px',310,[[0,'none'],[.44,'rotate(18deg)'],[1,'none']],250)
  move('peekEyes','20px 19px',155,[[0,'none'],[.45,'scaleY(.12)'],[1,'none']],655)
 }else if(index===1){
  move('sleepBack','21px 29px',1550,[[0,'none'],[.4,'scale(1.04,1.16)'],[1,'none']])
  move('sleepHead','15px 27px',1340,[[0,'none'],[.42,'rotate(-4deg) translateY(-1px)'],[1,'none']],140)
  move('tail','33px 23px',1460,[[0,'none'],[.23,'rotate(-20deg)'],[.53,'rotate(19deg)'],[.8,'rotate(-7deg)'],[1,'none']],90)
 }else{
  move('reachHead','16px 24px',1150,[[0,'none'],[.31,'rotate(-16deg) translateY(-1px)'],[.65,'rotate(-13deg)'],[1,'none']])
  move('reachPaw','25px 28px',990,[[0,'none'],[.18,'rotate(12deg)'],[.4,'rotate(-9deg) scaleY(1.42)'],[.58,'rotate(4deg) scaleY(1.1)'],[.72,'rotate(-4deg) scaleY(1.23)'],[1,'none']],85)
  move('glint','34px 7px',720,[[0,'none'],[.28,'translate(2px,-2px) rotate(44deg) scale(1.32)'],[.65,'rotate(76deg) scale(.65)'],[1,'rotate(90deg)']],420)
 }
}
