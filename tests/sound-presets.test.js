import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {presets,validPreset,makePresetWave} from '../public/sound-presets.js';
test('recorded music presets have actual local MP3s, distinct sources and legacy mappings',()=>{
 assert.equal(validPreset('invalid'),'chime');
 assert.equal(validPreset('old-year'),'orchestra');
 assert.equal(validPreset('morning'),'party');
 assert.equal(validPreset('happy-year'),'lofi');
 const urls=new Set();
 for(const id of ['orchestra','party','lofi','winter']){
  const p=presets[id];assert.match(p.source,/ — /);assert.match(p.url,/^\/audio\/[a-z]+\.mp3$/);urls.add(p.url);
  const b=readFileSync(new URL('../public'+p.url,import.meta.url));
  assert.ok(b.length>100000&&b.length<1000000,id+' MP3 size');
  assert.ok(b.subarray(0,3).toString()==='ID3'||(b[0]===255&&(b[1]&224)===224),id+' MP3 signature');
 }
 assert.equal(urls.size,4);
});
test('original fallback chime is valid non-silent PCM WAV',()=>{const data=makePresetWave('chime',16000),view=new DataView(data);assert.equal(view.getUint32(24,true),16000);assert.equal(view.getUint32(40,true),data.byteLength-44);assert.ok(new Int16Array(data,44).some(n=>n!==0));});
