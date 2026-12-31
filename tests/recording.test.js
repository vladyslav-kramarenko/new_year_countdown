import test from 'node:test';
import assert from 'node:assert/strict';
import { validateRecording, maxRecordingBytes } from '../public/recording.js';
test('recording file size validation allows a supported-size local blob',()=>{
 const recording=new Blob([new Uint8Array(128)],{type:'audio/wav'});
 assert.equal(validateRecording(recording),recording);
 assert.throws(()=>validateRecording(null));
 assert.throws(()=>validateRecording(new Blob()));
 assert.throws(()=>validateRecording({size:maxRecordingBytes+1}));
});
