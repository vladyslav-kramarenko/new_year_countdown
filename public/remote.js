// Directional navigation for TVs and ordinary keyboard users. Native text/range
// editing is preserved; lists get an explicit OK-to-open picker in remote mode.
const focusable='button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),[tabindex="0"]';
const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
const visible=e=>!e.closest('[hidden]')&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';
const controls=root=>Array.from(root.querySelectorAll(focusable)).filter(visible);
export function destination(rect, candidates, direction){
 const [dx,dy]=directions[direction];const x=(rect.left+rect.right)/2,y=(rect.top+rect.bottom)/2;
 let best=null,score=Infinity;
 for(const c of candidates){const r=c.rect,sx=(r.left+r.right)/2-x,sy=(r.top+r.bottom)/2-y;
  const forward=sx*dx+sy*dy,across=Math.abs(sx*dy-sy*dx);if(forward<4)continue;
  const overlap=dx?Math.min(rect.bottom,r.bottom)-Math.max(rect.top,r.top):Math.min(rect.right,r.right)-Math.max(rect.left,r.left);
  const s=forward+across*(overlap>0?.32:2.6)+(overlap>0?0:50);if(s<score){best=c.element;score=s}
 }return best;
}
export function setupRemote({dialog,menu,closeMenu,language}){
 let remote=/SmartTV|SMART-TV|Tizen|Web0S|WebOS|HbbTV|NetCast|Viera|BRAVIA|AFT[A-Z0-9]|GoogleTV|Android TV/i.test(navigator.userAgent);
 let picker=null,source=null;
 const words={en:['Choose','Back'],uk:['Вибрати','Назад'],ru:['Выбрать','Назад'],hr:['Odaberi','Natrag']};
 function focus(e){if(!e)return;e.focus({preventScroll:true});e.scrollIntoView({block:'nearest',inline:'nearest',behavior:'auto'})}
 function changeMode(value){remote=value;document.body.classList.toggle('remote-navigation',value)}
 function hidePicker(){if(!picker)return;const s=source;picker.remove();picker=source=null;focus(s)}
 function showPicker(select){
  hidePicker();source=select;const t=words[language()]||words.en;
  picker=document.createElement('div');picker.className='remote-picker';picker.setAttribute('role','dialog');picker.setAttribute('aria-modal','true');
  const head=document.createElement('div');head.className='remote-picker-head';const title=document.createElement('h2');title.textContent=(select.labels?.[0]?.textContent||t[0]).trim();picker.setAttribute('aria-label',title.textContent);
  const back=document.createElement('button');back.type='button';back.textContent='‹ '+t[1];back.onclick=hidePicker;head.append(title,back);picker.append(head);
  const list=document.createElement('div');list.className='remote-picker-list';picker.append(list);
  let selected=null;for(const option of select.options){if(option.disabled)continue;const b=document.createElement('button');b.type='button';b.textContent=option.textContent;b.dataset.value=option.value;b.setAttribute('aria-pressed',String(option.selected));if(option.selected)selected=b;
   b.onclick=()=>{const value=option.value;hidePicker();if(select.value!==value){select.value=value;select.dispatchEvent(new Event('input',{bubbles:true}));select.dispatchEvent(new Event('change',{bubbles:true}))}focus(select)};list.append(b)}
  (dialog.open?dialog:document.body).append(picker);focus(selected||back);
 }
 dialog.addEventListener('close',hidePicker);
 document.addEventListener('pointerdown',()=>{if(!/SmartTV|SMART-TV|Tizen|Web0S|WebOS|HbbTV|NetCast|BRAVIA|GoogleTV|Android TV/i.test(navigator.userAgent))changeMode(false)});
 document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey)return;
  const key=({37:'ArrowLeft',38:'ArrowUp',39:'ArrowRight',40:'ArrowDown',13:'Enter',10009:'Escape',461:'Escape'})[e.keyCode]||e.key;
  if(key==='Escape'||key==='Back'||key==='GoBack'||key==='BrowserBack'){if(picker){e.preventDefault();e.stopPropagation();hidePicker()}else if(dialog.open){e.preventDefault();e.stopPropagation();closeMenu()}return}
  if(key==='Enter'&&remote&&document.activeElement?.tagName==='SELECT'&&(dialog.open||document.activeElement.id==='lang')){e.preventDefault();showPicker(document.activeElement);return}
  if(!directions[key])return;
  changeMode(true);
  const root=picker|| (dialog.open?dialog:document.body);let active=document.activeElement;
  const elements=controls(root).filter(el=>dialog.open||!dialog.contains(el));
  if(!elements.includes(active)){e.preventDefault();focus(dialog.open?elements[0]:menu);return}
  if(active instanceof HTMLInputElement&&['text','search','range','number','email','url','tel','password'].includes(active.type)&&(key==='ArrowLeft'||key==='ArrowRight'))return;
  if(dialog.open&&['ArrowUp','ArrowDown'].includes(key)){const idx=elements.indexOf(active),next=elements[idx+(key==='ArrowDown'?1:-1)];e.preventDefault();focus(next);return}
  const next=destination(active.getBoundingClientRect(),elements.filter(el=>el!==active).map(element=>({element,rect:element.getBoundingClientRect()})),key);
  e.preventDefault();focus(next);
 });
 changeMode(remote);if(remote)focus(menu);
 return {restorePicker:hidePicker};
}
