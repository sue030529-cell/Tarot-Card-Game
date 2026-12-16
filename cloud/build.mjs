import fs from 'node:fs'
const root='cloud/output/dist'
fs.mkdirSync(root+'/server',{recursive:true})
fs.mkdirSync(root+'/.openai',{recursive:true})
fs.cpSync('dist',root+'/client',{recursive:true,filter:p=>!/(oracle-worker\.js|webllm\.js|LICENSE-webllm\.txt)$/.test(p)})
fs.copyFileSync('cloud/oracle.js',root+'/client/oracle.js')
for(const f of ['app.js','index.html']){
 const p=root+'/client/'+f
 fs.writeFileSync(p,fs.readFileSync(p,'utf8').replaceAll('?v=3','?v=4'))
}
const config=JSON.parse(fs.readFileSync('.openai/hosting.json'))
delete config.static
fs.writeFileSync(root+'/.openai/hosting.json',JSON.stringify(config))
const worker=fs.readFileSync('cloud/worker.mjs','utf8').replace(/^import .*$/m,()=>fs.readFileSync('dist/tarot.js','utf8').split('function random')[0].replace('export const deck','const deck'))
fs.writeFileSync(root+'/server/index.js',worker)
