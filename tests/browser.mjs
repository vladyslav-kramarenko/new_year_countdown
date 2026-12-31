import { chromium, firefox } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
await mkdir('artifacts', {recursive:true});
// Original silent PCM WAV fixture to exercise browser decoding and storage.
const rate=16000,samples=rate*10,wav=Buffer.alloc(44+samples*2);
wav.write('RIFF',0);wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*2,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(samples*2,40);

for (const [name, engine, viewport] of [
 ['chromium-desktop',chromium,{width:1366,height:768}],
 ['chromium-mobile',chromium,{width:390,height:844}],
 ['chromium-4k',chromium,{width:3840,height:2160}],
 ['firefox-desktop',firefox,{width:1366,height:768}]
]) {
 const browser=await engine.launch();
 try {
 const page=await browser.newPage({viewport,timezoneId:'America/Vancouver',locale:'en-US',reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.clock.install({time:new Date('2026-12-31T20:00:00Z')});
 const response=await page.goto('http://127.0.0.1:8080/');
 assert.equal(response.status(),200);
 await page.waitForFunction(()=>document.querySelector('#hours').textContent!=='--');
 assert.equal(await page.locator('#year').textContent(),'2027');
 assert.match(await page.locator('#place').textContent(),/Vancouver/);
 assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://bigmoment.app/');
 assert.ok(await page.locator('meta[name=description]').getAttribute('content'));
 await page.screenshot({path:'artifacts/'+name+'.png'});
 await page.locator('#menuOpen').click();
 await page.locator('#countrySearch').fill('ukr');
 assert.ok(await page.locator('#countryResults button[data-country="UA"]').isVisible());
 assert.equal(await page.locator('#country').inputValue(),'CA'); // typing alone changes nothing
 await page.locator('#countryResults button[data-country="UA"]').click();
 assert.equal(await page.locator('#country').inputValue(),'UA');
 assert.equal(await page.locator('#countrySearch').inputValue(),'');
 await page.locator('#done').click();
 assert.equal(await page.locator('#settings #lang').count(),0);
 await page.getByRole('combobox',{name:'Language',exact:true}).selectOption('uk');
 assert.equal(await page.locator('#langCode').textContent(),'УКР');
 await page.locator('#menuOpen').click();
 assert.equal(await page.locator('html').getAttribute('lang'),'uk');
 assert.match(page.url(),/Europe%2FKyiv/);
 assert.ok(await page.locator('#cityWrap').isVisible());
 assert.equal(await page.locator('#city').inputValue(),'kyiv');
 const kyivTime=await page.locator('#offset').textContent();
 await page.locator('#city').selectOption('kharkiv');
 assert.equal(await page.locator('#city').inputValue(),'kharkiv');
 assert.match(await page.locator('#place').textContent(),/Харків/);
 assert.equal(await page.locator('body').getAttribute('data-scene'),'kharkiv');
 assert.equal(await page.locator('#offset').textContent(),kyivTime);
 assert.match(page.url(),/city=kharkiv/);
 await page.locator('#quick button').last().click(); // favorite Kharkiv
 await page.locator('#city').selectOption('kyiv');
 await page.locator('#quick button').last().click(); // favorite Kyiv
 await page.locator('#quick button').filter({hasText:'Харків'}).click();
 assert.equal(await page.locator('#city').inputValue(),'kharkiv');
 await page.locator('#done').click();
 assert.equal(await page.locator('#heading').textContent(),'До Нового року');
 assert.equal(await page.locator('#favoriteDock button').count(),2);
 assert.ok(await page.locator('#favoriteDock').evaluate(el=>el.getBoundingClientRect().bottom <= document.querySelector('#main').getBoundingClientRect().top+1));
 assert.ok(await page.locator('#favoriteDock button[data-city="kyiv"]').isVisible());
 await page.screenshot({path:'artifacts/'+name+'-favorites.png'});
 await page.locator('#favoriteDock button[data-city="kyiv"]').click();
 assert.match(await page.locator('#place').textContent(),/Київ/);
 await page.locator('#favoriteDock button[data-city="kharkiv"]').click();
 assert.match(await page.locator('#place').textContent(),/Харків/);
 await page.reload();
 await page.waitForFunction(()=>document.documentElement.lang==='uk');
 assert.match(await page.locator('#place').textContent(),/Харків/);
 await page.locator('#menuOpen').click();
 await page.locator('#countrySearch').fill('can');
 assert.ok(await page.locator('#countryResults button[data-country="CA"]').isVisible()); // English also works in Ukrainian UI
 await page.locator('#countryResults button[data-country="CA"]').click();
 assert.equal(await page.locator('#city').inputValue(),'vancouver');
 const vanTime=await page.locator('#offset').textContent();
 await page.locator('#city').selectOption('victoria');
 assert.equal(await page.locator('#city').inputValue(),'victoria');
 assert.match(await page.locator('#place').textContent(),/Вікторія/);
 assert.equal(await page.locator('#offset').textContent(),vanTime);
 assert.equal(await page.locator('body').getAttribute('data-scene'),'canada');
 await page.locator('#sceneChoice').selectOption('vancouver');
 assert.equal(await page.locator('body').getAttribute('data-scene'),'vancouver');
 assert.equal(await page.locator('#city').inputValue(),'victoria');
 await page.locator('#sceneChoice').selectOption('auto');
 await page.locator('#done').click();
 await page.reload();
 await page.waitForFunction(()=>document.body.dataset.scene==='canada');
 assert.match(await page.locator('#place').textContent(),/Вікторія/);
 for(const [path,id,scene] of [['/new-year/ukraine/kharkiv/','kharkiv','kharkiv'],['/new-year/italy/rome/','rome','rome'],['/new-year/czechia/prague/','prague','prague'],['/new-year/canada/toronto/','toronto','toronto'],['/new-year/usa/new-york/','new-york','new-york']]){
  assert.equal((await page.goto('http://127.0.0.1:8080'+path)).status(),200);
  await page.waitForFunction(s=>document.body.dataset.scene===s,scene);
  await page.locator('#menuOpen').click();
  assert.equal(await page.locator('#city').inputValue(),id);
  await page.locator('#done').click();
 }
 await page.goto('http://127.0.0.1:8080/new-year/?tz=Europe%2FKyiv&lang=uk');
 assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://bigmoment.app/new-year/');
 assert.equal(await page.locator('body').getAttribute('data-event'),'new-year');
 await page.waitForFunction(()=>document.body.dataset.scene==='kyiv');
 assert.match(await page.locator('#place').textContent(),/Київ/);
 await page.locator('#menuOpen').click();
 await page.locator('#recordingFile').setInputFiles({name:'midnight-test.wav',mimeType:'audio/wav',buffer:wav});
 await page.waitForFunction(()=>!document.querySelector('#recordingPreview').disabled);
 assert.match(await page.locator('#recordingInfo').textContent(),/midnight-test.wav/);
 // Ensure the local recording survives a reload.
 await page.reload();
 await page.waitForFunction(()=>!document.querySelector('#recordingPreview').disabled);
 await page.locator('#menuOpen').click();
 assert.match(await page.locator('#recordingInfo').textContent(),/midnight-test.wav/);
 await page.locator('#soundVolume').fill('37');
 assert.equal(await page.locator('#soundVolumeValue').textContent(),'37%');
 assert.equal(await page.locator('#presetChoice').inputValue(),'custom');
 await page.locator('#recordingPreview').click();
 await page.waitForFunction(()=>{const audio=document.querySelector('#midnightRecordingAudio');return audio&&!audio.paused&&Math.abs(audio.volume-.37)<.01});
 await page.locator('#recordingPreview').click();
 await page.waitForFunction(()=>document.querySelector('#recordingPreview').textContent==='Прослухати');
 await page.locator('#sound').check();
 await page.locator('#demo').click();
 await page.clock.fastForward(11000);
 assert.ok(await page.locator('#wish').isVisible());
 await page.locator('#menuOpen').click();
 assert.equal(await page.locator('#recordingPreview').textContent(),'Зупинити');
 await page.locator('#recordingRemove').click();
 await page.waitForFunction(()=>document.querySelector('#recordingInfo').textContent==='Стандартний дзвін');
 await page.locator('#done').click();
 await page.reload();
 await page.waitForFunction(()=>document.querySelector('#recordingPreview').disabled);
 assert.doesNotMatch(await page.locator('#recordingInfo').textContent(),/midnight-test.wav/);
 assert.equal(await page.locator('#soundVolume').inputValue(),'37');
 await page.locator('#menuOpen').click();
 assert.equal(await page.locator('#presetChoice').inputValue(),'chime');
 // Every real recording must load and play through the native media element.
 for(const [id,path] of [['orchestra','navy'],['lofi','lofi'],['winter','orchestral']]){
  await page.locator('#presetChoice').selectOption(id);
  await page.locator('#presetPreview').click();
  await page.waitForFunction(path=>{const a=document.querySelector('#midnightPresetAudio');return a&&!a.paused&&a.currentSrc.endsWith('/audio/'+path+'.mp3')&&a.duration>40&&Math.abs(a.volume-.37)<.01},path);
  await page.locator('#presetPreview').click();
 }
 await page.locator('#presetChoice').selectOption('party');
 await page.locator('#presetPreview').click();
 await page.waitForFunction(()=>{const a=document.querySelector('#midnightPresetAudio');return a&&!a.paused&&a.currentSrc.endsWith('/audio/synth.mp3')&&a.duration>40&&Math.abs(a.volume-.37)<.01});
 await page.locator('#presetPreview').click();
 await page.waitForFunction(()=>document.querySelector('#presetPreview').textContent==='Прослухати вибраний звук');
 await page.locator('#done').click();
 await page.reload();
 await page.waitForFunction(()=>document.querySelector('#presetChoice')?.value==='party');
 await page.locator('#menuOpen').click();await page.locator('#sound').check();await page.locator('#demo').click();
 await page.clock.fastForward(11000);
 await page.waitForFunction(()=>{const a=document.querySelector('#midnightPresetAudio');return a&&!a.paused&&Math.abs(a.volume-.37)<.01});
 await page.clock.fastForward(33000);
 assert.ok(await page.locator('#timer').isVisible());
 assert.deepEqual(errors,[]);
 console.log(name+' passed');
 } finally {await browser.close();}
}


// TV remote: a real browser, no mouse for the interaction sequence.
{
 const browser=await chromium.launch();
 try{
 const page=await browser.newPage({viewport:{width:1920,height:1080},timezoneId:'America/Vancouver',locale:'en-US',userAgent:'Mozilla/5.0 (SMART-TV; Linux; Tizen 7.0) AppleWebKit/537.36 Chrome/108.0 Safari/537.36'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8080/');
 await page.waitForFunction(()=>document.activeElement.id==='menuOpen');
 await page.keyboard.press('ArrowLeft');assert.equal(await page.evaluate(()=>document.activeElement.id),'lang');
 await page.keyboard.press('Enter');assert.ok(await page.locator('.remote-picker').isVisible());assert.equal(await page.evaluate(()=>document.activeElement.dataset.value),'en');
 await page.keyboard.press('ArrowDown');assert.equal(await page.evaluate(()=>document.activeElement.dataset.value),'uk');
 await page.keyboard.press('Enter');assert.equal(await page.locator('html').getAttribute('lang'),'uk');assert.equal(await page.evaluate(()=>document.activeElement.id),'lang');assert.equal(await page.locator('#langCode').textContent(),'УКР');
 await page.keyboard.press('Enter');await page.keyboard.press('ArrowUp');await page.keyboard.press('Enter');
 assert.equal(await page.locator('html').getAttribute('lang'),'en');assert.equal(await page.evaluate(()=>document.activeElement.id),'lang');
 await page.keyboard.press('Enter');for(let i=0;i<4;i++)await page.keyboard.press('ArrowDown');
 assert.equal(await page.evaluate(()=>document.activeElement.dataset.value),'fr');await page.keyboard.press('Enter');
 assert.equal(await page.locator('html').getAttribute('lang'),'fr');assert.equal(await page.locator('#langCode').textContent(),'FR');
 await page.keyboard.press('Enter');await page.keyboard.press('ArrowDown');await page.keyboard.press('Enter');
 assert.equal(await page.locator('html').getAttribute('lang'),'de');
 await page.keyboard.press('Enter');await page.keyboard.press('ArrowDown');await page.keyboard.press('Enter');
 assert.equal(await page.locator('html').getAttribute('lang'),'es');
 await page.keyboard.press('Enter');for(let i=0;i<6;i++)await page.keyboard.press('ArrowUp');await page.keyboard.press('Enter');
 assert.equal(await page.locator('html').getAttribute('lang'),'en');
 await page.keyboard.press('ArrowLeft');assert.equal(await page.evaluate(()=>document.activeElement.id),'quickFirework');
 await page.keyboard.press('ArrowLeft');assert.equal(await page.evaluate(()=>document.activeElement.id),'quickSound');
 await page.keyboard.press('Enter');await page.waitForFunction(()=>document.querySelector('#quickSound').getAttribute('aria-pressed')==='true');
 await page.keyboard.press('Enter');await page.waitForFunction(()=>document.querySelector('#quickSound').getAttribute('aria-pressed')==='false');
 await page.keyboard.press('ArrowLeft');assert.equal(await page.evaluate(()=>document.activeElement.id),'quickFull');
 await page.keyboard.press('Enter');await page.waitForFunction(()=>!!document.fullscreenElement&&document.activeElement.id==='quickFull'&&document.querySelector('#quickFull').getAttribute('aria-pressed')==='true');
 await page.keyboard.press('Enter');await page.waitForFunction(()=>!document.fullscreenElement);
 await page.keyboard.press('ArrowRight');await page.keyboard.press('ArrowRight');await page.keyboard.press('ArrowRight');await page.keyboard.press('ArrowRight');
 assert.equal(await page.evaluate(()=>document.activeElement.id),'menuOpen');
 await page.keyboard.press('Enter');assert.ok(await page.locator('#settings').isVisible());
 // Walk the settings in the same way as a D-pad.
 for(let i=0;i<10 && await page.evaluate(()=>document.activeElement.id!=='country');i++)await page.keyboard.press('ArrowDown');
 assert.equal(await page.evaluate(()=>document.activeElement.id),'country');
 await page.keyboard.press('Enter');assert.ok(await page.locator('.remote-picker').isVisible());
 const before=await page.evaluate(()=>document.activeElement.dataset.value);
 await page.keyboard.press('ArrowDown');const after=await page.evaluate(()=>document.activeElement.dataset.value);assert.notEqual(before,after);
 await page.keyboard.press('Enter');assert.equal(await page.locator('#country').inputValue(),after);assert.equal(await page.locator('.remote-picker').count(),0);
 await page.keyboard.press('Escape');assert.ok(!await page.locator('#settings').isVisible());
 assert.equal(await page.evaluate(()=>document.activeElement.id),'menuOpen');
 assert.deepEqual(errors,[]);await page.screenshot({path:'artifacts/tv-remote.png'});console.log('TV directional navigation passed');
 }finally{await browser.close()}
}

// Pacific aliases: edge request may correct country, but never a manual/city URL.
for(const timezoneId of ['America/Los_Angeles','America/Phoenix']){
 const browser=await chromium.launch();
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},timezoneId,locale:'en-US'});
 await page.route('**/api/location',route=>route.fulfill({json:{country:'CA',timezone:'America/Vancouver',city:'Vancouver'}}));
 await page.goto('http://127.0.0.1:8080/');
 await page.waitForFunction(()=>document.querySelector('#place').textContent==='Vancouver, Canada');
 await page.locator('#menuOpen').click();
 await page.locator('#city').selectOption('victoria');await page.locator('#done').click();
 await page.reload();await page.waitForFunction(()=>document.querySelector('#place').textContent==='Victoria, Canada');
 await page.locator('#menuOpen').click();await page.locator('#quick button').first().click();await page.locator('#done').click();
 await page.waitForFunction(()=>document.querySelector('#place').textContent==='Vancouver, Canada');
 await page.goto('http://127.0.0.1:8080/new-year/usa/new-york/');
 await page.waitForFunction(()=>document.querySelector('#place').textContent==='New York, United States');
 if(timezoneId==='America/Phoenix'){
 const arizona=await browser.newPage({timezoneId,locale:'en-CA'});
 await arizona.route('**/api/location',route=>route.fulfill({json:{country:'US',timezone:'America/Phoenix',city:'Phoenix'}}));
 await arizona.goto('http://127.0.0.1:8080/');
 await arizona.waitForFunction(()=>document.querySelector('#place').textContent==='Phoenix, United States');
 }
 console.log(timezoneId+' Canada Pacific auto-detection and manual override passed');
 }finally{await browser.close()}
}

// Small phone / in-app browser: root must never have either scrollbar.
// Test 2 favorites, long translated labels, 3/4 timer units and custom scale.
{
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage({viewport:{width:390,height:668},isMobile:true,hasTouch:true,deviceScaleFactor:2,timezoneId:'America/Vancouver',locale:'en-US'});
  await page.addInitScript(()=>{
   localStorage.setItem('midnight.favorites',JSON.stringify([{cc:'CA',z:'America/Vancouver',city:'vancouver',scene:'auto'},{cc:'UA',z:'Europe/Kyiv',city:'kyiv',scene:'auto'}]));
  });
  await page.clock.install({time:new Date('2026-12-31T19:26:00Z')});
  await page.route('**/api/location',route=>route.fulfill({json:{country:'CA',timezone:'America/Vancouver',city:'Vancouver'}}));
  await page.goto('http://127.0.0.1:8080/');
  await page.waitForFunction(()=>document.querySelector('#favoriteDock').childElementCount===2);
  async function fit(label){
   await page.waitForFunction(()=>Math.abs(document.body.clientHeight-(window.visualViewport?.height||innerHeight))<=1);
   const dims=await page.evaluate(()=>{
    const root=document.scrollingElement,v=window.visualViewport;
    const vw=v?.width||innerWidth,vh=v?.height||innerHeight;
    const visible=['.top','#langDock','#menuOpen','#favoriteDock','#heading','#year','#timer','#local','footer'].map(s=>{const el=document.querySelector(s),r=el.getBoundingClientRect();return {s,left:r.left,right:r.right,top:r.top,bottom:r.bottom,hidden:el.hidden}});
    const digits=[...document.querySelectorAll('.timer .unit:not([hidden]) > span')].map(e=>e.getBoundingClientRect()).map(r=>({left:r.left,right:r.right}));
    window.scrollTo(9999,9999);
    return {vw,vh,width:root.scrollWidth,clientWidth:root.clientWidth,height:root.scrollHeight,clientHeight:root.clientHeight,x:scrollX,y:scrollY,visible,digits};
   });
   assert.ok(dims.width<=dims.clientWidth+1&&dims.height<=dims.clientHeight+1&&dims.x===0&&dims.y===0,label+' root overflow '+JSON.stringify(dims));
   for(const r of dims.visible.filter(r=>!r.hidden))assert.ok(r.left>=-1&&r.right<=dims.vw+1&&r.top>=-1&&r.bottom<=dims.vh+1,label+' clipped '+JSON.stringify(r));
   for(const r of dims.digits)assert.ok(r.left>=-1&&r.right<=dims.vw+1,label+' clipped timer digits '+JSON.stringify(r));
   const dock=dims.visible.find(r=>r.s==='#favoriteDock'),heading=dims.visible.find(r=>r.s==='#heading');
   assert.ok(dock.bottom<=heading.top+1,label+' favorites overlap heading');
   assert.ok(dims.visible.find(r=>r.s==='#langDock').right<=dims.visible.find(r=>r.s==='#menuOpen').left+1,label+' language overlaps menu');
  }
  for(const [width,height] of [[390,668],[360,600],[320,480],[430,780],[740,360]]){
   await page.setViewportSize({width,height});await fit(width+'x'+height);
  }
  await page.setViewportSize({width:320,height:500});
  assert.equal(await page.locator('#lang option').count(),7);
  for(const [lang,heading,wish,term,cc,volume,title,appearance] of [
   ['fr','Compte à rebours du Nouvel An','Bonne année !','Allemagne','DE','Volume','Paramètres','Apparence'],
   ['de','Neujahrs-Countdown','Frohes neues Jahr!','Österreich','AT','Lautstärke','Einstellungen','Darstellung'],
   ['es','Cuenta atrás para Año Nuevo','¡Feliz Año Nuevo!','España','ES','Volumen','Ajustes','Apariencia']
  ]){
   await page.locator('#lang').selectOption(lang);
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   assert.equal(await page.locator('#langCode').textContent(),lang.toUpperCase());
   assert.equal(await page.locator('#heading').textContent(),heading);
   assert.equal(await page.locator('#wish').textContent(),wish);
   assert.match(await page.locator('#place').textContent(),/Vancouver/);
   await fit(lang+' compact');
   await page.locator('#menuOpen').click();
   assert.equal(await page.locator('#settingsTitle').textContent(),title);
   assert.equal(await page.locator('label[for="soundVolume"]').textContent(),volume);
   assert.equal(await page.locator('#fireworksChoice').evaluate(e=>e.closest('.section').querySelector('h3').textContent),appearance);
   await page.locator('#countrySearch').fill(term);
   assert.ok(await page.locator('#countryResults button[data-country="'+cc+'"]').isVisible());
   await page.locator('#done').click();
   await fit(lang+' settings close');
  }
  await page.locator('#lang').selectOption('hr');
  assert.equal(await page.locator('#langCode').textContent(),'HR');
  await page.locator('#menuOpen').click();
  await page.locator('#timerScale').fill('140');
  await page.locator('#done').click();await fit('320x500 Croatian 140%');
  // January 2 has a three-digit day counter until next New Year.
  await page.clock.setSystemTime(new Date('2027-01-02T20:00:00Z'));await page.clock.fastForward(500);
  await page.waitForFunction(()=>!document.querySelector('#daysUnit').hidden);
  await fit('320x500 four units 140%');
  await page.screenshot({path:'artifacts/mobile-compact-no-scroll.png'});
  await page.locator('#menuOpen').click();
  assert.ok(await page.locator('#settings').evaluate(el=>el.scrollHeight>el.clientHeight&&el.scrollWidth<=el.clientWidth+1));
  await page.locator('#done').click();await fit('settings close');
  console.log('Mobile viewport and settings scroll regression passed');
 }finally{await browser.close()}
}
