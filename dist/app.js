import {$,dust,makeCards,burst,move,orbit} from './scene.js'
import {tracker} from './hands.js?v=6'
import {cue,enable,volume} from './sound.js'
import {fresh,mix,draw,read,deck,face} from './tarot.js'
let state='home',cards=[],session,epoch=0,since=0,hand=false,activeSound=false,hot=-1,started=0,pulse=-9999,dir=1,grab=null,locked=false,cool=0,hold=0,lastX=0,lastT=0
const pointer={x:innerWidth/2,y:innerHeight/2}
const states=['home','question','shuffle','cut','choose','draw','reading']
const labels=['过去','现在','未来']
const categories=['爱情与关系','事业与职业发展','个人成长','人生选择','综合运势']
const camera=tracker($('camera'),gesture,(message,failed)=>{if(failed)hand=false;status(message)})
function status(message){
 $('status').textContent=message
 $('cam').textContent=hand?'关闭镜头':'开启镜头'
}
function switchCam(){
 hand=!hand
 if(hand){status('请允许摄像头访问 · 也可手动操作');camera.start()}
 else {camera.stop();status('镜头已关闭 · 手动模式')}
}
$('cam').onclick=switchCam
$('sound').onclick=()=>{activeSound=!activeSound;enable(activeSound,$('volume').value/100);$('sound').textContent=activeSound?'♫  有声':'♫  静音'}
$('volume').oninput=()=>{if(!activeSound)$('sound').click();volume($('volume').value/100)}
function later(ms,fn){const id=epoch;setTimeout(()=>{if(id===epoch)fn()},ms)}
function next(s){
 if(s!=='home'&&states.indexOf(s)!==states.indexOf(state)+1)return
 state=s;document.body.dataset.step=s;epoch++;since=performance.now();locked=false;hot=-1;grab=null;hold=0;cool=since+400
 for(const id of ['home','stage','tools','panel','reading','cam'])$(id).hidden=id==='home'?s!=='home':id==='reading'?s!=='reading':s==='home'||s==='reading'||id==='tools'&&s==='question'
 $('tools').replaceChildren();$('panel').replaceChildren();$('slots').replaceChildren()
 $('panel').animate([{opacity:0},{opacity:1}],{duration:650})
 if(s==='home'||s==='reading'){
  hand=false;camera.stop();$('cursor').hidden=true;status(s==='home'?'轻触或点击即可开始 · 手势模式需授权摄像头':'')
  if(s==='home'){session=null;$('reading').replaceChildren();$('cards').replaceChildren();cards=[]}
  else finish()
  return
 }
 if(s==='question'){
  session=fresh();cards=makeCards();started=0;pulse=-9999
  $('panel').innerHTML='<small>Ⅰ　·　INTENTION</small><h2>此刻，你最想知道什么？</h2><p>静下心来，想一想那个一直萦绕在你心中的问题。</p><div class="chips"></div><form><textarea required maxlength="200" placeholder="写下你的问题…" aria-label="你的问题"></textarea><button class="primary">开始占卜</button></form>'
  const prompts=['我该如何表达自己的感受？','下一步怎样探索适合我的方向？','我想改变一个习惯，该从哪里开始？','面对两种选择，我最在意什么？','最近有什么值得我多留意？']
  categories.forEach((c,i)=>{
   const b=document.createElement('button');b.textContent=c
   b.onclick=()=>{document.querySelectorAll('.chips button').forEach(el=>el.classList.toggle('on',el===b));session.category=c;let q=document.querySelector('textarea');q.placeholder=prompts[i];q.required=false}
   document.querySelector('.chips').append(b)
  })
  document.querySelector('form').onsubmit=e=>{e.preventDefault();let q=document.querySelector('textarea');if(!q.value.trim()&&!session.category)return q.focus();session.question=q.value.trim()||q.placeholder;session.category||=categories[4];next('shuffle')}
  return
 }
 const info={
 shuffle:['Ⅱ　·　SHUFFLE','让心绪随牌流动','张开手掌开始，左右挥手洗牌，捏合可移动牌组'],
 cut:['Ⅲ　·　CUT','请凭借你的直觉，为牌组进行切牌。','在牌堆上捏合或按住，向左或向右拖动'],
 choose:['Ⅲ　·　CUT','选择一叠留下','指向左边或右边的牌堆，捏合确认'],
 draw:['Ⅳ　·　DRAW','相信你的直觉，选择属于你的三张牌。','用食指定位，捏合或点击抽牌 · 方向键选择，回车确认']
 }[s]
 $('panel').innerHTML='<small>'+info[0]+'</small><h2>'+info[1]+'</h2><p>'+info[2]+'</p>'
 const action=(text,fn,main=false)=>{let b=document.createElement('button');b.textContent=text;b.onclick=fn;if(main)b.className='primary';$('tools').append(b);return b}
 if(s==='shuffle'){
  action('向左洗',()=>shuffle(-1));action('开始洗牌',()=>shuffle(1),true);action('向右洗',()=>shuffle(1))
 }
 if(s==='cut'){action('向左切牌',()=>split(-1));action('向右切牌',()=>split(1))}
 if(s==='choose'){action('保留左侧',()=>choose(0));action('保留右侧',()=>choose(1))}
 if(s==='draw'){
  for(let l of labels){let span=document.createElement('span');span.textContent=l;$('slots').append(span)}
  action('随机抽一张',()=>pick(available()[Math.floor(Math.random()*available().length)]))
 }
}
$('reset').onclick=()=>next('home')
$('begin').onclick=()=>{next('question');switchCam()}
$('manual').onclick=()=>{next('question');status('手动模式 · 可随时开启摄像头')}
addEventListener('pagehide',()=>{if(hand)switchCam();if(activeSound)$('sound').click()})
function shuffle(d){
 if(state!=='shuffle'||locked)return
 const now=performance.now();if(now-pulse<300)return
 dir=d;pulse=now;mix(session.order);session.shuffles++;cue('shuffle');burst(pointer.x,pointer.y)
 if(!started){
 started=now
 document.querySelector('#tools .primary').textContent='洗牌中…'
 later(1900,()=>{
  let b=document.querySelector('#tools .primary');b.textContent='完成洗牌';b.onclick=()=>next('cut')
  document.querySelector('#panel p').textContent='继续挥手洗牌，或张开手掌保持一秒进入切牌'
  hold=0
 })
 }
}
function split(d){
 if(state!=='cut')return
 const at=27+Math.floor(Math.random()*25)
 session.piles=[session.order.slice(0,at),session.order.slice(at)]
 if(d<0)session.piles.reverse()
 session.cut={direction:d,at};cue('cut');burst(innerWidth/2,innerHeight/2);next('choose')
}
function choose(which){
 if(state!=='choose'||locked)return
 locked=true;session.cut.choice=which;session.remaining=session.piles[which].slice()
 for(let c of cards)if(c.i%2!==which){burst(c.x,c.y,10);c.el.style.opacity=0}
 cue('cut')
 later(700,()=>{cards=cards.filter(c=>c.i%2===which);next('draw')})
}
const available=()=>cards.filter(c=>!c.result)
function pick(c){
 if(state!=='draw'||locked||!c||c.result||session.results.length>=3)return
 locked=true;hot=-1;c.slot=session.results.length;c.result=draw(session,available().indexOf(c));c.at=performance.now()
 cue('draw');burst(c.x,c.y)
 const img=new Image;img.alt=c.result.name;img.src=face(c.result.id);if(c.result.reversed)img.className='rev'
 c.el.lastChild.append(img)
 later(430,()=>cue('flip'))
 later(1000,()=>{
 $('slots').children[c.slot].textContent=labels[c.slot]+' · '+(c.result.reversed?'逆位':'正位')
 if(session.results.length===3){later(720,()=>next('reading'))}else locked=false
 })
}
function position(x,y){
 pointer.x=x;pointer.y=y
 const w=innerWidth,h=innerHeight
 if(state==='cut'&&grab&&Math.abs(x-grab.x)>Math.min(w*.17,118)){split(Math.sign(x-grab.x));return}
 if(state==='choose'){hot=Math.abs(y-h*.52)<h*.25?(x<w/2?0:1):-1;return}
 hot=-1;let min=Infinity
 for(let c of available()){
 let dist=Math.hypot(c.x-x,(c.y-y)*.65)
 if(dist<min&&Math.abs(c.x-x)<c.size*.62&&Math.abs(c.y-y)<c.size*.96){hot=c.i;min=dist}
 }
}
function press(){
 if(locked)return
 if(state==='shuffle'||state==='cut'&&hot>=0)grab={...pointer}
 else if(state==='choose'&&hot>=0)choose(hot)
 else if(state==='draw')pick(cards.find(c=>c.i===hot))
}
$('stage').onpointerdown=e=>{position(e.clientX,e.clientY);$('stage').setPointerCapture(e.pointerId);press()}
$('stage').onpointermove=e=>{position(e.clientX,e.clientY);if(grab&&state==='shuffle'&&Math.abs(pointer.x-grab.x)>50){shuffle(Math.sign(pointer.x-grab.x));grab={...pointer}}}
$('stage').onpointerup=()=>{if(grab&&state==='shuffle'&&!started)shuffle(1);grab=null}
$('stage').onpointercancel=()=>grab=null
function gesture(g){
 if(!g){hot=-1;$('cursor').hidden=true;grab=null;hold=0;if(hand)status('请将手掌放入画面');return}
 if(!hand)return
 const cursor=$('cursor');cursor.hidden=false;cursor.style.left=g.x+'px';cursor.style.top=g.y+'px';cursor.classList.toggle('pinch',g.pinch)
 const target=hot
 position(g.x,g.y)
 status('✧  '+(g.pinch?'捏合':g.swipe?(g.swipe<0?'向左挥动':'向右挥动'):g.open?'手掌张开':'食指定位')+' · 本地识别')
 if(g.up)grab=null
 if(g.now<cool||locked)return
 if(g.down){
  if(target>=0&&['draw','choose','cut'].includes(state))hot=target
  press();cool=g.now+420;burst(g.x,g.y,12)
 }
 if(state==='shuffle'){
  if(g.swipe){shuffle(g.swipe);hold=0}
  else if(g.open&&!started)shuffle(1)
  else if(g.open&&started&&g.now-started>=1900&&g.now-pulse>320){hold||=g.now;status("张掌确认 · "+Math.min(100,Math.floor((g.now-hold)/10))+"%");if(g.now-hold>=1000)next('cut')}
  else hold=0
 }
}
addEventListener('keydown',e=>{
 if(e.key==='Escape'){next('home');return}
 if(['TEXTAREA','INPUT'].includes(e.target.tagName)||locked)return
 const d=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0
 if(!d&&!['Enter',' '].includes(e.key))return
 if(!['shuffle','cut','choose','draw'].includes(state))return
 if(!d&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return
 e.preventDefault()
 if(state==='shuffle'){if(!d&&started&&performance.now()-started>=1900)next('cut');else shuffle(d||1)}
 else if(state==='cut')split(d||1)
 else if(state==='choose'){if(d)hot=d<0?0:1;else choose(hot===1?1:0)}
 else {let arr=available(),i=arr.findIndex(c=>c.i===hot)
 if(d)hot=arr[i<0?(d>0?0:arr.length-1):(i+d+arr.length)%arr.length].i
 else pick(arr[Math.max(0,i)])}
})
function frame(t){
 requestAnimationFrame(frame);dust(t)
 if(!cards.length||state==='reading')return
 let w=innerWidth,h=innerHeight,x=w/2,y=h*.52,size=Math.min(w*.26,h*.22,155),time=t-since
 if(state==='question'){orbit(cards,t,pointer.x,pointer.y);for(let c of cards)c.el.classList.toggle('hot',c.i===hot);return}
 if(state==='draw'){
 const s=Math.min(w*.215,h*.127,108),row=h*.36,arr=available(),cols=w<h?6:12
 Array.from($('slots').children).forEach((el,i)=>{el.style.left=x+(i-1)*Math.min(w*.30,220)+'px';el.style.top=row+s*.88+15+'px'})
 for(let c of cards){
 if(c.result){let dt=t-c.at;move(c,x+(c.slot-1)*Math.min(w*.30,220),row,s,0,dt<410?70:0,dt>370?180:0);continue}
 let i=arr.indexOf(c),n=Math.min(cols,arr.length-Math.floor(i/cols)*cols),dx=(i%cols)-(n-1)/2
 let step=Math.min(w*.90/cols,h*(cols===6?.09:.19),108),cw=Math.min(step*.9,h*(cols===6?.084:.156))
 move(c,x+dx*step,h*(cols===6?.60+.16*Math.floor(i/cols):.678)+dx*dx*.0007*h-(hot===c.i?9:0),cw,dx*1.2,hot===c.i?24:0,0,hot===c.i)
 }
 return
 }
 if(state==='shuffle'&&started&&t-pulse>520&&t-started<1850){pulse=t;mix(session.order);cue('shuffle')}
 for(let c of cards){
 const side=c.i%2?1:-1,k=c.i-12
 let px=x+k*.32,py=y-k*.21+Math.sin(t*.002)*4,a=k*.12,z=c.i*.3,glow=false
 if(state==='shuffle'){
 if(grab){px+=.65*(pointer.x-x);py+=.55*(pointer.y-y)}
 const phase=Math.min(1,(t-pulse)/520),spread=Math.sin(Math.PI*phase)
 if(phase<1){px+=spread*dir*(side*.22+.075)*w;py+=spread*(Math.sin(c.i*17)*size*.43);a+=dir*spread*(side*29+k*2);z+=spread*side*70*Math.cos(phase*Math.PI);if(c.i%6===0)burst(c.x,c.y,1)}
 }else if(state==='cut'){if(grab)px+=(pointer.x-grab.x)*(side>0?1:-.36);glow=hot>=0}
 else if(state==='choose'){px+=side*Math.min(w*.237,225);glow=hot===c.i%2;if(locked&&c.i%2===session.cut.choice)px=x}
 move(c,px,py,size,a,z,0,glow&&c.i>=22)
 }
}
requestAnimationFrame(frame)
async function finish(){
 cue('end');const token=epoch,el=$('reading')
 el.innerHTML='<small>Ⅴ　·　THE READING</small><h2>星光下的回应</h2><p></p><div class="spread"></div><article>正在整理牌意…</article><button class="primary">重新开始</button>'
 el.scrollTop=0;el.querySelector('p').textContent=session.question;el.querySelector('button').onclick=()=>next('home')
 session.results.forEach((v,i)=>{
 let fig=document.createElement('figure');fig.innerHTML='<small>'+labels[i]+'</small><img src="'+face(v.id)+'" class="'+(v.reversed?'rev':'')+'" alt="'+v.name+'"><figcaption>'+v.name+' · '+(v.reversed?'逆位':'正位')+'</figcaption>'
 el.querySelector('.spread').append(fig)})
 let result=await read(session)
 if(epoch!==token)return
 const readingSession=session
 display(result)
 const box=document.createElement('section')
 box.id='deep'
 box.innerHTML='<details open><summary>✧　AI 深度解读</summary><p>点击生成会将问题和三张牌发送给 Groq，请避免填写个人隐私。摄像头画面不会上传。</p><button id="generate">生成 AI 解读</button><div role="status"></div></details>'
 el.querySelector('article').before(box)
 const btn=box.querySelector('button'),msg=box.querySelector('[role=status]')
 let ai
 btn.onclick=async()=>{
  if(!ai){
   btn.disabled=true
   box.setAttribute('aria-busy','true')
   msg.textContent='正在结合你的问题解读三张牌…'
   try{
    const response=await fetch('https://tarot-card-game-steel.vercel.app/api/tarot',{
     method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(35000),
     body:JSON.stringify({question:readingSession.question,cards:readingSession.results.map(c=>c.name+(c.reversed?'逆位':'正位'))})})
    if(response.status===429){msg.textContent='请求较多，请稍后再试。';return}
    if(!response.ok)throw Error()
    const {parts}=await response.json()
    if(epoch!==token)return
    ai={source:'AI 深度解读 · Groq',parts}
   }catch{msg.textContent='暂时无法生成，已保留基础解读。请稍后重试。';return}
   finally{btn.disabled=false;box.removeAttribute('aria-busy')}
  }
  const showAI=readingSession.reading!==ai
  display(showAI?ai:result)
  msg.textContent=''
  btn.textContent=showAI?'查看基础解读':'查看 AI 解读'
 }

 function display(result){
 readingSession.reading=result
 const article=el.querySelector('article')
 const source=document.createElement('small')
 source.className='reading-source'
 source.textContent=result.source
 article.replaceChildren(source)
 for(let [i,title] of ['整体能量',...labels,'最终建议'].entries()){
 let h=document.createElement('h3'),p=document.createElement('p');h.textContent=title;p.textContent=result.parts[i];const section=document.createElement('section')
 section.style.setProperty('--order',i)
 section.append(h,p)
 article.append(section)}
 let note=document.createElement('small');note.textContent='仅供娱乐与自我探索，未来并未写定。';article.append(note)
}
}
