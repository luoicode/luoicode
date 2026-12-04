import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';

export function packageWorker(files) {
  const assets=Object.fromEntries(Object.entries(files).map(([path,{data,type}])=>[path,{type,etag:createHash('sha256').update(data).digest('hex').slice(0,24),data:gzipSync(data).toString('base64')}]));
  return `const assets=${JSON.stringify(assets)};
export default {
 async fetch(request) {
  if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
  let path;try{path=decodeURIComponent(new URL(request.url).pathname)}catch{return new Response('Bad request',{status:400})}
  if(path==='/')path='/index.html';
  const asset=Object.hasOwn(assets,path)?assets[path]:null;
  if(!asset)return new Response('Not found',{status:404});
  const headers=new Headers({'Content-Type':asset.type,'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Cache-Control':'public, max-age=0, must-revalidate','Vary':'Accept-Encoding','ETag':'"'+asset.etag+'"','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'none'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"});
  if(request.headers.get('If-None-Match')===headers.get('ETag'))return new Response(null,{status:304,headers});
  const gzip=/(?:^|,)\\s*gzip\\s*(?:,|$|;)/.test(request.headers.get('Accept-Encoding')||'')&&!/gzip\\s*;\\s*q=0(?:\\D|$)/.test(request.headers.get('Accept-Encoding')||'');
  if(gzip)headers.set('Content-Encoding','gzip');
  if(request.method==='HEAD')return new Response(null,{headers});
  const bytes=Uint8Array.from(atob(asset.data),c=>c.charCodeAt(0));
  const body=gzip?bytes:new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(body,{headers,encodeBody:gzip?'manual':'automatic'});
 }
};`;
}
