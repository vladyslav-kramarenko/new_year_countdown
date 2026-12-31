import test from 'node:test';
import assert from 'node:assert/strict';
import { zones } from '../public/zones.js';
import { cityCatalog, citiesFor, cityById, cityBySlug, cityForZone, restoreCity, cityLink, cityLabel } from '../public/cities.js';
import { stateAt } from '../public/time.js';
import { normalize, defaults } from '../public/preferences.js';

test('city catalog preserves every country and time zone, with unique city IDs per country',()=>{
 for(const [cc,zs] of Object.entries(zones)){
  const cs=citiesFor(cc);
  assert.ok(cs.length,cc);
  assert.equal(new Set(cs.map(c=>c.id)).size,cs.length,cc);
  assert.ok(cs.every(c=>c.cc===cc&&zs.includes(c.zone)),cc);
  for(const zone of zs)assert.ok(cityForZone(cc,zone),cc+' '+zone);
 }
 assert.equal(Object.keys(cityCatalog).length,Object.keys(zones).length);
});
test('Ukraine: city identity, localized names, distinct artwork, shared midnight',()=>{
 const kyiv=cityById('UA','kyiv'), kharkiv=cityById('UA','kharkiv');
 assert.notEqual(kyiv.id,kharkiv.id);assert.equal(kyiv.zone,kharkiv.zone);
 assert.equal(kyiv.scene,'kyiv');assert.equal(kharkiv.scene,'kharkiv');
 assert.equal(cityLabel(kharkiv,'uk'),'Харків');
 assert.equal(cityLabel(kharkiv,'ru'),'Харьков');
 for(const id of ['lviv','odesa','dnipro','zaporizhzhia'])assert.equal(cityById('UA',id).zone,'Europe/Kyiv');
 assert.equal(cityById('UA','odesa').scene,'world');
 const t=Date.parse('2026-12-31T20:00:00Z');assert.equal(stateAt(t,kyiv.zone).target,stateAt(t,kharkiv.zone).target);
});
test('Canada: Vancouver/Victoria and Toronto/Ottawa are independent within shared TZs',()=>{
 const vancouver=cityById('CA','vancouver'),victoria=cityById('CA','victoria');
 assert.notEqual(vancouver.id,victoria.id);assert.equal(vancouver.zone,victoria.zone);
 assert.equal(vancouver.scene,'vancouver');assert.equal(victoria.scene,'canada');
 assert.equal(cityById('CA','toronto').zone,cityById('CA','ottawa').zone);
 assert.equal(cityById('CA','toronto').scene,'toronto');
 assert.equal(cityById('CA','calgary').zone,cityById('CA','edmonton').zone);
});
test('city link retains city and timezone; legacy timezone lookup stays operational',()=>{
 const c=cityById('UA','kharkiv'),url=cityLink('https://bigmoment.app',c,'uk');
 assert.equal(url.searchParams.get('city'),'kharkiv');
 assert.equal(url.searchParams.get('tz'),'Europe/Kyiv');
 assert.equal(url.searchParams.get('country'),'UA');
 assert.equal(restoreCity('UA','Europe/Kyiv','kharkiv'),c);
 assert.equal(cityForZone('UA','Europe/Kyiv').id,'kyiv');
 assert.equal(restoreCity('UA','Europe/Kyiv','unknown').id,'kyiv');
 assert.equal(cityBySlug('kharkiv','Europe/Kyiv'),c);
});
test('new city panoramas can be selected manually without changing time zone',()=>{
 for(const [cc,id] of [['IT','rome'],['CZ','prague'],['US','new-york'],['CA','toronto']]){
  assert.equal(cityById(cc,id).scene,id);
  assert.equal(normalize({...defaults,scene:id}).scene,id);
 }
});
