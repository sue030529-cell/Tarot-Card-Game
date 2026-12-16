import fs from 'node:fs'
let code=fs.readFileSync('dist/oracle.js','utf8')
code=code.replace('let worker,abort','let abort').replace(' worker?.terminate()','').replace('worker=abort=null','abort=null')
.replace(/本机运行 Qwen.*?<\/details>/,'点击生成后，问题、分类、补充背景与三张牌将发送至 OpenAI。摄像头画面不会上传。无需下载模型，API 可能产生费用。</p><button type="button" id="generate">生成云端解读</button></details>')
.replace(/  if\(!navigator.gpu.*\n/,'').replace('正在启动本机 AI…','正在生成云端解读…')
.replace(/  const result=await read[\s\S]*?  if\(!box.isConnected/,`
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
  if(!box.isConnected`).replaceAll('本机 AI 解读','云端 AI 解读').replace(' · Qwen2.5 1.5B',' · OpenAI')
fs.writeFileSync('cloud/oracle.js',code)
