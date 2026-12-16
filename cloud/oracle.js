import {read} from './tarot.js'
let abort
export function release(){
 abort?.()

 abort=null
}
export function enhance(el,s,display){
 const box=document.createElement('section')
 box.id='deep'
 box.innerHTML='<details open><summary>✧　AI 深度解读</summary><p>可补充一点背景，例如你试过什么、最在意什么。无需填写姓名或联系方式。</p><textarea maxlength="320" placeholder="补充背景（选填）" aria-label="补充背景"></textarea><p>点击生成后，问题、分类、补充背景与三张牌将发送至 OpenAI。摄像头画面不会上传。无需下载模型，API 可能产生费用。</p><button type="button" id="generate">生成云端解读</button></details><div role="status"></div><button hidden id="original">查看基础解读</button>'
 el.querySelector(".spread").before(box)
 const btn=box.querySelector('#generate'),status=box.querySelector('[role=status]'),original=box.querySelector('#original'),context=box.querySelector('textarea')
 const basic=s.reading
 let busy=false,ai
 original.onclick=()=>{let showBasic=s.reading!==basic;display(showBasic?basic:ai);original.textContent=showBasic?'查看 AI 解读':'查看基础解读';status.textContent=showBasic?'当前显示基础解读':'当前显示云端 AI 解读'}
 btn.onclick=async()=>{
  if(busy){release();return}
  busy=true;context.disabled=true;original.hidden=true;btn.textContent='取消生成';status.textContent='正在生成云端解读…'
  let reason=''

  const controller=new AbortController()
  abort=()=>controller.abort()
  const timer=setTimeout(()=>controller.abort(),50000)
  const result=await read(s,async data=>{
   try{
    const r=await fetch('/api/reading',{method:'POST',headers:{'Content-Type':'application/json'},signal:controller.signal,body:JSON.stringify({...data,background:context.value.trim()})})
    if(!r.ok){reason=({503:'云端 API 尚未配置。',401:'请先登录。',429:'额度不足或请求频繁，请稍后再试。'})[r.status]||'云端暂不可用。';throw Error()}
    return (await r.json()).parts.map((p,i)=>i>0&&i<4?data.cards[i-1].name+'（'+(data.cards[i-1].reversed?'逆位':'正位')+'）· '+data.cards[i-1].meaning+'。'+p:p)
   }catch(e){reason||=controller.signal.aborted?'已取消或超时。':'连接失败。';throw e}
   finally{clearTimeout(timer)}
  })
  if(!box.isConnected)return
  abort=null;busy=false;context.disabled=false;btn.textContent='重新生成'
  if(reason||result.source!=='AI 解读'){status.textContent=reason+'已保留原解读。';original.hidden=!ai;return}
  result.source='云端 AI 解读 · OpenAI'
  ai=result;display(result);original.hidden=false;original.textContent='查看基础解读'
  box.querySelector('details').open=false;status.textContent='已生成云端 AI 解读 · 仅供反思，不代表预测'
  box.scrollIntoView({block:'center',behavior:'smooth'})
 }
}
