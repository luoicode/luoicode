import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import { packageWorker } from './worker.mjs';

const files={'index.html':'text/html; charset=utf-8','icon.svg':'image/svg+xml','src/style.css':'text/css; charset=utf-8','src/app.js':'text/javascript; charset=utf-8','src/world.js':'text/javascript; charset=utf-8'};
await mkdir('dist/src',{recursive:true});
await mkdir('.deploy',{recursive:true});
const assets={};
for(const [path,type] of Object.entries(files)){
  const data=await readFile(path);assets['/'+path]={data,type};await copyFile(path,'dist/'+path);
}
const worker=packageWorker(assets);
await writeFile('.deploy/worker.mjs',worker);
console.log(`Built ${Object.keys(files).length} static files and a ${Math.ceil(Buffer.byteLength(worker)/1024)} KB Cloudflare Worker.`);
