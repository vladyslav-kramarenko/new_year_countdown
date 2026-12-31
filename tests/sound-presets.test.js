import {test} from 'node:test';
import assert from 'node:assert/strict';
import {presets,validPreset} from '../public/sound-presets.js';
test('historical soundtrack presets have documented sources and valid notes',()=>{
 assert.equal(validPreset('invalid'),'chime');
 for(const id of ['old-year','morning','happy-year']){
  const preset=presets[id];assert.match(preset.source,/17[0-9]{2}|18[0-9]{2}/);assert.ok(preset.notes.length>10);
  for(const [pitch,length] of preset.notes){assert.ok(Number.isInteger(pitch)&&pitch>=48&&pitch<=90);assert.ok(length>0&&length<=8)}
 }
 assert.notEqual(presets['old-year'].style,presets.morning.style);
});
