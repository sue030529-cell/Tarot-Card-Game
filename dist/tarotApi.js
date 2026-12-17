const fields=['overallEnergy','past','present','future','finalAdvice']
const messages={
 auth:'服务端密钥验证失败，请联系站点管理员。',
 config:'云端解读还未配置。',balance:'云端服务额度不足。',
 rate:'请求较多，请一分钟后再试。',timeout:'等待解读超时，请稍后重试。',
 input:'问题或牌阵格式无效。',size:'问题太长。',invalid:'这次解读不完整，请重试。'
}
const endpoint=['sue030529-cell.github.io','mystic-tarot-garden.ovoiddingo128.chatgpt.site'].includes(location.hostname)?'https://tarot-card-game-steel.vercel.app/api/tarot':'/api/tarot'
let active
export function release(){active?.abort();active=null}
async function requestReading(s,signal){
 const cards=s.results.map(({name,reversed},i)=>({name,reversed,position:['过去','现在','未来'][i]}))
 const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({question:s.question,cards}),signal,redirect:'error'})
 const data=await response.json()
 if(!response.ok)throw new Error(messages[data.error]||'云端暂时无法连接。')
 const parts=fields.map(k=>data[k])
 if(data.provider!=='DeepSeek'||!['deepseek-v4-pro','deepseek-flash'].includes(data.model)||
    parts.some(p=>typeof p!=='string'||!p.trim()))throw Error(messages.invalid)
 return {source:'DeepSeek · '+data.model,parts,requestId:data.requestId}
}
export function enhance(el,s,display){
 const basic=s.reading
 const box=document.createElement('section')
 box.id='deep'
 box.innerHTML='<div role="status"></div><button id="generate"></button> <button id="original" hidden>查看本地解读</button>'
 el.querySelector('.spread').after(box)
 const status=box.querySelector('[role=status]'),btn=box.querySelector('#generate'),toggle=box.querySelector('#original')
 let ai
 toggle.onclick=()=>{
  const local=s.reading===ai
  display(local?basic:ai)
  toggle.textContent=local?'查看 AI 解读':'查看本地解读'
  status.textContent=local?'当前为本地解读。':'当前为 DeepSeek 解读。'
 }
 btn.onclick=async()=>{
  if(active){release();return}
  const controller=active=new AbortController()
  const timer=setTimeout(()=>controller.abort('timeout'),48000)
  toggle.hidden=true
  box.setAttribute('aria-busy','true')
  btn.textContent='取消生成'
  status.textContent='DeepSeek 正在串联三张牌的线索…'
  try{
   const result=await requestReading(s,controller.signal)
   if(!box.isConnected||controller.signal.aborted)return
   ai=result;display(ai)
   btn.textContent='重新生成解读'
   toggle.hidden=false;toggle.textContent='查看本地解读'
   status.textContent='解读已生成 · 仅供自我探索'
  }catch(e){
   if(!box.isConnected)return
   display(basic)
   const msg=controller.signal.aborted?(controller.signal.reason==='timeout'?messages.timeout:'已取消。'):
    (Object.values(messages).includes(e.message)?e.message:'云端服务暂不可用。')
   status.textContent=msg+'已显示本地解读。'
   btn.textContent='重新尝试'
  }finally{
   clearTimeout(timer)
   if(active===controller)active=null
   box.setAttribute('aria-busy','false')
  }
 }
 if(s.cloud)btn.click()
 else{
  btn.textContent='发送问题和三张牌给 DeepSeek 解读'
  status.textContent='当前仅在本机解读。点击后将发送问题和牌阵，不含视频。'
 }
}
