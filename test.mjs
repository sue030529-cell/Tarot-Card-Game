import {deck,draw,fresh,mix,read,face} from './dist/tarot.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
assert.equal(new Set(deck.map(x=>x.name)).size,78)
for(let c of deck){assert(c.up&&c.down&&c.english&&c.love&&c.career&&c.growth);assert(fs.existsSync('dist/'+face(c.id)))}
let seen=new Set
for(let i=0;i<1000;i++){
 let s=fresh();s.question='如何选择？';s.remaining=mix(s.order).slice(0,32)
 for(let j=0;j<3;j++){let c=draw(s,j);seen.add(c.id)}
 assert.equal(new Set(s.results.map(x=>x.id)).size,3);assert.throws(()=>draw(s,0))
 let result=await read(s);assert.equal(result.parts.length,5);assert(result.parts[0].includes(s.question))
}
assert.equal(seen.size,78);console.log('1000 sessions passed')
