// A portable, dependency-free Worker bundle for this static Next.js export.
// Files are gzip-compressed at build time, not during a request.
import { readdir, readFile, mkdir, writeFile } from "node:fs/promises";
import { extname, join, relative, sep } from "node:path";
import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".ico": "image/x-icon",
  ".png": "image/png",
};
const assets = {};
async function walk(dir) {
  for (const file of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, file.name);
    if (file.isDirectory()) await walk(path);
    else {
      const bytes = await readFile(path);
      assets["/" + relative("out", path).split(sep).join("/")] = {
        type: types[extname(path)] || "application/octet-stream",
        etag: createHash("sha256").update(bytes).digest("hex").slice(0, 20),
        data: gzipSync(bytes, { level: 9 }).toString("base64"),
      };
    }
  }
}
await walk("out");
const code = `const assets=${JSON.stringify(assets)};
export default {
 async fetch(request) {
  const url=new URL(request.url);
  if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
  let path;try{path=decodeURIComponent(url.pathname)}catch{return new Response('Bad request',{status:400})}
  let asset=assets[path]||assets[path.replace(/\\/$/,'')+'/index.html'];
  const status=asset?200:404;asset=asset||assets['/404.html']||assets['/404/index.html'];
  if(!asset)return new Response('Not found',{status:404});
  const headers=new Headers({'Content-Type':asset.type,'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','Vary':'Accept-Encoding','Cache-Control':path.startsWith('/_next/static/')?'public,max-age=31536000,immutable':'public,max-age=0,must-revalidate','ETag':'"'+asset.etag+'"'});
  if(status===200&&request.headers.get('If-None-Match')===headers.get('ETag'))return new Response(null,{status:304,headers});
  const bytes=Uint8Array.from(atob(asset.data),c=>c.charCodeAt(0));
  const gzip=/(?:^|,)\\s*gzip\\s*(?:,|$|;)/.test(request.headers.get('Accept-Encoding')||'');
  if(gzip)headers.set('Content-Encoding','gzip');
  if(request.method==='HEAD')return new Response(null,{status,headers});
  const body=gzip?bytes:new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  // Workers otherwise compresses the already-gzipped body a second time.
  return new Response(body,{status,headers,encodeBody:gzip?'manual':'automatic'});
 }
};`;
await mkdir(".deploy", { recursive: true });
await writeFile(".deploy/worker.mjs", code);
console.log(
  `Packaged ${Object.keys(assets).length} assets into ${Math.round(Buffer.byteLength(code) / 1024)} KB Worker (.deploy/worker.mjs).`,
);
