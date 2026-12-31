// An event provides a time-zone-aware state function. The homepage selects
// among available events; a dedicated event URL always selects that event.
import { stateAt } from './time.js';
export const events=Object.freeze([
 Object.freeze({id:'new-year',path:'/new-year/',stateAt})
]);
export function eventById(id,catalog=events){return catalog.find(event=>event.id===id)}
export function nearestEvent(now,zone,catalog=events){
 const evaluated=catalog.map(event=>({event,state:event.stateAt(now,zone)}));
 // Keep an event's defined celebration visible on its celebration day.
 const celebrating=evaluated.filter(x=>x.state.celebrating).sort((a,b)=>b.state.target-a.state.target);
 if(celebrating.length)return celebrating[0];
 return evaluated.filter(x=>x.state.target>=now).sort((a,b)=>a.state.target-b.state.target)[0]||null;
}
export function eventForRoute(now,zone,eventId,catalog=events){
 const event=eventById(eventId,catalog);
 return event?{event,state:event.stateAt(now,zone)}:nearestEvent(now,zone,catalog);
}
