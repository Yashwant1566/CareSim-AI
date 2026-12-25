import * as T from 'three'
import { createMargaret } from './margaret.js'

export function mountStage(canvas, current) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.autoUpdate=false
  renderer.shadowMap.type=T.PCFShadowMap
  const scene=new T.Scene()
  const camera=new T.OrthographicCamera(-3,3,2,-2,.1,30)
  camera.position.set(0,0,9)
  const sun=new T.DirectionalLight(0xfff1de,1.93)
  sun.position.set(4,5,4)
  sun.castShadow=true
  sun.shadow.mapSize.set(1024,1024)
  Object.assign(sun.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:.3,far:12})
  sun.shadow.normalBias=.015
  sun.shadow.bias=-.0005
  sun.shadow.radius=4
  const rim=new T.DirectionalLight(0xfff1d8,2.45)
  rim.position.set(2,2,-2)
  scene.add(new T.HemisphereLight(0xfff9ef,0xffddc6,1.75),sun,rim)
  const pose=createMargaret(scene)
  const pointer={x:0,y:0}
  let frame,last=0,time=0,visible=true,lastShadow=-Infinity
  function draw(now) {
    cancelAnimationFrame(frame)
    if (!visible || document.hidden) return
    const {phase,mood,still,beat}=current.current
    const dt=Math.min((now-last)/1000,.08)
    if(!still && phase!=='paused') time+=dt
    last=now
    const pulse = beat?.current ? Math.exp(-Math.max(0,now-beat.current)/140) : 0
    pose({phase:still?'idle':phase,mood,time,dt:still?5:dt,pointer:still?{x:0,y:0}:pointer,beat:pulse,still})
    // Shadow movement is subtle. Keep the facial animation at display speed.
    if (still || now-lastShadow >= 65) {
      renderer.shadowMap.needsUpdate=true
      lastShadow=now
    }
    renderer.render(scene,camera)
    if(!still && phase!=='paused') frame=requestAnimationFrame(draw)
  }
  function refresh(){draw(performance.now())}
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h) return
    const span=Math.max(4.68,3.2*h/w)
    camera.left=-span*w/h/2
    camera.right=-camera.left
    camera.top=1.922
    camera.bottom=camera.top-span
    camera.updateProjectionMatrix()
    const pixelRatio=Math.min(window.devicePixelRatio,1.65,Math.sqrt(1400000/(w*h)))
    renderer.setDrawingBufferSize(w,h,pixelRatio)
    refresh()
  }
  function move(event) {
    if(current.current.still || event.pointerType==='touch') return
    const rect=canvas.getBoundingClientRect()
    pointer.x=T.MathUtils.clamp((event.clientX-rect.left)/rect.width*2-1,-1,1)
    pointer.y=T.MathUtils.clamp((event.clientY-rect.top)/rect.height*2-1,-1,1)
  }
  const bounds=new ResizeObserver(resize)
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting; refresh()})
  observer.observe(canvas)
  bounds.observe(canvas)
  window.addEventListener('pointermove',move)
  document.addEventListener('visibilitychange',refresh)
  resize()
  return { refresh, dispose(){
    cancelAnimationFrame(frame)
    bounds.disconnect()
    observer.disconnect()
    window.removeEventListener('pointermove',move)
    document.removeEventListener('visibilitychange',refresh)
    scene.traverse(object=>{
      object.geometry?.dispose()
      object.material?.bumpMap?.dispose()
      object.material?.map?.dispose()
      object.material?.dispose()
    })
    sun.shadow.dispose()
    renderer.dispose()
  }}
}
