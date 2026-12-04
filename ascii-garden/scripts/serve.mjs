import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root=resolve(process.argv[2]||'.'),port=Number(process.env.PORT||4173);
const allowed={'/index.html':'text/html; charset=utf-8','/icon.svg':'image/svg+xml','/src/style.css':'text/css; charset=utf-8','/src/app.js':'text/javascript; charset=utf-8','/src/world.js':'text/javascript; charset=utf-8'};
createServer(async(req,res)=>{
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{'Allow':'GET, HEAD'}).end();return;}
  let path;try{path=decodeURIComponent(new URL(req.url,'http://localhost').pathname)}catch{res.writeHead(400).end();return;}
  if(path==='/')path='/index.html';
  if(!Object.hasOwn(allowed,path)){res.writeHead(404).end('Not found');return;}
  try{const data=await readFile(resolve(root,'.'+path));res.writeHead(200,{'Content-Type':allowed[path],'Cache-Control':'no-cache'}).end(req.method==='HEAD'?null:data);}catch{res.writeHead(404).end('Not found');}
}).listen(port,'0.0.0.0',()=>console.log(`Miền ký tự ready on port ${port} (${root})`));
