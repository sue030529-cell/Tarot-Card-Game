import api from './worker.mjs'
import {deck} from '../dist/tarot.js'
import assert from 'node:assert/strict'
const input={question:'怎样安排学习？',cards:deck.slice(0,3).map(c=>({name:c.name,reversed:false}))}
function run(data,key='test',id='user'){return api.fetch(new Request('https://example.org/api/reading',{method:'POST',headers:{'oai-authenticated-user-id':id,Origin:'https://example.org','Content-Type':'application/json'},body:JSON.stringify(data)}),{OPENAI_API_KEY:key})}
assert.equal((await run(input,'')).status,503)
assert.equal((await run(input,'test','')).status,401)
assert.equal((await run({...input,cards:Array(3).fill(input.cards[0])})).status,400)
globalThis.fetch=async()=>Response.json({status:'completed',output:[{content:[{type:'output_text',text:JSON.stringify(Object.fromEntries(['overview','past','present','future','advice'].map(k=>[k,'测试用的完整段落内容'+k])))}]}]})
assert.equal((await (await run(input)).json()).parts.length,5)
globalThis.fetch=async()=>new Response(null,{status:429})
assert.equal((await run(input)).status,429)
console.log('5 API contract checks passed (mock)')
