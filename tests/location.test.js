import {test} from 'node:test';
import assert from 'node:assert/strict';
import {detectCity} from '../public/location.js';
import worker,{coarseLocation} from '../src/worker.js';
test('Canadian edge metadata corrects ambiguous US Pacific browser zone',()=>{
 const geo={country:'CA',timezone:'America/Vancouver',city:'Vancouver'};
 assert.equal(detectCity('America/Los_Angeles','en-US',geo).id,'vancouver');
 assert.equal(detectCity('America/Los_Angeles','en-US',{...geo,city:'Victoria'}).id,'victoria');
 assert.equal(detectCity('America/Los_Angeles','en-US',{...geo,city:'Coquitlam'}).id,'vancouver');
 assert.equal(detectCity('America/Los_Angeles','en-US',{country:'CA'}).id,'vancouver');
});
test('Phoenix fixed UTC-7 browser zone resolves to Canada only with Canadian hints',()=>{
 const geo={country:'CA',timezone:'America/Vancouver',city:'Vancouver'};
 assert.equal(detectCity('America/Phoenix','en-US',geo).id,'vancouver');
 assert.equal(detectCity('US/Arizona','en-US',geo).id,'vancouver');
 assert.equal(detectCity('America/Phoenix','en-US',{...geo,city:'Victoria'}).id,'victoria');
 assert.equal(detectCity('America/Phoenix','en-US',{...geo,city:'Coquitlam'}).id,'vancouver');
 assert.equal(detectCity('America/Phoenix','en-US',{country:'CA',timezone:'America/Phoenix'}).id,'vancouver');
 assert.equal(detectCity('America/Phoenix','en-US',{country:'CA',timezone:'America/Whitehorse'}).zone,'America/Whitehorse');
 assert.equal(detectCity('America/Phoenix','en-CA').id,'vancouver');
 assert.equal(detectCity('America/Phoenix','en-US').id,'phoenix');
 assert.equal(detectCity('America/Phoenix','en-CA',{country:'US',timezone:'America/Phoenix',city:'Phoenix'}).id,'phoenix');
});
test('Canada locale is a fallback only, actual US edge overrides locale; specific Canada zone preserved with VPN',()=>{
 assert.equal(detectCity('America/Los_Angeles','en-CA').id,'vancouver');
 assert.equal(detectCity('America/Los_Angeles','ca').id,'los-angeles');
 assert.equal(detectCity('America/Los_Angeles','en-CA',{country:'US',timezone:'America/Los_Angeles',city:'Los Angeles'}).id,'los-angeles');
 assert.equal(detectCity('America/Vancouver','en-US',{country:'US',timezone:'America/Los_Angeles',city:'Seattle'}).id,'vancouver');
 assert.equal(detectCity('Europe/Kyiv','uk-UA',{country:'UA',timezone:'Europe/Kyiv',city:'Kharkiv'}).id,'kharkiv');
});
test('edge endpoint exposes only coarse fields, no cache, no indexing; delegates assets',async()=>{
 const cf={country:'CA',timezone:'America/Vancouver',city:'Vancouver',latitude:49.2,longitude:-123.1,ip:'test'};
 assert.deepEqual(coarseLocation(cf),{country:'CA',timezone:'America/Vancouver',city:'Vancouver'});
 const req=new Request('https://bigmoment.app/api/location');Object.defineProperty(req,'cf',{value:cf});
 const response=await worker.fetch(req,{});assert.equal(response.status,200);assert.match(response.headers.get('Cache-Control'),/no-store/);assert.match(response.headers.get('X-Robots-Tag'),/noindex/);assert.deepEqual(await response.json(),coarseLocation(cf));
 const asset=await worker.fetch(new Request('https://bigmoment.app/unknown'),{ASSETS:{fetch:()=>new Response('not found',{status:404})}});assert.equal(asset.status,404);
});
