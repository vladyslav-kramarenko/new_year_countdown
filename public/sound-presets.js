// Recorded public-domain / CC0 soundtracks are local static MP3 assets.
// See AUDIO-SOURCES.md for the recording license, provenance and mastering.
export const presets=Object.freeze({
 chime:{source:'BigMoment original chime',style:'bell',tempo:120,notes:[]},
 orchestra:{source:'Auld Lang Syne — United States Navy Band (1997)',url:'/audio/navy.mp3'},
 party:{source:'Auld Lang Syne (Synth Wave) — HoliznaCC0',url:'/audio/synth.mp3'},
 lofi:{source:'Auld Lang Syne (Lo-Fi) — HoliznaCC0',url:'/audio/lofi.mp3'},
 winter:{source:'Christmas Day — TRG Banks',url:'/audio/orchestral.mp3'},
 greeting:{source:'Spoken greeting and BigMoment original chime',style:'bell',tempo:120,notes:[]}
});
const legacy={'old-year':'orchestra',morning:'party','happy-year':'lofi'};
export function validPreset(id){return Object.hasOwn(presets,id)?id:Object.hasOwn(legacy,id)?legacy[id]:'chime'}
const frequency=midi=>440*2**((midi-69)/12);
export function schedulePreset(context,destination,id){
 const preset=presets[validPreset(id)].url?presets.chime:presets[validPreset(id)],voices=[],start=context.currentTime+.025;
 function voice(midi,at,hold,style,amount=1){
  const base=frequency(midi),parts=style==='bell'?[[1,.105],[2,.022],[3.01,.011]]:style==='folk'?[[1,.10],[2,.035],[3,.015]]:[[1,.105],[2,.035],[3,.009]];
  const duration=style==='bell'?Math.max(hold+.35,.85):style==='folk'?hold+.07:Math.max(hold+.28,.4);
  for(const [multiple,level] of parts){const osc=context.createOscillator(),gain=context.createGain();osc.type='sine';osc.frequency.value=base*multiple;gain.gain.setValueAtTime(.0001,at);gain.gain.linearRampToValueAtTime(level*amount,at+.018);gain.gain.exponentialRampToValueAtTime(style==='folk'?level*.34*amount:.0004,at+Math.max(.04,hold*.82));gain.gain.exponentialRampToValueAtTime(.0001,at+duration);osc.connect(gain);gain.connect(destination);osc.start(at);osc.stop(at+duration+.02);voices.push([osc,gain]);osc.onended=()=>{osc.disconnect();gain.disconnect()}}
 }
 let time=start;
 if(!preset.notes.length){for(const n of [72,76,79])voice(n,start,2.3,'bell',.7);time+=2.8}
 else{const eighth=30/preset.tempo;for(const [midi,duration] of preset.notes){const length=duration*eighth;voice(midi,time,length*.95,preset.style);time+=length}}
 return {duration:time-start+1,stop(){for(const [osc,gain] of voices){try{osc.stop();gain.disconnect()}catch{}}}};
}

// Render the original fallback chime into a browser-local PCM WAV. Native
// HTMLAudio handles delayed playback on engines that suspend Web Audio.
export function makePresetWave(id,sampleRate=22050){
 const preset=presets[validPreset(id)].url?presets.chime:presets[validPreset(id)],eighth=30/preset.tempo;
 let cursor=.025;const events=[];
 if(!preset.notes.length){for(const midi of [72,76,79])events.push({midi,time:cursor,hold:2.3,style:'bell',amount:.7});cursor+=2.8}
 else for(const [midi,duration] of preset.notes){events.push({midi,time:cursor,hold:duration*eighth*.95,style:preset.style,amount:1});cursor+=duration*eighth}
 const samples=new Float32Array(Math.ceil((cursor+1.1)*sampleRate));
 for(const event of events){const {midi,time,hold,style,amount}=event,base=frequency(midi),offset=Math.round(time*sampleRate);
  const partials=style==='bell'?[[1,.105],[2,.022],[3.01,.011]]:style==='folk'?[[1,.10],[2,.035],[3,.015]]:[[1,.105],[2,.035],[3,.009]];
  const duration=style==='bell'?Math.max(hold+.35,.85):style==='folk'?hold+.07:Math.max(hold+.28,.4);
  const count=Math.min(samples.length-offset,Math.floor(duration*sampleRate));
  for(let i=0;i<count;i++){const t=i/sampleRate,attack=Math.min(1,t/.018);
   const sustain=style==='folk'?Math.exp(-1.1*t/Math.max(hold,.05)):Math.exp(-4*t/Math.max(duration,.1));
   const release=t>hold?Math.max(0,1-(t-hold)/Math.max(.03,duration-hold)):1;
   let x=0;for(const [multiple,level] of partials)x+=Math.sin(2*Math.PI*base*multiple*t)*level;
   samples[offset+i]+=x*attack*sustain*release*amount;
  }
 }
 const buffer=new ArrayBuffer(44+samples.length*2),view=new DataView(buffer);
 const write=(at,str)=>{for(let i=0;i<str.length;i++)view.setUint8(at+i,str.charCodeAt(i))};
 write(0,'RIFF');view.setUint32(4,buffer.byteLength-8,true);write(8,'WAVE');write(12,'fmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,sampleRate,true);view.setUint32(28,sampleRate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);write(36,'data');view.setUint32(40,samples.length*2,true);
 for(let i=0;i<samples.length;i++)view.setInt16(44+i*2,Math.round(Math.max(-1,Math.min(1,samples[i]*1.7))*32767),true);
 return buffer;
}
