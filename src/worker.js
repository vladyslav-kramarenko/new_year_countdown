// Only this endpoint reads Cloudflare's approximate network location.
// No IP address, coordinates, external lookups, cookies, logging or storage.
export function coarseLocation(cf={}){
 const country=typeof cf.country==='string'&&/^[A-Z]{2}$/.test(cf.country)?cf.country:null;
 const timezone=typeof cf.timezone==='string'&&/^[A-Za-z0-9_+\/-]{1,96}$/.test(cf.timezone)?cf.timezone:null;
 const city=typeof cf.city==='string'?cf.city.slice(0,100):null;
 return {country,timezone,city};
}
export default {async fetch(request,env){
 if(new URL(request.url).pathname!=='/api/location')return env.ASSETS.fetch(request);
 if(request.method!=='GET')return new Response(null,{status:405,headers:{Allow:'GET'}});
 return Response.json(coarseLocation(request.cf),{headers:{'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow'}});
}};
