// Private browser storage for a user-supplied midnight recording. No network calls.
export const maxRecordingBytes=50*1024*1024;
export function validateRecording(file){
 if(!file||!Number.isFinite(file.size)||file.size<=0||file.size>maxRecordingBytes)throw new Error('size');
 return file;
}
const dbName='midnight-recording';
function openDatabase(){
 return new Promise((resolve,reject)=>{
  if(!globalThis.indexedDB){reject(new Error('storage unavailable'));return}
  const request=indexedDB.open(dbName,1);
  request.onupgradeneeded=()=>request.result.createObjectStore('audio');
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(request.error);
  request.onblocked=()=>reject(new Error('storage blocked'));
 });
}
async function operation(mode,action){
 const db=await openDatabase();
 try{
  return await new Promise((resolve,reject)=>{
   const tx=db.transaction('audio',mode),request=action(tx.objectStore('audio'));
   tx.oncomplete=()=>resolve(request.result);
   tx.onerror=()=>reject(tx.error);
   tx.onabort=()=>reject(tx.error||new Error('aborted'));
  });
 }finally{db.close()}
}
export const readRecording=()=>operation('readonly',store=>store.get('midnight'));
export const writeRecording=(blob,name)=>operation('readwrite',store=>store.put({blob,name},'midnight'));
export const removeRecording=()=>operation('readwrite',store=>store.delete('midnight'));
