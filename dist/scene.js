export const $=id=>document.getElementById(id)
const bg=$('sky').getContext('2d'),fx=$('dust').getContext('2d'),rand=Math.random
let w,h,stars,embers=[]
function sky(){
 w=innerWidth;h=innerHeight
 for(let c of [bg,fx]){let d=Math.min(2,devicePixelRatio);c.canvas.width=w*d;c.canvas.height=h*d;c.scale(d,d)}
 let g=bg.createLinearGradient(0,0,0,h)
 ;['#030611','#0c1028','#202044','#53405c','#100f21'].forEach((c,i)=>g.addColorStop([0,.32,.6,.84,1][i],c))
 bg.fillStyle=g;bg.fillRect(0,0,w,h)
 function glow(x,y,r,color){
 let a=bg.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,color);a.addColorStop(1,'transparent');bg.fillStyle=a;bg.fillRect(x-r,y-r,r*2,r*2)}
 glow(w*.5,h*.28,h*.45,'#8976b24a')
 for(let i=0;i<3600;i++){
 let x=rand()*w,y=h*(.8-.72*x/w+.09*Math.sin(9*x/w)+(rand()+rand()+rand()-1.5)*.23)
 if(i<350)glow(x,y,rand()*w*.085,i%2?'#8972cf0a':'#afbbff08')
 bg.fillStyle='rgba(244,226,211,'+rand()*.5+')';bg.fillRect(x,y,rand()*1.2,1)
 }
 for(let i=0;i<1250;i++){let x=rand()*w,y=rand()*h,r=rand()**5*1.3+.25;bg.fillStyle='rgba(250,236,214,'+rand()*.83+')';bg.beginPath();bg.arc(x,y,r,0,7);bg.fill();if(r>1.5)glow(x,y,7,'#ffe8b444')}
 for(let j=0;j<6;j++){
 let a=0;bg.beginPath();bg.moveTo(0,h)
 for(let i=0;i<=w;i++){
 a=a*.965+rand()*2.5-1.25
 let v=i/w,y=h*(.84+j*.035-Math.abs(v-.5)*(.42-j*.019)+.028*Math.sin(18*v+j*2)+.012*Math.sin(51*v+j)+.006*Math.sin(128*v))+a
 bg.lineTo(i,y)}
 bg.lineTo(w,h);bg.fillStyle=['#2d2846','#24213e','#1b1a34','#12142c','#0c0d21','#060919'][j];bg.fill()
 }
 stars=Array.from({length:100},()=>[rand()*w,rand()*h,rand()*6,rand()*1.6+.4])
}
addEventListener('resize',sky);sky()
export function burst(x,y,n=40){
 for(let i=0;i<n;i++)embers.push({x,y,vx:(rand()-.5)*6,vy:(rand()-.6)*6,life:1})
}
export function dust(t){
 fx.clearRect(0,0,w,h);fx.fillStyle='#ffda94'
 for(let [x,y,a,k] of stars){fx.globalAlpha=.46+.44*Math.sin(a+t*.001);let u=x+Math.sin(t*.00035+a)*15,v=(y+h-t*.009*k%h)%h;fx.fillRect(u,v,k,k);if(k>1.86){fx.fillRect(u-4,v,10,1);fx.fillRect(u,v-4,1,10)}}
 for(let p of embers){fx.globalAlpha=Math.max(0,p.life);fx.fillRect(p.x,p.y,2,2);p.x+=p.vx;p.y+=p.vy;p.life-=.018}
 embers=embers.filter(p=>p.life>0);fx.globalAlpha=1
}
export function makeCards(){
 $('cards').replaceChildren()
 return Array.from({length:24},(_,i)=>{
 let el=document.createElement('div');el.className='card';el.innerHTML='<div class="back"></div><div class="face"></div>';$('cards').append(el)
 return {el,i,x:w/2,y:h+100,z:-300,a:0,flip:0,size:55}
 })
}
export function move(c,x,y,size,a=0,z=0,flip=0,hot=false){
 for(let [k,v] of Object.entries({x,y,size,a,z,flip}))c[k]+=(v-c[k])*(k==='flip'?.09:.16)
 let e=c.el;e.classList.toggle('hot',hot);e.style.transform='translate3d('+c.x+'px,'+c.y+'px,'+c.z+'px) translate(-50%,-50%) rotateZ('+c.a+'deg) rotateY('+c.flip+'deg) scale('+c.size/98+')'
}
export function orbit(cards,t,x=w/2,y=h/2){
 for(let c of cards){let a=c.i*Math.PI/12+t*.000075
 move(c,w/2+Math.sin(a)*w*.405+(x-w/2)*.04,h*.5+Math.cos(a)*h*.32+(y-h/2)*.05,Math.min(w*.12,h*.135,110),Math.sin(a)*19,Math.cos(a)*110,Math.sin(a)*23)}
}
