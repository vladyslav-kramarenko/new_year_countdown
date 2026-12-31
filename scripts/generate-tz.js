// Generate a browser-independent snapshot from Node's installed ICU/IANA tzdb.
import {writeFileSync} from 'node:fs';import {zones} from '../public/zones.js';
const start=Date.UTC(2026,0,1),end=Date.UTC(2031,0,1),day=86400000;const data={};
for(const zone of new Set(Object.values(zones).flat())){
  let f;try{f=new Intl.DateTimeFormat('en-GB',{timeZone:zone,timeZoneName:'longOffset'});}catch{continue}
  function offset(t){const s=f.formatToParts(t).find(p=>p.type==='timeZoneName').value;if(s==='GMT')return 0;const m=s.match(/GMT([+-])(\d+):(\d+)/);if(!m)throw Error(zone+' '+s);return (m[1]==='-'?-1:1)*(+m[2]*60 + +m[3])}
  let prev=offset(start),arr=[prev];for(let t=start+day;t<=end;t+=day){const next=offset(t);if(next!==prev){let l=t-day,r=t;while(r-l>60000){let mid=Math.floor((l+r)/120000)*60000;if(offset(mid)===prev)l=mid;else r=mid}arr.push(Math.round((r-start)/60000),next);prev=next;}}data[zone]=arr;
}
writeFileSync('public/tz-snapshot.js',`// IANA timezone snapshot ${process.versions.tz}; generated using Node ICU. [initial offset minutes, transition UTC minutes from start, new offset, ...]\nexport const version=${JSON.stringify(process.versions.tz)},start=${start},end=${end};\nexport const offsets=${JSON.stringify(data)};\n`);console.log(process.versions.tz,Object.keys(data).length);
