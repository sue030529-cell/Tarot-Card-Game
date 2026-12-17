import tarot from './api/tarot.js'
import http from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname,resolve} from 'node:path'
process.chdir('dist')
http.createServer(async(q,r)=>{
 try{
 if(new URL(q.url,'http://localhost').pathname==='/api/tarot')return await tarot(q,r)
 const p=resolve('.'+decodeURIComponent(new URL(q.url,'http://localhost').pathname))
 if(p!==process.cwd()&&!p.startsWith(process.cwd()+'/'))throw Error()
 const file=p===process.cwd()?p+'/index.html':p
 const data=await readFile(file)
 r.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.wasm':'application/wasm','.jpg':'image/jpeg','.svg':'image/svg+xml'})[extname(file)]||'application/octet-stream')
 r.end(data)
 }catch{r.writeHead(404);r.end()}
}).listen(Number(process.env.PORT)||4347,'127.0.0.1',()=>console.log('http://127.0.0.1:'+(Number(process.env.PORT)||4347)+'/'))
