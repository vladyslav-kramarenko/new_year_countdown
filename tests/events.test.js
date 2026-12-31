import test from 'node:test';
import assert from 'node:assert/strict';
import {eventForRoute,nearestEvent} from '../public/events.js';
const now=Date.parse('2026-12-31T20:00:00Z');
test('homepage chooses the nearest published event; New Year is currently available',()=>{
 assert.equal(nearestEvent(now,'America/Vancouver').event.id,'new-year');
 const catalog=[{id:'later',stateAt:()=>({target:now+3000,celebrating:false})},{id:'earlier',stateAt:()=>({target:now+1000,celebrating:false})}];
 assert.equal(nearestEvent(now,'America/Vancouver',catalog).event.id,'earlier');
 assert.equal(eventForRoute(now,'America/Vancouver','later',catalog).event.id,'later');
});
test('celebration stays visible at the event finish',()=>{
 const result=nearestEvent(Date.parse('2027-01-01T07:00:00Z'),'America/Vancouver');
 assert.equal(result.event.id,'new-year');assert.ok(result.state.celebrating);
});
