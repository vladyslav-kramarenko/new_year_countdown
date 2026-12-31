export const defaults=Object.freeze({version:1,theme:'classic',scale:100,greeting:'',scene:'auto',fireworks:'festive'});
export function normalize(value){
 if(!value||typeof value!=='object'||value.version!==1)throw new Error('Unsupported preferences version');
 return {version:1,fireworks:['off','manual','relaxed','festive','grand'].includes(value.fireworks)?value.fireworks:'festive',theme:['classic','winter','party','minimal'].includes(value.theme)?value.theme:'classic',scale:Number.isFinite(value.scale)?Math.max(60,Math.min(140,value.scale)):100,greeting:typeof value.greeting==='string'?value.greeting.slice(0,120):'',scene:['auto','vancouver','toronto','new-york','rome','prague','kyiv','kharkiv','paris','vienna','krakow','madrid','london','canada','usa','israel','russia','zagreb','world'].includes(value.scene)?value.scene:'auto'};
}
export function load(storage){try{return normalize(JSON.parse(storage.getItem('midnight.preferences')))}catch{return {...defaults}}}
export function persist(storage,value){storage.setItem('midnight.preferences',JSON.stringify(normalize(value)))}

