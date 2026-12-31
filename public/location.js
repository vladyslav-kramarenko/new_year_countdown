import {zones} from './zones.js';
import {citiesFor,cityForZone} from './cities.js';
const aliases={'Europe/Kiev':'Europe/Kyiv','Canada/Pacific':'America/Vancouver','Canada/Eastern':'America/Toronto','Canada/Mountain':'America/Edmonton','Canada/Central':'America/Winnipeg','Canada/Atlantic':'America/Halifax','Canada/Newfoundland':'America/St_Johns','US/Pacific':'America/Los_Angeles','US/Eastern':'America/New_York','US/Mountain':'America/Denver','US/Arizona':'America/Phoenix','US/Central':'America/Chicago'};
const canonical=z=>{try{return new Intl.DateTimeFormat('en',{timeZone:z}).resolvedOptions().timeZone}catch{return z}};
const normalize=z=>aliases[z]||z;
export function findZone(raw,country){
 if(!raw)return null;const guess=normalize(raw);
 const groups=country&&zones[country]?[[country,zones[country]]]:Object.entries(zones);
 const records=groups.flatMap(([cc,zs])=>zs.map(z=>[z,cc]));
 return records.find(([z])=>z===guess)||records.find(([z])=>canonical(z)===canonical(guess))||null;
}
const canadaPeers={
 'America/Los_Angeles':['America/Vancouver','America/Whitehorse','America/Dawson'],
 // Some devices use Arizona's fixed UTC-7 for western Canadian time zones.
 'America/Phoenix':['America/Vancouver','America/Whitehorse','America/Dawson','America/Creston','America/Dawson_Creek','America/Fort_Nelson'],
 'America/Denver':['America/Edmonton','America/Cambridge_Bay','America/Inuvik','America/Yellowknife'],
 'America/Chicago':['America/Winnipeg','America/Regina','America/Rankin_Inlet','America/Resolute','America/Swift_Current'],
 'America/New_York':['America/Toronto','America/Iqaluit','America/Atikokan']
};
const simplify=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'');
function cityIn([zone,cc],geo){
 if(geo&&geo.country===cc&&geo.city){const needle=simplify(geo.city);const found=citiesFor(cc).find(c=>c.zone===zone&&[c.id,...Object.values(c.names)].some(n=>simplify(n)===needle));if(found)return found}
 return cityForZone(cc,zone);
}
// Edge location is approximate. Preserve a specific browser timezone unless
// a known Canadian/US ambiguity or country-consistent edge location resolves it.
export function detectCity(device,locale,geo=null){
 const browser=findZone(device),edge=geo?.country&&geo?.timezone?findZone(geo.timezone,geo.country):null;
 const preferred=/(?:-|_)CA(?:-|_|$)/i.test(String(locale||''));
 const peers=browser?.[1]==='US'?canadaPeers[browser[0]]:null;
 if(edge){
  if(!browser)return cityIn(edge,geo);
  if(edge[1]===browser[1]&&edge[0]===browser[0])return cityIn(edge,geo);
  if(peers&&edge[1]==='CA'&&peers.includes(edge[0]))return cityIn(edge,geo);
  return cityIn(browser);
 }
 if(peers&&(geo?.country==='CA'||(!geo?.country&&preferred)))return cityIn([peers[0],'CA'],geo);
 if(browser)return cityIn(browser);
 return cityForZone('CA','America/Vancouver');
}
