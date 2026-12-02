import test from 'node:test';import assert from 'node:assert/strict';
import {run} from '../scripts/patchwerk-balanced-audit.mjs';
test('balanced Patchwerk audit is deterministic and keeps the primary healer rotation',()=>{
 const config={composition:'balanced_holy',seed:17,rotation:1};const a=run(config);assert.deepEqual(a,run(config));assert.equal(a.healers[0].className,'shaman');assert.equal(a.tanks.length,3);assert.equal(a.hatefulTargets.Cairne??0,0);
});
test('tank-group experiment moves exactly two healers without changing their profiles',()=>{
 const normal=run({composition:'balanced_disc',seed:17}),grouped=run({composition:'balanced_disc',seed:17,grouped:true});
 assert.equal(grouped.healers.filter(h=>h.group===0).length,2);assert.equal(normal.healers.filter(h=>h.group===0).length,0);
 assert.deepEqual(grouped.healers.map(h=>h.manaMax),normal.healers.map(h=>h.manaMax));assert.deepEqual(grouped.tanks.map(t=>t.max),normal.tanks.map(t=>t.max));
});
