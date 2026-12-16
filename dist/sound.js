let context,master,drone=[]
export function volume(v){if(master)master.gain.setTargetAtTime(v,context.currentTime,.05)}
export function enable(on,v){
 if(on&&!context){
 context=new AudioContext();master=context.createGain();master.gain.value=0;master.connect(context.destination)
 for(let f of [110,164.81,220.3,329.63]){
 let o=context.createOscillator(),g=context.createGain(),l=context.createOscillator(),a=context.createGain()
 o.frequency.value=f;g.gain.value=.043;l.frequency.value=.06+Math.random()*.13;a.gain.value=.033
 l.connect(a).connect(g.gain);o.connect(g).connect(master);o.start();l.start();drone.push(o)}
 }
 if(on)context.resume();volume(on?v:0)
}
export function cue(type){
 if(!context)return
 const t=context.currentTime,g=context.createGain();g.connect(master)
 if(type==='shuffle'||type==='draw'){
 const buf=context.createBuffer(1,context.sampleRate*.25,context.sampleRate),data=buf.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*.34
 const src=context.createBufferSource();src.buffer=buf;let f=context.createBiquadFilter();f.frequency.value=type==='draw'?2200:1250;src.connect(f).connect(g);src.start()
 }else{
 const o=context.createOscillator();o.frequency.value=type==='cut'?293.66:type==='end'?659.25:880;o.connect(g);o.start();o.stop(t+1.8)}
 g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.25,t+.025);g.gain.exponentialRampToValueAtTime(.001,t+(type==='shuffle'?.18:1.5))
 if(type==='end')drone.forEach((o,i)=>o.frequency.setTargetAtTime([130.81,196,261.6,392][i],t,.6))
}
