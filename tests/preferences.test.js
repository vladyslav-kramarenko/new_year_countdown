import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,normalize,load,persist} from '../public/preferences.js';
test('missing and corrupt preferences preserve classic defaults',()=>{for(const value of [null,'broken','{"version":2}'])assert.deepEqual(load({getItem:()=>value}),defaults)});
test('round trip preserves appearance',()=>{let data;const storage={setItem:(k,v)=>data=v,getItem:()=>data};const p={...defaults,theme:'party',scale:120,greeting:'Happy 2027!',scene:'kyiv'};persist(storage,p);assert.deepEqual(load(storage),p)});
test('import rejects unknown versions and bounds inputs',()=>{assert.throws(()=>normalize({version:2}));assert.deepEqual(normalize({version:1,scale:999,theme:'invalid',scene:'invalid'}),{...defaults,scale:140})});
