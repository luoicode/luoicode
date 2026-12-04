import test from 'node:test';
import assert from 'node:assert/strict';
import { gunzipSync } from 'node:zlib';
import { packageWorker } from '../scripts/worker.mjs';

const code=packageWorker({'/index.html':{data:Buffer.from('<h1>Miền ký tự</h1>'),type:'text/html; charset=utf-8'},'/src/app.js':{data:Buffer.from('export const garden=true;'),type:'text/javascript; charset=utf-8'}});
const { default:worker }=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
const request=(path='/',options={})=>worker.fetch(new Request('https://garden.example'+path,options));

test('Worker serves a UTF-8 page, modules, and consistent conditional responses',async()=>{
  const page=await request();assert.equal(page.status,200);assert.equal(await page.text(),'<h1>Miền ký tự</h1>');
  assert.match(page.headers.get('Content-Type'),/text\/html/);
  assert.match(page.headers.get('Content-Security-Policy'),/script-src 'self'/);
  const cached=await request('/',{headers:{'If-None-Match':page.headers.get('ETag')}});assert.equal(cached.status,304);assert.equal(await cached.text(),'');
  const head=await request('/',{method:'HEAD'});assert.equal(head.headers.get('ETag'),page.headers.get('ETag'));assert.equal(await head.text(),'');
  const module=await request('/src/app.js');assert.match(module.headers.get('Content-Type'),/javascript/);
});

test('Worker encodes gzip once and can serve clients without gzip',async()=>{
  const response=await request('/',{headers:{'Accept-Encoding':'br, gzip'}});
  assert.equal(response.headers.get('Content-Encoding'),'gzip');
  assert.equal(gunzipSync(Buffer.from(await response.arrayBuffer())).toString(),'<h1>Miền ký tự</h1>');
  const noGzip=await request('/',{headers:{'Accept-Encoding':'gzip;q=0, br'}});
  assert.equal(noGzip.headers.get('Content-Encoding'),null);
  assert.equal(await noGzip.text(),'<h1>Miền ký tự</h1>');
});

test('Worker rejects unsupported methods, missing files, malformed paths and object-prototype names',async()=>{
  assert.equal((await request('/',{method:'POST'})).status,405);
  for(const path of ['/missing','/package.json','/__proto__','/constructor'])assert.equal((await request(path)).status,404);
  assert.equal((await request('/%ZZ')).status,400);
});
