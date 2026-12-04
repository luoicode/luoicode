import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, project, createBurst, SEASONS } from '../src/world.js';

test('procedural garden is reproducible, finite, and stays in front of the camera at every angle',()=>{
  const world=createWorld(), again=createWorld();
  assert.deepEqual(world,again);
  assert.ok(world.points.length>15000);
  for(const yaw of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
    for(const size of [[320,425],[900,700]]){
      for(const point of world.points){
        const p=project(point,yaw,...size);
        assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.scale>0);
      }
    }
  }
  for(const kind of ['leaf','bark','grass','rock','rope'])assert.ok(world.points.some(p=>p.kind===kind));
});

test('touch stars start at the requested point with bounded lifetimes and divergent velocities',()=>{
  const burst=createBurst(120,240,8,42);
  assert.equal(burst.length,65);
  assert.ok(burst.every(p=>p.x===120&&p.y===240&&p.born===8&&p.life>1&&p.life<3.1));
  assert.ok(burst.some(p=>p.vx>0)&&burst.some(p=>p.vx<0));
  assert.notDeepEqual(burst,createBurst(120,240,8,43));
});

test('each season has its own palette, title and ambient pitch',()=>{
  assert.equal(new Set(SEASONS.map(s=>s.name)).size,4);
  assert.equal(new Set(SEASONS.map(s=>String(s.leaf))).size,4);
  assert.ok(SEASONS.every(s=>s.leaf.length===3&&s.leaf.every(v=>v>=0&&v<=255)&&s.note>0));
});
