import assert from 'node:assert/strict'
import handler from './api/tarot.js'
let network=false
globalThis.fetch=()=>{network=true;throw Error('Unexpected request')}
for(const method of ['GET','OPTIONS','POST']){
 let status,body
 handler({method},{writeHead(s){status=s},end(b){body=JSON.parse(b)}})
 assert.equal(status,410)
 assert.equal(body.error,'offline_only')
}
assert.equal(network,false)
console.log('Retired endpoint verified')
