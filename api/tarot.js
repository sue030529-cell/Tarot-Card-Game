// Retired endpoint for cached clients. Never read credentials or contact a provider.
export default function handler(req,res){
 res.writeHead(410,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'})
 res.end(JSON.stringify({error:'offline_only'}))
}
