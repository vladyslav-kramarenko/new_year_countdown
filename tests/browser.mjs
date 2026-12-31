import { chromium, firefox } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
await mkdir('artifacts', {recursive:true});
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
 assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://newyear.kramarenko.info/');
 assert.ok(await page.locator('meta[name=description]').getAttribute('content'));
 await page.screenshot({path:'artifacts/'+name+'.png'});
 await page.locator('#menuOpen').click();
 await page.locator('#country').selectOption('UA');
 await page.locator('#lang').selectOption('uk');
 assert.equal(await page.locator('html').getAttribute('lang'),'uk');
 assert.match(page.url(),/Europe%2FKyiv/);
 await page.locator('#done').click();
 assert.equal(await page.locator('#heading').textContent(),'До Нового року');
 await page.reload();
 await page.waitForFunction(()=>document.documentElement.lang==='uk');
 await page.locator('#menuOpen').click();
 await page.locator('#demo').click();
 await page.clock.fastForward(11000);
 assert.ok(await page.locator('#wish').isVisible());
 await page.clock.fastForward(33000);
 assert.ok(await page.locator('#timer').isVisible());
 assert.deepEqual(errors,[]);
 console.log(name+' passed');
 } finally {await browser.close();}
}
