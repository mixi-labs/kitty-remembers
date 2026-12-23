const {catArt,pat,copySideCat}=(()=>{
  /*monthly-art*/
  const cache=new Map(), reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const canvas=$('painting'),ctx=canvas.getContext('2d')
  canvas.width=W
  canvas.height=H
  let month=0,frame,draw
  function copySideCat(){
    const small=$('little')
    if(!slim||!small)return
    const brush=small.getContext('2d')
    brush.clearRect(0,0,small.width,small.height)
    brush.drawImage(canvas,0,0,small.width,small.height)
  }
  function paint(t=0){
    draw(ctx,t)
    copySideCat()
  }
  function reset(){
    cancelAnimationFrame(frame)
    if(draw)paint()
  }
  function catArt(next){
    if(next===month)return
    if(!cache.has(next))cache.set(next,scene(next))
    month=next
    draw=cache.get(month)
    const label=month+' 月 · '+names[month-1]
    canvas.setAttribute('aria-label',label)
    $('picture').setAttribute('aria-label','摸摸这个月的猫，'+label)
    reset()
  }
  function pat(){
    if(!draw)return
    cancelAnimationFrame(frame)
    let start
    function tick(now){
      if(start===undefined)start=now
      const t=(now-start)/1750
      if(t>=1){paint();return}
      if(!reduced.matches||!t)paint(reduced.matches?.44:t)
      frame=requestAnimationFrame(tick)
    }
    frame=requestAnimationFrame(tick)
  }
  reduced.addEventListener('change',reset)
  return {catArt,pat,copySideCat}
})()
