import { start, end, offsets } from './tz-snapshot.js';
const formatters = new Map();
const BC_START = Date.UTC(2026, 2, 8, 10); // Pacific Time becomes permanent UTC−7 (BC government, March 2 2026).
export function civilParts(ms, zone) {
  if (['America/Vancouver','Canada/Pacific'].includes(zone) && ms >= BC_START) {
    const d = new Date(ms - 7 * 3600000);
    return { year:d.getUTCFullYear(), month:d.getUTCMonth()+1, day:d.getUTCDate(), hour:d.getUTCHours(), minute:d.getUTCMinutes(), second:d.getUTCSeconds() };
  }
  const transitions=offsets[zone];
  if (transitions && ms>=start && ms<end) {
    const minute=(ms-start)/60000;
    let offset=transitions[0];
    for(let i=1;i<transitions.length&&minute>=transitions[i];i+=2)offset=transitions[i+1];
    const d=new Date(ms+offset*60000);
    return {year:d.getUTCFullYear(),month:d.getUTCMonth()+1,day:d.getUTCDate(),hour:d.getUTCHours(),minute:d.getUTCMinutes(),second:d.getUTCSeconds()};
  }
  if (!formatters.has(zone)) formatters.set(zone, new Intl.DateTimeFormat('en-GB', {timeZone:zone,calendar:'gregory',numberingSystem:'latn',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric',hourCycle:'h23'}));
  return Object.fromEntries(formatters.get(zone).formatToParts(ms).filter(p=>p.type!=='literal').map(p=>[p.type,Number(p.value)]));
}
function civilUTC(p) { return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second); }
export function midnightUTC(year, zone) {
  const wall = Date.UTC(year,0,1), guess = wall;
  let candidate = guess;
  for (let i=0;i<5;i++) { const offset = wall - civilUTC(civilParts(candidate,zone)); if (!offset) return candidate; candidate+=offset; }
  return candidate;
}
export function stateAt(ms, zone) {
  const local=civilParts(ms,zone), boundary=midnightUTC(local.year,zone);
  const celebrating=local.month===1&&local.day===1;
  const year=celebrating?local.year:local.year+1;
  const target=celebrating?boundary:midnightUTC(year,zone);
  return { year,target,celebrating,local,remaining:Math.max(0,Math.ceil((target-ms)/1000)) };
}
export function splitSeconds(seconds) {
  let s=Math.max(0,Math.ceil(seconds));return {days:Math.floor(s/86400),hours:Math.floor(s/3600)%24,minutes:Math.floor(s/60)%60,seconds:s%60};
}
export function offsetLabel(ms, zone) {
  const min=Math.round((civilUTC(civilParts(ms,zone))-Math.floor(ms/1000)*1000)/60000);
  return 'UTC'+(min<0?'−':'+')+String(Math.floor(Math.abs(min)/60))+':'+String(Math.abs(min)%60).padStart(2,'0');
}
