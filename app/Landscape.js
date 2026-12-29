import {useEffect,useRef} from 'react'
import {paintScene} from './terrain'

// Keep a single landscape through client navigation, resizing and locale changes.
let seed
export default function Landscape(){
  const canvas=useRef(null)
  useEffect(()=>{
    seed ??= crypto.getRandomValues(new Uint32Array(1))[0]
    const el=canvas.current
    const motion=matchMedia('(prefers-reduced-motion: reduce)')
    let render,frame,previous,elapsed=0
    function tick(now){
      if(previous!==undefined) elapsed+=Math.max(0,now-previous)/1000
      previous=now
      render(elapsed)
      frame=requestAnimationFrame(tick)
    }
    function play(){
      cancelAnimationFrame(frame)
      previous=undefined
      if(document.hidden || !render)return
      if(motion.matches)render(80)
      else tick(performance.now())
    }
    const observer=new ResizeObserver(()=>{
      render=paintScene(el,seed)
      play()
    })
    observer.observe(el)
    motion.addEventListener('change',play)
    document.addEventListener('visibilitychange',play)
    return ()=>{
      observer.disconnect()
      cancelAnimationFrame(frame)
      motion.removeEventListener('change',play)
      document.removeEventListener('visibilitychange',play)
    }
  },[])
  return <div aria-hidden="true" className="scene">
    <canvas ref={canvas}/>
  </div>
}
