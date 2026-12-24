import { useEffect, useRef } from 'react'

// The microphone supplies PCM samples. Browser speech synthesis exposes events, not PCM.
export default function VoiceMeter({ listening, speaking, beat, still }) {
  const bars=useRef(null)
  useEffect(()=>{
    const nodes=Array.from(bars.current.children)
    if (still || (!listening && !speaking)) return
    let context, stream, analyser, frame, disposed=false
    const samples=new Uint8Array(256)
    async function connect() {
      if(!navigator.mediaDevices?.getUserMedia || !window.AudioContext) return
      context=new AudioContext()
      stream=await navigator.mediaDevices.getUserMedia({audio:true})
      if(disposed) { stream.getTracks().forEach(track=>track.stop()); return }
      analyser=context.createAnalyser()
      analyser.fftSize=samples.length
      context.createMediaStreamSource(stream).connect(analyser)
      await context.resume()
    }
    if(listening) connect().catch(()=>stream?.getTracks().forEach(track=>track.stop()))
    function draw(t) {
      let level=0
      if(analyser) {
        analyser.getByteTimeDomainData(samples)
        for (const x of samples) level+=((x-128)/128)**2
        level=Math.min(1,Math.sqrt(level/samples.length)*8)
      } else if(speaking) {
        level=.22+.75*Math.exp(-Math.max(0,t-beat.current)/180)
      }
      nodes.forEach((node,i)=>{
        node.style.transform='scaleY('+(1+level*(1.5+Math.sin(i*1.9+t*.011)))+')'
      })
      frame=requestAnimationFrame(draw)
    }
    frame=requestAnimationFrame(draw)
    return ()=>{
      disposed=true
      cancelAnimationFrame(frame)
      stream?.getTracks().forEach(track=>track.stop())
      context?.close()
      nodes.forEach(node=>node.style.removeProperty('transform'))
    }
  },[listening,speaking,beat,still])
  return <span className="meter" ref={bars} aria-hidden="true">{[5,9,16,10,22,13,18,9,5].map((height,i)=><i key={i} style={{height}}/>)}</span>
}
