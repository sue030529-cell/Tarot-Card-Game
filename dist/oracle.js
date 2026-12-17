import {read} from './tarot.js'
let worker,abort
export function release(){
 abort?.()
 worker?.terminate()
 worker=abort=null
}
export function enhance(el,s,display){
 const box=document.createElement('section')
 box.id='deep'
 box.innerHTML='<details><summary>✧　AI 深度解读</summary><p>可补充一点背景，例如你试过什么、最在意什么。无需填写姓名或联系方式。</p><textarea maxlength="320" placeholder="补充背景（选填）" aria-label="补充背景"></textarea><p>本机运行 Qwen2.5 1.5B。首次需从 Hugging Face 和模型资源站下载约 1 GB 文件，建议使用 Wi-Fi 和支持 WebGPU 的电脑。问题与牌面不上传。模型可由浏览器缓存。</p><button type="button" id="generate">加载模型并解读</button></details><div role="status"></div><button hidden id="original">查看基础解读</button>'
 el.querySelector('.spread').after(box)
 const btn=box.querySelector('#generate'),status=box.querySelector('[role=status]'),original=box.querySelector('#original'),context=box.querySelector('textarea')
 const basic=s.reading
 let busy=false,ai
 original.onclick=()=>{let showBasic=s.reading!==basic;display(showBasic?basic:ai);original.textContent=showBasic?'查看 AI 解读':'查看基础解读';status.textContent=showBasic?'当前显示基础解读':'当前显示本机 AI 解读'}
 btn.onclick=async()=>{
  if(busy){release();return}
  if(!navigator.gpu){status.textContent='当前浏览器没有 WebGPU，基础解读仍可查看。请使用支持 WebGPU 的电脑浏览器。';return}
  box.setAttribute('aria-busy','true');busy=true;context.disabled=true;original.hidden=true;btn.textContent='取消生成';status.textContent='正在启动本机 AI…'
  let reason=''
  const result=await read(s,data=>new Promise((resolve,reject)=>{
   let timer
   const fail=message=>{reason=message;clearTimeout(timer);worker?.terminate();worker=null;reject(Error(message))}
   abort=()=>fail('已取消。')
   const watchdog=()=>{clearTimeout(timer);timer=setTimeout(()=>fail('等待模型超时。'),240000)}
   watchdog()
   try{
    worker??=new Worker(new URL('./oracle-worker.js',import.meta.url),{type:'module'})
    worker.onerror=()=>fail('浏览器未能启动推理模块。')
    worker.onmessage=({data:msg})=>{
     watchdog()
     if(msg.failure)return fail(msg.failure)
     if(msg.status){status.textContent=msg.status;return}
     clearTimeout(timer)
     resolve(msg.parts.map((p,i)=>i>0&&i<4?data.cards[i-1].name+'（'+(data.cards[i-1].reversed?'逆位':'正位')+'）· '+data.cards[i-1].meaning+'。'+p:p))
    }
    worker.postMessage({...data,background:context.value.trim()})
   }catch{fail('无法加载模型。')}
  }))
  if(!box.isConnected)return
  box.setAttribute('aria-busy','false');abort=null;busy=false;context.disabled=false;btn.textContent=reason?'重试':'重新生成'
  if(reason||result.source!=='AI 解读'){status.textContent=reason+'已保留原解读。';original.hidden=!ai;return}
  result.source='本机 AI 解读 · Qwen2.5 1.5B'
  ai=result;display(result);original.hidden=false;original.textContent='查看基础解读'
  box.querySelector('details').open=false;status.textContent='已生成本机 AI 解读 · 仅供反思，不代表预测'
  box.scrollIntoView({block:'center',behavior:'smooth'})
 }
}
