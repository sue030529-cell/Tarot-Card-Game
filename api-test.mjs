import assert from 'node:assert/strict'
import handler from './api/tarot.js'
import {deck} from './dist/tarot.js'
import {createServer} from 'node:http'
import {once} from 'node:events'
const http=globalThis.fetch
const server=createServer(handler).listen(0,'127.0.0.1')
await once(server,'listening')
const url='http://127.0.0.1:'+server.address().port+'/api/tarot'
const cards=deck.slice(0,3).map(({name},i)=>({name,reversed:i===1,position:['过去','现在','未来'][i]}))
const question='如何探索我的职业方向？'
const post=(changes={},ip='test')=>http(url,{method:'POST',headers:{'content-type':'application/json','x-forwarded-for':ip},body:JSON.stringify({question,cards,...changes})})
const fields=['overallEnergy','past','present','future','finalAdvice']
process.env.VERCEL='1'
process.env.DEEPSEEK_MODEL='deepseek-v4-pro'
delete process.env.G11
delete process.env.DEEPSEEK_API_KEY
try{
 assert.equal((await post()).status,503)
 assert.equal((await http(url)).status,405)
 for(const changes of [{question:' '},{question:'字'.repeat(201)},{cards:cards.slice(1)},{cards:[cards[0],cards[0],cards[2]]},{cards:cards.toReversed()},{cards:cards.map(c=>({...c,reversed:1}))}])assert.equal((await post(changes)).status,400)
 assert.equal((await post({question:'字'.repeat(2000)})).status,413)
 process.env.DEEPSEEK_API_KEY='unit-test-only'
 process.env.G11='invalid-format'
 assert.equal((await post()).status,503)
 process.env.G11='sk-unit-test'
 let mode=200
 globalThis.fetch=async(endpoint,opts)=>{
  assert.equal(opts.headers.Authorization,'Bearer sk-unit-test')
  assert.equal(endpoint,'https://api.deepseek.com/chat/completions')
  const input=JSON.parse(JSON.parse(opts.body).messages[1].content)
  assert.equal(input.cards[1].meaning,deck[1].down)
  if(mode===401)return new Response('unit-test-only',{status:401})
  if(mode==='timeout')throw new DOMException('timeout','TimeoutError')
  const content=mode===200?JSON.stringify(Object.fromEntries(fields.map(k=>[k,input.question+'测试解读文本'+k]))):mode
  return Response.json({choices:[{finish_reason:'stop',message:{content}}]})
 }
 const a=await (await post()).json(),b=await (await post({question:'我如何安排学习？'})).json()
 assert.equal(a.provider,'DeepSeek')
 for(const k of fields){assert(a[k].includes(question));assert.notEqual(a[k],b[k])}
 for(const [m,code] of [[401,502],['timeout',504],['',502],['{}',502],['broken',502]]){
  mode=m;const r=await post({},String(m));assert.equal(r.status,code);const t=await r.text();assert(!t.includes('unit-test-only'));if(m===401)assert.equal(JSON.parse(t).error,'auth')
 }
 mode=200
 for(let i=0;i<6;i++)assert.equal((await post({},'limited')).status,i===5?429:200)
 console.log('Mock upstream / local HTTP checks passed')
}finally{globalThis.fetch=http;server.close()}
