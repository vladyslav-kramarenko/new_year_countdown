import {existsSync,readFileSync} from 'node:fs';import assert from 'node:assert/strict';
for(const p of ['index.html','new-year/index.html','_redirects','style.css','app.js','i18n.js','cities.js','events.js','remote.js','location.js','sound-presets.js','audio/navy.mp3','audio/synth.mp3','audio/lofi.mp3','audio/orchestral.mp3','country-search.js','recording.js','time.js','zones.js','tz-snapshot.js','scene.webp','vancouver.webp','kyiv.webp','zagreb.webp','robots.txt','sitemap.xml','404.html','favicon.svg','images/panoramas/kyiv.jpeg','images/panoramas/kharkiv.jpeg','images/panoramas/zagreb.jpeg','images/panoramas/vancouver.jpeg','images/panoramas/universal.jpeg','images/panoramas/toronto.jpeg','images/panoramas/new-york.jpeg','images/panoramas/rome-portrait.jpg','images/panoramas/rome-landscape.jpg','images/panoramas/prague-portrait.jpg','images/panoramas/prague-landscape.jpg'])assert.ok(existsSync('public/'+p),p+' missing');
const html=readFileSync('public/index.html','utf8');assert.match(html,/rel="canonical" href="https:\/\/bigmoment\.app\/"/);assert.match(html,/name="description"/);assert.ok(readFileSync('public/scene.webp').length<1024*1024);console.log('Static asset validation passed');


const sitemap=readFileSync('public/sitemap.xml','utf8');
const paths=[...sitemap.matchAll(/<loc>https:\/\/bigmoment\.app([^<]*)<\/loc>/g)].map(m=>m[1]);
assert.equal(paths.length,new Set(paths).size);
assert.ok(paths.includes('/')&&paths.includes('/new-year/'));
for(const path of paths){
 const html=readFileSync('public'+path+'index.html','utf8');
 assert.ok(html.includes('rel="canonical" href="https://bigmoment.app'+path+'"'),path+' canonical');
 if(path!=='/')assert.ok(path.startsWith('/new-year/'),path+' outside event namespace');
}
const redirects=readFileSync('public/_redirects','utf8');
for(const path of paths.filter(p=>p.startsWith('/new-year/')&&p!=='/new-year/')){
 const old=path.slice('/new-year'.length);
 assert.ok(redirects.includes(old+' '+path+' 301'),old+' redirect missing');
}
console.log('Event routes, canonical URLs and migration mapping passed');

const worker=JSON.parse(readFileSync('wrangler.jsonc','utf8'));assert.equal(worker.main,'./src/worker.js');assert.deepEqual(worker.assets.run_worker_first,['/api/location']);assert.equal(worker.assets.not_found_handling,'404-page');assert.ok(existsSync('src/worker.js'));
