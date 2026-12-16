export function tracker(video,send,notice){
 let stream,model,version=0,raf=0
 function stop(){
   version++;cancelAnimationFrame(raf);stream?.getTracks().forEach(t=>t.stop());stream=null
   model?.close();model=null;video.srcObject=null;document.body.classList.remove('live');send(null)
 }
 async function start(){
   stop();const id=version
   try{
    const source=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:960},height:{ideal:720}},audio:false})
    if(id!==version){source.getTracks().forEach(t=>t.stop());return}
    stream=source;video.srcObject=source;await video.play()
    if(id!==version)return
    document.body.classList.add('live');notice('正在本机加载手势模型…')
    source.getVideoTracks()[0].onended=()=>{if(id===version){stop();notice('摄像头已断开 · 可继续手动操作',true)}}
    const {FilesetResolver,HandLandmarker}=await import('./vendor/vision_bundle.mjs')
    const core=await FilesetResolver.forVisionTasks('./vendor/wasm')
    if(id!==version)return
    const m=await HandLandmarker.createFromOptions(core,{baseOptions:{modelAssetPath:'./vendor/hand_landmarker.task'},runningMode:'VIDEO',numHands:1,minHandDetectionConfidence:.55,minTrackingConfidence:.55})
    if(id!==version){m.close();return}
    model=m;notice('手势已开启 · 请将手掌放入画面')
    let last=0,frame=-1,prior=null,held=false,anchor=null,cool=0,lost=0
    function loop(now){
     if(id!==version)return
     raf=requestAnimationFrame(loop)
     if(now-last<48||video.readyState<2||video.currentTime===frame)return
     last=now;frame=video.currentTime
     let pts
     try{pts=m.detectForVideo(video,now).landmarks[0]}catch{stop();notice('识别中断 · 请使用手动操作',true);return}
     if(!pts){if(++lost===4){prior=anchor=null;held=false;send(null)}return}
     lost=0
     const W=video.videoWidth,H=video.videoHeight,scale=Math.max(innerWidth/W,innerHeight/H)
     const distance=(a,b)=>Math.hypot((pts[a].x-pts[b].x)*W,(pts[a].y-pts[b].y)*H)
     const span=Math.max(1,distance(5,17)),ratio=distance(4,8)/span
     const pinch=ratio<(held?.52:.32)
     const open=!pinch&&[8,12,16,20].every(j=>distance(0,j)>distance(0,j-2)*1.13)
     const x=innerWidth/2+(.5-pts[8].x)*W*scale,y=innerHeight/2+(pts[8].y-.5)*H*scale
     const pos=prior?{x:prior.x*.52+x*.48,y:prior.y*.52+y*.48}:{x,y}
     const palm=(.5-pts[9].x)*W*scale
     if(!anchor||now-anchor.time>320)anchor={time:now,palm}
     let swipe=0
     if(!pinch&&now>cool&&Math.abs(palm-anchor.palm)>innerWidth*.125){swipe=Math.sign(palm-anchor.palm);cool=now+400;anchor=null}
     send({...pos,open,pinch,down:pinch&&!held,up:!pinch&&held,swipe,now})
     held=pinch;prior=pos
    }
    raf=requestAnimationFrame(loop)
   }catch(e){if(id===version){stop();notice(e.name==='NotAllowedError'?'未授权摄像头 · 可用触屏、鼠标或键盘':'摄像头或模型不可用 · 已切换手动操作',true)}}
 }
 return {start,stop}
}
