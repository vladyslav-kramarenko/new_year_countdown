import {test} from 'node:test';
import assert from 'node:assert/strict';
import {destination} from '../public/remote.js';
const rect=(x,y,w=48,h=48)=>({left:x,right:x+w,top:y,bottom:y+h});
test('remote navigation prefers aligned targets and does not wrap past an edge',()=>{
 const r=rect(100,100),items=[{element:'right',rect:rect(170,100)},{element:'diagonal',rect:rect(150,170)},{element:'below',rect:rect(100,180)},{element:'above',rect:rect(100,20)}];
 assert.equal(destination(r,items,'ArrowRight'),'right');assert.equal(destination(r,items,'ArrowDown'),'below');assert.equal(destination(r,items,'ArrowUp'),'above');assert.equal(destination(r,items,'ArrowLeft'),null);
});
