import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('every canonical route has static city-specific rich social metadata and seven language options',()=>{
 const sitemap=readFileSync('public/sitemap.xml','utf8');
 const paths=[...sitemap.matchAll(/<loc>https:\/\/bigmoment\.app([^<]*)<\/loc>/g)].map(m=>m[1]);
 assert.ok(paths.length>=25);
 for(const path of paths){
  const markup=readFileSync('public'+path+'index.html','utf8');
  const meta=Object.fromEntries([...markup.matchAll(/<meta (?:property|name)="([^"]+)" content="([^"]*)">/g)].map(m=>[m[1],m[2]]));
  const scene=markup.match(/data-page-scene="([^"]+)"/)?.[1]||'world';
  assert.equal(meta['og:url'],'https://bigmoment.app'+path,path);
  assert.equal(meta['og:site_name'],'BigMoment');
  assert.ok(meta['og:locale']&&meta['og:image:alt']&&meta['og:title']&&meta['og:description']);
  assert.equal(meta['og:image'],'https://bigmoment.app/images/social/'+scene+'.jpg');
  assert.equal(meta['og:image:secure_url'],meta['og:image']);
  assert.equal(meta['og:image:width'],'1200');assert.equal(meta['og:image:height'],'630');assert.equal(meta['og:image:type'],'image/jpeg');
  assert.equal(meta['twitter:card'],'summary_large_image');
  for(const key of ['title','description','image','image:alt'])assert.equal(meta['twitter:'+key],meta['og:'+key]);
  const bytes=readFileSync('public/images/social/'+scene+'.jpg');
  assert.equal(bytes.readUInt16BE(0),0xffd8);assert.ok(bytes.length<500000);
  const options=[...markup.match(/<select id="lang">([\s\S]*?)<\/select>/)[1].matchAll(/value="([^"]+)"/g)].map(m=>m[1]);
  assert.deepEqual(options.sort(),['de','en','es','fr','hr','ru','uk']);
 }
});
