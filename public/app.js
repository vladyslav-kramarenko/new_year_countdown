import { defaults, normalize, load, persist } from './preferences.js';
import { zones } from './zones.js';
import { countrySearch } from './country-search.js';
import { validateRecording, readRecording, writeRecording, removeRecording } from './recording.js';
import { citiesFor, cityById, cityBySlug, cityForZone, cityLabel, restoreCity, cityLink } from './cities.js';
import { civilParts, splitSeconds, offsetLabel } from './time.js';
import { eventForRoute } from './events.js';
import { setupRemote } from './remote.js';
import { detectCity, findZone } from './location.js';
import { presets, validPreset, schedulePreset, makePresetWave } from './sound-presets.js';
const $=id=>document.getElementById(id);
const translations={
 en:{brand:'MIDNIGHT',heading:'New Year Countdown',days:'Days',hours:'Hours',minutes:'Minutes',seconds:'Seconds',wish:'Happy New Year!',footer:'ONE WORLD · MANY MIDNIGHTS',settingsEyebrow:'Make it yours',settings:'Settings',location:'Location',country:'Country',city:'City',language:'Language',display:'Display',animation:'Fireworks & atmosphere',sound:'Midnight sound',fullscreen:'Enter full screen',exit:'Exit full screen',demo:'Rehearse midnight',share:'Copy countdown link',done:'Done',now:'Local time',demoLabel:'Midnight rehearsal',copied:'Link copied',copyFail:'Copy the link from your address bar.',fullFail:'Full screen is unavailable in this browser. Try your browser or TV’s full-screen mode.',local:'My time zone',open:'Open settings',close:'Close settings',soundFail:'Sound could not be enabled.',fallback:'If your device clock is incorrect, the countdown may be inaccurate.'},
 uk:{brand:'ПІВНІЧ',heading:'До Нового року',days:'Дні',hours:'Години',minutes:'Хвилини',seconds:'Секунди',wish:'З Новим роком!',footer:'ОДИН СВІТ · БАГАТО ПІВНОЧЕЙ',settingsEyebrow:'Налаштуй свято',settings:'Налаштування',location:'Місце',country:'Країна',city:'Місто',language:'Мова',display:'Екран',animation:'Феєрверки та атмосфера',sound:'Звук опівночі',fullscreen:'На весь екран',exit:'Вийти з повноекранного режиму',demo:'Репетиція опівночі',share:'Копіювати посилання',done:'Готово',now:'Місцевий час',demoLabel:'Репетиція опівночі',copied:'Посилання скопійовано',copyFail:'Скопіюйте посилання з адресного рядка.',fullFail:'Повноекранний режим недоступний у цьому браузері.',local:'Мій часовий пояс',open:'Відкрити налаштування',close:'Закрити налаштування',soundFail:'Не вдалося увімкнути звук.'},
 hr:{brand:'PONOĆ',heading:'Odbrojavanje do Nove godine',days:'Dani',hours:'Sati',minutes:'Minute',seconds:'Sekunde',wish:'Sretna Nova godina!',footer:'JEDAN SVIJET · MNOGO PONOĆI',settingsEyebrow:'Prilagodite proslavu',settings:'Postavke',location:'Lokacija',country:'Država',city:'Grad',language:'Jezik',display:'Zaslon',animation:'Vatromet i atmosfera',sound:'Zvuk u ponoć',fullscreen:'Cijeli zaslon',exit:'Izlaz iz cijelog zaslona',demo:'Proba ponoći',share:'Kopiraj poveznicu',done:'Gotovo',now:'Lokalno vrijeme',demoLabel:'Proba ponoći',copied:'Poveznica kopirana',copyFail:'Kopirajte poveznicu iz adresne trake.',fullFail:'Cijeli zaslon nije dostupan u ovom pregledniku.',local:'Moja vremenska zona',open:'Otvori postavke',close:'Zatvori postavke',soundFail:'Zvuk nije dostupan.'},
 ru:{brand:'ПОЛНОЧЬ',heading:'До Нового года',days:'Дни',hours:'Часы',minutes:'Минуты',seconds:'Секунды',wish:'С Новым годом!',footer:'ОДИН МИР · МНОГО ПОЛУНОЧЕЙ',settingsEyebrow:'Настрой праздник',settings:'Настройки',location:'Место',country:'Страна',city:'Город',language:'Язык',display:'Экран',animation:'Фейерверки и атмосфера',sound:'Звук в полночь',fullscreen:'На весь экран',exit:'Выйти из полноэкранного режима',demo:'Репетиция полуночи',share:'Копировать ссылку',done:'Готово',now:'Местное время',demoLabel:'Репетиция полуночи',copied:'Ссылка скопирована',copyFail:'Скопируйте ссылку из адресной строки.',fullFail:'Полноэкранный режим недоступен в этом браузере.',local:'Мой часовой пояс',open:'Открыть настройки',close:'Закрыть настройки',soundFail:'Не удалось включить звук.'}
};
const cityNames={uk:{Kyiv:'Київ',Zagreb:'Загреб',Vancouver:'Ванкувер',Toronto:'Торонто',Edmonton:'Едмонтон',Winnipeg:'Вінніпег',Halifax:'Галіфакс',Regina:'Реджайна',Whitehorse:'Вайтгорс',London:'Лондон',Paris:'Париж',Sydney:'Сідней',New_York:'Нью-Йорк',Los_Angeles:'Лос-Анджелес'},ru:{Kyiv:'Киев',Zagreb:'Загреб',Vancouver:'Ванкувер',Toronto:'Торонто',Edmonton:'Эдмонтон',Winnipeg:'Виннипег',Halifax:'Галифакс',Regina:'Реджайна',Whitehorse:'Уайтхорс',London:'Лондон',Paris:'Париж',Sydney:'Сидней',New_York:'Нью-Йорк',Los_Angeles:'Лос-Анджелес'}};
const defaultCities={CA:'America/Vancouver',US:'America/New_York',AU:'Australia/Sydney',UA:'Europe/Kyiv',HR:'Europe/Zagreb',BR:'America/Sao_Paulo',RU:'Europe/Moscow',NZ:'Pacific/Auckland',MX:'America/Mexico_City',CN:'Asia/Shanghai'};
const validZone=z=>{try{civilParts(Date.now(),z);return true}catch{return false}};
function read(key){try{return localStorage.getItem('midnight.'+key)}catch{return null}}
function save(key,value){try{localStorage.setItem('midnight.'+key,value)}catch{}}
function clear(key){try{localStorage.removeItem('midnight.'+key)}catch{}}
let preferences=load(localStorage);
const query=new URLSearchParams(location.search);const device=Intl.DateTimeFormat().resolvedOptions().timeZone;
let detectedCity=detectCity(device,navigator.language),detected=[detectedCity.zone,detectedCity.cc];
const pageZone=document.body.dataset.pageZone;
const explicitLocation=query.has('city')||query.has('tz');
const savedZone=read('zone');
const requestedZone=query.get('tz')||pageZone||savedZone;
let automaticLocation=!explicitLocation&&!pageZone&&!savedZone,detectedByEdge=false;
const requestedCountry=query.get('country')||(!explicitLocation&&!pageZone?read('country'):null);
const zoneMatch=(requestedCountry&&zones[requestedCountry]?.includes(requestedZone))?[requestedZone,requestedCountry]:findZone(requestedZone);
let [zone,country]=zoneMatch||detected;
if(!validZone(zone))[zone,country]=['America/Vancouver','CA'];
const pagePath=location.pathname.split('/').filter(Boolean).filter((part,index)=>!(index===0&&part==='new-year'));
const isHome=document.body.dataset.pageMode==='home';
const pinnedEvent=document.body.dataset.event||null;
const pageCity=!explicitLocation&&pageZone&&pagePath.length===2?cityBySlug(pagePath[1],pageZone):null;
const requestedCity=query.get('city')&&(cityById(query.get('country'),query.get('city'))||cityBySlug(query.get('city'),query.get('tz')));
const savedCity=!explicitLocation&&!pageZone?restoreCity(country,zone,read('city')):null;
let selectedCity=(requestedCity&&validZone(requestedCity.zone)?requestedCity:null)||pageCity||savedCity||(automaticLocation?detectedCity:cityForZone(country,zone));
if(!selectedCity){[zone,country]=detected;selectedCity=cityForZone(country,zone)}
country=selectedCity.cc;zone=selectedCity.zone;
if(explicitLocation){delete document.body.dataset.pageScene;delete document.body.dataset.pageTitle}
if(pageCity)delete document.body.dataset.pageScene;
if(query.has('scene'))preferences=normalize({...preferences,scene:query.get('scene')});
let lang=Object.hasOwn(translations,query.get('lang'))?query.get('lang'):document.body.dataset.pageLang|| (Object.hasOwn(translations,read('language'))?read('language'):(navigator.language||'en').slice(0,2));if(!Object.hasOwn(translations,lang))lang='en';
let animate=read('motion')===null?!matchMedia('(prefers-reduced-motion: reduce)').matches:read('motion')==='true';
let demoStart=null,demoEnd=null,lastCelebration='',currentDateKey='',audio=null,sound=false,lastTick=null,wakeLock=null;
async function keepAwake(){if(!document.fullscreenElement||document.hidden||!navigator.wakeLock)return;try{wakeLock=await navigator.wakeLock.request('screen')}catch{}}
async function releaseAwake(){try{await wakeLock?.release()}catch{}wakeLock=null}
const tr=key=>translations[lang][key]||translations.en[key]||key;
function countryName(cc){try{return new Intl.DisplayNames([lang],{type:'region'}).of(cc)}catch{return cc}}
function cityName(city){const name=cityLabel(city,lang);return city.names[lang]?name:(cityNames[lang]?.[city.zone.split('/').at(-1)]||name.replace('St Johns','St. John’s').replace('Sao Paulo','São Paulo'))}
function flag(cc){return [...cc].map(c=>String.fromCodePoint(127397+c.charCodeAt(0))).join('')}
function placeName(){return `${cityName(selectedCity)}, ${countryName(country)}`}
function automaticScene(){return document.body.dataset.pageScene||selectedCity.scene}
function selectionURL(share=false){const active=eventForRoute(Date.now(),zone,pinnedEvent)?.event;return cityLink(new URL(isHome&&!share?'/':active?.path||'/new-year/',location.origin),selectedCity,lang,preferences.scene==='auto'&&document.body.dataset.pageScene?automaticScene():preferences.scene)}
function refreshTranslations(){document.documentElement.lang=lang;updateQuickSound();renderRecording();document.querySelectorAll('[data-i]').forEach(e=>e.textContent=tr(e.dataset.i));$('heading').textContent=document.body.dataset.pageTitle||tr('heading');$('brand').textContent=isHome?'BIGMOMENT':tr('brand');$('wish').textContent=preferences.greeting||tr('wish');$('footerText').textContent=tr('footer');$('demoLabel').textContent=tr('demoLabel');$('menuOpen').setAttribute('aria-label',tr('open'));$('closeMenu').setAttribute('aria-label',tr('close'));$('lang').value=lang;updateQuickLanguage();updateFull();renderCountries();renderSelection();currentDateKey='';}
const searchCopy={en:['Search countries','Type a country name','No matching countries','Matching countries'],uk:['Пошук країни','Введіть назву країни','Країн не знайдено','Знайдено країн'],ru:['Поиск страны','Введите название страны','Страны не найдены','Найдено стран'],hr:['Pretraži države','Upišite naziv države','Nema rezultata','Pronađene države']};
const searchBox=document.createElement('div');searchBox.className='country-search';
const searchInput=document.createElement('input');searchInput.type='search';searchInput.id='countrySearch';searchInput.autocomplete='off';searchInput.setAttribute('aria-controls','countryResults');
const resultBox=document.createElement('div');resultBox.id='countryResults';resultBox.className='country-results';resultBox.hidden=true;
const resultStatus=document.createElement('p');resultStatus.className='muted';resultStatus.setAttribute('role','status');resultStatus.hidden=true;
searchBox.append(searchInput,resultStatus,resultBox);$('country').before(searchBox);
let searchableCountries=[];
function renderCountryResults(){
 const [label,placeholder,empty,found]=searchCopy[lang]||searchCopy.en;
 searchInput.placeholder=placeholder;searchInput.setAttribute('aria-label',label);
 const q=searchInput.value.trim();resultBox.replaceChildren();resultBox.hidden=!q;resultStatus.hidden=!q;
 if(!q){resultStatus.textContent='';return}
 const matches=countrySearch(q,searchableCountries,lang);
 resultStatus.textContent=matches.length?`${found}: ${matches.length}`:empty;
 for(const cc of matches.slice(0,12)){
  const b=document.createElement('button');b.type='button';b.textContent=`${flag(cc)} ${countryName(cc)}`;b.dataset.country=cc;b.onclick=()=>{$('country').value=cc;$('country').dispatchEvent(new Event('change'));clearCountrySearch();$('city').focus()};resultBox.append(b);
 }
}
function clearCountrySearch(){searchInput.value='';renderCountryResults()}
searchInput.addEventListener('input',renderCountryResults);
searchInput.addEventListener('keydown',e=>{
 const first=resultBox.querySelector('button');
 if(e.key==='ArrowDown'&&first){e.preventDefault();first.focus()}
 else if(e.key==='Enter'&&first){e.preventDefault();first.click()}
 else if(e.key==='Escape'&&searchInput.value){e.preventDefault();e.stopPropagation();clearCountrySearch()}
});
resultBox.addEventListener('keydown',e=>{
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const target=e.key==='ArrowDown'?e.target.nextElementSibling:e.target.previousElementSibling;(target||searchInput).focus()}
});
function renderCountries(){const sel=$('country');sel.replaceChildren();const countries=Object.keys(zones).sort((a,b)=>countryName(a).localeCompare(countryName(b),lang));for(const cc of countries){if(!zones[cc].some(validZone))continue;sel.add(new Option(`${flag(cc)} ${countryName(cc)}`,cc))}sel.value=country;searchableCountries=[...sel.options].map(option=>option.value);renderCountryResults();}
function renderSelection(){const city=$('city');city.replaceChildren();for(const c of citiesFor(country).filter(c=>validZone(c.zone)))city.add(new Option(`${cityName(c)}  ·  ${offsetLabel(Date.now(),c.zone)}`,c.id));city.value=selectedCity.id;$('cityWrap').hidden=city.options.length===0;$('country').value=country;$('flag').textContent=flag(country);$('place').textContent=placeName();document.body.dataset.scene=preferences.scene!=='auto'?preferences.scene:automaticScene();$('offset').textContent=offsetLabel(Date.now(),zone);$('zoneInfo').textContent=`${zone} · ${offsetLabel(Date.now(),zone)}`;renderFavorites();}
const footer=document.querySelector('footer');
const footerCaption=document.createElement('div');footerCaption.className='footer-caption';
while(footer.firstChild)footerCaption.append(footer.firstChild);
const favoriteDock=document.createElement('nav');favoriteDock.id='favoriteDock';favoriteDock.className='favorite-dock';favoriteDock.hidden=true;
document.querySelector('.top').after(favoriteDock);footer.append(footerCaption);
if(isHome){const eventLink=document.createElement('a');eventLink.id='homeEventLink';eventLink.className='home-event-link';eventLink.href='/new-year/';footerCaption.append(eventLink)}
function favoriteThumb(city,scene){
 const imgs={vancouver:'vancouver.jpeg',kyiv:'kyiv.jpeg',kharkiv:'kharkiv.jpeg',toronto:'toronto.jpeg','new-york':'new-york.jpeg',paris:'paris-portrait.jpg',vienna:'vienna-portrait.jpg',krakow:'krakow-portrait.jpg',madrid:'madrid-portrait.jpg',london:'london-portrait.jpg',rome:'rome-portrait.jpg',prague:'prague-portrait.jpg',zagreb:'zagreb.jpeg',canada:'canada-portrait.jpg',usa:'usa-portrait.jpg',israel:'israel-portrait.jpg',russia:'russia-portrait.jpg'};
 return imgs[scene==='auto'?city.scene:scene]||null;
}
function renderFavorites(){
 const focused=document.activeElement;const previousTile=focused?.closest('#favoriteDock button');const previousCity=previousTile?.dataset.city;const previousQuick=focused?.closest('#quick button');const previousQuickIndex=previousQuick?Array.from($('quick').querySelectorAll('button')).indexOf(previousQuick):-1;
 const quick=$('quick');quick.replaceChildren();favoriteDock.replaceChildren();
 const labels={en:['Favorites','Add current location','Remove favorite'],uk:['Обране','Додати поточне місце','Видалити з обраного'],hr:['Omiljeno','Dodaj lokaciju','Ukloni lokaciju'],ru:['Избранное','Добавить место','Удалить из избранного']}[lang]||['Favorites','Add current location','Remove favorite'];
 favoriteDock.setAttribute('aria-label',labels[0]);if(isHome)$('homeEventLink').textContent=tr('heading');
 const heading=document.createElement('div');heading.className='favorite-heading';heading.textContent=labels[0];quick.append(heading);
 const button=(label,action,active=false)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-pressed',String(active));b.onclick=action;return b};
 quick.append(button('🌐 '+tr('local'),()=>{choose(detectedCity,{automatic:true});if(!detectedByEdge)void resolveAutomaticLocation()}));
 let favorites=[];try{const v=JSON.parse(read('favorites')||'[]');if(Array.isArray(v))favorites=v.flatMap(f=>{if(!f||!zones[f.cc]?.includes(f.z)||!validZone(f.z))return [];const legacyId=f.cc==='UA'&&f.scene==='kharkiv'?'kharkiv':null;const c=restoreCity(f.cc,f.z,f.city||legacyId);if(!c)return [];const scene=normalize({...defaults,scene:f.city?f.scene:(f.scene===c.scene?'auto':f.scene)}).scene;return [{cc:c.cc,z:c.zone,city:c.id,scene}]}).slice(0,20)}catch{}
 const scene=preferences.scene==='auto'&&document.body.dataset.pageScene?automaticScene():preferences.scene;const current={cc:country,z:zone,city:selectedCity.id,scene};const match=f=>f.cc===country&&f.city===selectedCity.id&&f.scene===scene;
 for(const f of favorites){
  const c=cityById(f.cc,f.city);if(!c)continue;
  const select=()=>{changePreferences({...preferences,scene:f.scene});choose(c)};
  quick.append(button(flag(f.cc)+' '+cityName(c),select,match(f)));
  const tile=button('',select,match(f));tile.className='favorite-tile';tile.dataset.city=c.id;tile.setAttribute('aria-label',cityName(c)+', '+countryName(c.cc));tile.title=cityName(c)+', '+countryName(c.cc);
  const circle=document.createElement('span');circle.className='favorite-circle';const image=favoriteThumb(c,f.scene);
  if(image){circle.style.backgroundImage=`url('/images/panoramas/${image}')`;circle.classList.add('has-photo')}
  const indicator=document.createElement('span');indicator.className='favorite-flag';indicator.textContent=flag(c.cc);indicator.setAttribute('aria-hidden','true');circle.append(indicator);
  const name=document.createElement('span');name.className='favorite-name';name.textContent=cityName(c);
  tile.append(circle,name);favoriteDock.append(tile);
 }
 favoriteDock.hidden=!favoriteDock.childElementCount;document.body.classList.toggle('has-favorites',!favoriteDock.hidden);

 const exists=favorites.some(match);const add=button((exists?'★ ':'☆ ')+(exists?labels[2]:labels[1]),()=>{save('favorites',JSON.stringify(exists?favorites.filter(f=>!match(f)):[...favorites,current].slice(0,20)));renderFavorites()},exists);quick.append(add);
 if(previousCity){const replacement=Array.from(favoriteDock.querySelectorAll('button')).find(b=>b.dataset.city===previousCity);replacement?.focus({preventScroll:true})}else if(previousQuickIndex>=0){const buttons=quick.querySelectorAll('button');buttons[Math.min(previousQuickIndex,buttons.length-1)]?.focus({preventScroll:true})}
}

function choose(city,{automatic=false,keepURL=false}={}){if(!city||!validZone(city.zone))return;stopPreset();stopRecording();delete document.body.dataset.pageScene;delete document.body.dataset.pageTitle;$('heading').textContent=tr('heading');selectedCity=city;country=city.cc;zone=city.zone;automaticLocation=automatic;
 if(automatic){for(const key of ['city','country','zone'])clear(key);if(!keepURL){const active=eventForRoute(Date.now(),zone,pinnedEvent)?.event,u=new URL(isHome?'/':active?.path||'/new-year/',location.origin);u.searchParams.set('lang',lang);if(preferences.scene!=='auto')u.searchParams.set('scene',preferences.scene);history.replaceState(null,'',u)}}
 else{save('country',country);save('zone',zone);save('city',city.id);history.replaceState(null,'',selectionURL())}
 demoStart=demoEnd=null;lastCelebration='';currentDateKey='';renderSelection();tick();
}
let detectionRequest=null;
async function resolveAutomaticLocation(){
 if(detectionRequest)return detectionRequest;
 detectionRequest=(async()=>{try{const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),3500);let response;try{response=await fetch('/api/location',{cache:'no-store',signal:controller.signal,headers:{Accept:'application/json'}})}finally{clearTimeout(timeout)}if(!response.ok)return;const geo=await response.json();const city=detectCity(device,navigator.language,geo);detectedCity=city;detected=[city.zone,city.cc];detectedByEdge=true;
  if(automaticLocation&&(city.id!==selectedCity.id||city.cc!==selectedCity.cc)){if(!demoEnd)choose(city,{automatic:true,keepURL:true})}
 }catch{/* timezone fallback remains */}finally{detectionRequest=null}})();return detectionRequest;
}
$('country').onchange=e=>{const cc=e.target.value;clearCountrySearch();choose(cityForZone(cc,defaultCities[cc]||zones[cc][0])||citiesFor(cc).find(c=>validZone(c.zone)))};$('city').onchange=e=>choose(cityById(country,e.target.value));$('lang').onchange=e=>{lang=e.target.value;save('language',lang);const u=new URL(location.href);u.searchParams.set('lang',lang);history.replaceState(null,'',u);refreshTranslations();tick()};
const dialog=$('settings');function closeMenu(){clearCountrySearch();if(dialog.open){if(dialog.close)dialog.close();else{dialog.removeAttribute('open');dialog.dispatchEvent(new Event('close'))}}$('menuOpen').focus()}
$('menuOpen').onclick=()=>{ $('status').textContent='';if(dialog.showModal)dialog.showModal();else dialog.setAttribute('open','');$('menuOpen').setAttribute('aria-expanded','true');$('closeMenu').focus()};$('closeMenu').onclick=closeMenu;$('done').onclick=closeMenu;dialog.addEventListener('close',()=>{$('menuOpen').setAttribute('aria-expanded','false');$('menuOpen').focus()});dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeMenu()}});
function updateFull(){const label=tr(document.fullscreenElement?'exit':'fullscreen');$('full').textContent=label;quickFull.setAttribute('aria-label',label);quickFull.title=label;quickFull.setAttribute('aria-pressed',String(!!document.fullscreenElement));quickFull.querySelector('.quick-label').textContent=quickCopy[lang][document.fullscreenElement?3:0]}
let fullscreenTransition=false;
async function toggleFullscreen(){if(fullscreenTransition)return;fullscreenTransition=true;const wasOpen=dialog.open;try{if(document.fullscreenElement){await document.exitFullscreen()}else if(document.documentElement.requestFullscreen){await document.documentElement.requestFullscreen();}else{throw Error('unavailable')}if(wasOpen)closeMenu();else quickFull.focus({preventScroll:true})}catch{if(!dialog.open)$('menuOpen').click();$('status').textContent=tr('fullFail');$('status').scrollIntoView({block:'nearest'})}finally{fullscreenTransition=false;updateFull()}}$('full').onclick=toggleFullscreen;document.addEventListener('fullscreenchange',()=>{updateFull();if(document.fullscreenElement)keepAwake();else releaseAwake()});
$('motion').checked=animate;$('motion').onchange=e=>{animate=e.target.checked;save('motion',animate);if(!animate)clearEffects()};
// Keep a user recording on this device; it takes priority over the built-in chime.
const recordingCopy={
 en:['Custom midnight audio','Choose an audio file (up to 50 MB). Stored only on this device.','Preview','Stop','Remove','Using built-in chime','Ready — enable midnight sound to play it at midnight.','Recording could not be decoded. Choose a supported audio file under 50 MB.','Ready for this visit only — browser storage is unavailable.','Could not play audio. Try enabling sound again.','Loading recording…','Could not remove the saved recording; try again.'],
 uk:['Власний звук опівночі','Оберіть аудіофайл (до 50 МБ). Зберігається лише на цьому пристрої.','Прослухати','Зупинити','Видалити','Стандартний дзвін','Готово — увімкніть звук опівночі для відтворення.','Не вдалося прочитати аудіо. Оберіть підтримуваний файл до 50 МБ.','Доступно лише зараз — сховище браузера недоступне.','Не вдалося відтворити звук. Спробуйте увімкнути звук знову.','Завантаження запису…','Не вдалося видалити збережений запис. Спробуйте знову.'],
 ru:['Своя аудиозапись на полночь','Выберите аудиофайл (до 50 МБ). Хранится только на этом устройстве.','Прослушать','Остановить','Удалить','Стандартный звон','Готово — включите звук в полночь для воспроизведения.','Не удалось прочитать аудио. Выберите поддерживаемый файл до 50 МБ.','Запись доступна только на время визита — хранилище браузера недоступно.','Не удалось воспроизвести звук. Попробуйте включить звук снова.','Загрузка записи…','Не удалось удалить сохранённую запись. Попробуйте снова.'],
 hr:['Vlastiti zvuk u ponoć','Odaberite audio datoteku (do 50 MB). Sprema se samo na ovom uređaju.','Poslušaj','Zaustavi','Ukloni','Zadano zvono','Spremno — uključite zvuk u ponoć.','Audio se ne može učitati. Odaberite podržanu datoteku do 50 MB.','Dostupno samo tijekom ovog posjeta — pohrana nije dostupna.','Reprodukcija nije moguća. Ponovno uključite zvuk.','Učitavanje snimke…','Brisanje nije uspjelo. Pokušajte ponovno.']
};
let recordingMedia=null,recordingURL='',recordingName='',recordingSource=false,recordingStatus=5,recordingRevision=0,playRevision=0,soundGain=null;
const savedVolume=read('volume');
let soundVolume=savedVolume===null?70:Math.max(0,Math.min(100,Number(savedVolume)||0));
const volumeLabels={en:'Volume',uk:'Гучність',ru:'Громкость',hr:'Glasnoća'};
const volumeRow=document.createElement('div');volumeRow.className='sound-volume';
const volumeLabel=document.createElement('label');volumeLabel.htmlFor='soundVolume';
const volumeValue=document.createElement('output');volumeValue.htmlFor='soundVolume';volumeValue.id='soundVolumeValue';
const volumeInput=document.createElement('input');volumeInput.type='range';volumeInput.id='soundVolume';volumeInput.min='0';volumeInput.max='100';volumeInput.step='1';volumeInput.value=String(soundVolume);
volumeRow.append(volumeLabel,volumeValue,volumeInput);$('sound').closest('label').after(volumeRow);
volumeInput.oninput=()=>{soundVolume=Number(volumeInput.value);save('volume',soundVolume);if(soundGain)soundGain.gain.value=soundVolume/100;if(recordingMedia)recordingMedia.volume=soundVolume/100;if(presetMedia)presetMedia.volume=soundVolume/100;renderRecording()};

const recordingPanel=document.createElement('div');recordingPanel.className='recording-panel';
const recordingLabel=document.createElement('label');recordingLabel.htmlFor='recordingFile';
const recordingFile=document.createElement('input');recordingFile.id='recordingFile';recordingFile.type='file';recordingFile.accept='audio/*,.mp3,.wav,.m4a,.ogg,.aac,.flac';
const recordingHint=document.createElement('p');recordingHint.className='muted';
const recordingInfo=document.createElement('p');recordingInfo.id='recordingInfo';recordingInfo.className='recording-info';recordingInfo.setAttribute('role','status');
const recordingActions=document.createElement('div');recordingActions.className='recording-actions';
const recordingPreview=document.createElement('button');recordingPreview.type='button';recordingPreview.id='recordingPreview';
const recordingRemove=document.createElement('button');recordingRemove.type='button';recordingRemove.id='recordingRemove';
recordingActions.append(recordingPreview,recordingRemove);recordingPanel.append(recordingLabel,recordingHint,recordingFile,recordingInfo,recordingActions);volumeRow.after(recordingPanel);
const presetPanel=document.createElement('div');presetPanel.className='preset-panel';
const presetLabel=document.createElement('label');presetLabel.htmlFor='presetChoice';
const presetChoice=document.createElement('select');presetChoice.id='presetChoice';
const presetPreview=document.createElement('button');presetPreview.id='presetPreview';presetPreview.type='button';presetPreview.className='action';
const presetStatus=document.createElement('p');presetStatus.className='muted';presetStatus.setAttribute('role','status');
presetPanel.append(presetLabel,presetChoice,presetPreview,presetStatus);volumeRow.after(presetPanel);
const presetCopy={en:['Midnight soundtrack','Classic chime','Auld Lang Syne · brass orchestra','Auld Lang Syne · synthwave','Auld Lang Syne · lo-fi','Christmas Day · winter ambience','Spoken greeting + chime','Custom audio','Preview selected sound','Stop preview','Device voice unavailable; chime only.','Could not play audio.'],uk:['Звук опівночі','Класичний дзвін','Auld Lang Syne · духовий оркестр','Auld Lang Syne · синтвейв','Auld Lang Syne · лоу-фай','Christmas Day · зимова атмосфера','Голосове привітання й дзвін','Власне аудіо','Прослухати вибраний звук','Зупинити','Голос пристрою недоступний; лише дзвін.','Не вдалося відтворити звук.'],ru:['Звук в полночь','Классический звон','Auld Lang Syne · духовой оркестр','Auld Lang Syne · синтвейв','Auld Lang Syne · лоу-фай','Christmas Day · зимняя атмосфера','Голосовое поздравление и звон','Своя аудиозапись','Прослушать выбранный звук','Остановить','Голос устройства недоступен; только звон.','Не удалось воспроизвести звук.'],hr:['Zvuk u ponoć','Klasično zvono','Auld Lang Syne · puhački orkestar','Auld Lang Syne · synthwave','Auld Lang Syne · lo-fi','Christmas Day · zimski ugođaj','Glasovna čestitka i zvono','Vlastiti zvuk','Poslušaj odabrani zvuk','Zaustavi','Glas nije dostupan; samo zvono.','Zvuk nije moguće reproducirati.']};
let selectedPreset=read('preset')==='custom'?'custom':validPreset(read('preset')||'orchestra'),presetPlayback=false,presetRevision=0,presetMedia=null,presetMediaId='',presetURL='';
function renderPresets(){const t=presetCopy[lang]||presetCopy.en;presetLabel.textContent=t[0];const ids=[...Object.keys(presets),'custom'];presetChoice.replaceChildren(...ids.map((id,i)=>{const o=new Option(t[i+1],id);if(id==='custom')o.disabled=!recordingMedia;return o}));presetChoice.value=selectedPreset==='custom'&&!recordingMedia?'chime':selectedPreset;presetPreview.textContent=presetPlayback||recordingSource?t[9]:t[8]}
function getPresetMedia(id){id=validPreset(id);if(presetMedia&&presetMediaId===id)return presetMedia;
 if(presetMedia){presetMedia.pause();presetMedia.removeAttribute('src');presetMedia.load();presetMedia.remove();if(presetURL.startsWith('blob:'))URL.revokeObjectURL(presetURL)}
 const media=new Audio();presetURL=presets[id].url||URL.createObjectURL(new Blob([makePresetWave(id)],{type:'audio/wav'}));media.id='midnightPresetAudio';media.hidden=true;media.preload='auto';media.src=presetURL;media.volume=soundVolume/100;document.body.append(media);media.load();
 presetMedia=media;presetMediaId=id;media.addEventListener('ended',()=>{if(media===presetMedia){presetPlayback=false;renderPresets()}});return media}
function setPreset(id){stopPreset();stopRecording();selectedPreset=id==='custom'&&recordingMedia?'custom':validPreset(id);save('preset',selectedPreset);renderPresets();if(sound&&selectedPreset!=='custom')void primePreset(selectedPreset)}
function stopPreset(){++presetRevision;presetPlayback=false;if(presetMedia){presetMedia.pause();if(presetMedia.readyState)presetMedia.currentTime=0;presetMedia.muted=false}try{window.speechSynthesis?.cancel()}catch{}renderPresets()}
async function primePreset(id){stopPreset();const media=getPresetMedia(id),version=++presetRevision;media.muted=true;
 try{await media.play();if(version===presetRevision){media.pause();media.currentTime=0;media.muted=false}return true}catch{if(version===presetRevision)media.muted=false;return false}}
async function playPreset(id,fallback=false){stopPreset();const media=getPresetMedia(id),version=++presetRevision;media.volume=soundVolume/100;presetPlayback=true;presetStatus.textContent='';renderPresets();
 try{await media.play()}catch{if(version===presetRevision){presetPlayback=false;presetStatus.textContent=(presetCopy[lang]||presetCopy.en)[11];renderPresets();if(fallback&&sound&&id!=='chime')builtInChime()}return false}if(version!==presetRevision)return false;
 if(id==='greeting'){try{if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)throw Error();const line=new SpeechSynthesisUtterance(tr('wish'));line.lang=({en:'en-US',uk:'uk-UA',ru:'ru-RU',hr:'hr-HR'})[lang];line.volume=soundVolume/100;line.rate=.92;line.onerror=()=>{if(version===presetRevision)presetStatus.textContent=(presetCopy[lang]||presetCopy.en)[10]};window.speechSynthesis.speak(line)}catch{presetStatus.textContent=(presetCopy[lang]||presetCopy.en)[10]}}
 return true
}
presetChoice.onchange=()=>setPreset(presetChoice.value);
presetPreview.onclick=async()=>{if(presetPlayback||recordingSource){stopPreset();stopRecording();return}if(selectedPreset==='custom'&&recordingMedia){await startRecording();return}await playPreset(selectedPreset)};
function renderRecording(){
 const t=recordingCopy[lang]||recordingCopy.en;renderPresets();
 recordingLabel.textContent=t[0];recordingHint.textContent=t[1];recordingPreview.textContent=recordingSource?t[3]:t[2];recordingRemove.textContent=t[4];
 recordingInfo.textContent=[recordingName,t[recordingStatus]].filter(Boolean).join(' · ');
 volumeLabel.textContent=volumeLabels[lang]||volumeLabels.en;volumeValue.textContent=soundVolume+'%';volumeInput.value=String(soundVolume);recordingPreview.disabled=!recordingMedia;recordingRemove.disabled=!recordingMedia&&![10,11].includes(recordingStatus);
}
function audioContext(){if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();if(!soundGain){soundGain=audio.createGain();soundGain.gain.value=soundVolume/100;soundGain.connect(audio.destination)}return audio}
async function enableAudio(){const a=audioContext();if(a.state!=='running')await a.resume();return a.state==='running'}
function stopRecording(){++playRevision;recordingSource=false;if(recordingMedia){recordingMedia.pause();if(recordingMedia.readyState)recordingMedia.currentTime=0;recordingMedia.muted=false}renderRecording()}
async function startRecording(){
 if(!recordingMedia)return false;
 stopPreset();stopRecording();const media=recordingMedia,revision=++playRevision;media.volume=soundVolume/100;recordingSource=true;renderRecording();
 try{await media.play();return revision===playRevision}catch{if(revision===playRevision){recordingSource=false;recordingStatus=9;renderRecording()}return false}
}
function clearRecordingMedia(){stopRecording();if(recordingMedia){recordingMedia.removeAttribute('src');recordingMedia.load();recordingMedia.remove()}if(recordingURL)URL.revokeObjectURL(recordingURL);recordingMedia=null;recordingURL=''}
async function decodeRecording(blob){
 validateRecording(blob);const url=URL.createObjectURL(blob),media=new Audio();media.preload='auto';
 try{await new Promise((resolve,reject)=>{media.addEventListener('loadedmetadata',resolve,{once:true});media.addEventListener('error',()=>reject(new Error('decode')),{once:true});media.src=url;media.load()});return {media,url}}catch(error){URL.revokeObjectURL(url);throw error}
}
function adoptRecording({media,url},name){
 clearRecordingMedia();recordingMedia=media;recordingURL=url;recordingName=name;media.id='midnightRecordingAudio';media.hidden=true;document.body.append(media);media.volume=soundVolume/100;
 media.addEventListener('ended',()=>{if(recordingMedia===media){recordingSource=false;renderRecording()}});
}
async function loadSavedRecording(){
 const revision=recordingRevision;
 try{const saved=await readRecording();if(!saved?.blob||revision!==recordingRevision)return;const decoded=await decodeRecording(saved.blob);if(revision!==recordingRevision){URL.revokeObjectURL(decoded.url);return}adoptRecording(decoded,saved.name);if(!read('preset')||read('preset')==='custom')selectedPreset='custom';recordingStatus=6;renderRecording()}catch{/* no saved playable recording; keep built-in chime */}
}
recordingFile.onchange=async()=>{
 const file=recordingFile.files[0];recordingFile.value='';if(!file)return;
 const revision=++recordingRevision;recordingStatus=10;renderRecording();
 try{
  const decoded=await decodeRecording(file);if(revision!==recordingRevision){URL.revokeObjectURL(decoded.url);return}
  adoptRecording(decoded,file.name);selectedPreset='custom';save('preset','custom');stopPreset();recordingStatus=6;
  try{await writeRecording(file,file.name)}catch{if(revision===recordingRevision)recordingStatus=8}
 }catch{if(revision===recordingRevision)recordingStatus=7}
 if(revision===recordingRevision)renderRecording();
};
recordingPreview.onclick=()=>{if(recordingSource)stopRecording();else startRecording()};
recordingRemove.onclick=async()=>{
 const revision=++recordingRevision;clearRecordingMedia();if(selectedPreset==='custom'){selectedPreset='chime';save('preset','chime')}recordingName='';recordingStatus=10;renderRecording();
 try{await removeRecording();if(revision===recordingRevision){recordingStatus=5;renderRecording()}}catch{if(revision===recordingRevision){recordingStatus=11;renderRecording()}}
};
let soundToggleRevision=0;
$('sound').onchange=async e=>{
 const toggleRevision=++soundToggleRevision;sound=e.target.checked;updateQuickSound();if(!sound){stopPreset();stopRecording();updateQuickSound();return}
 if(recordingMedia&&selectedPreset==='custom'){
  // Prime this media element within the actual user gesture, silently; this
  // enables delayed playback on browsers with gesture/autoplay restrictions.
  const media=recordingMedia,revision=++playRevision;media.muted=true;
  const backup=enableAudio().catch(()=>false);
  try{await media.play();if(revision===playRevision){media.pause();media.currentTime=0;media.muted=false}}catch{if(revision===playRevision){media.muted=false;recordingStatus=9;renderRecording()}}
  void backup;return;
 }
 try{const primed=await primePreset(selectedPreset);if(toggleRevision!==soundToggleRevision||!sound)return;if(!primed)throw new Error('playback')}catch{if(toggleRevision!==soundToggleRevision||!sound)return;sound=false;e.target.checked=false;updateQuickSound();if(!dialog.open)$('menuOpen').click();$('status').textContent=tr('soundFail')}
};
function builtInChime(){if(audio?.state==='running'&&soundGain)schedulePreset(audio,soundGain,'chime');else void playPreset('chime')}
function chime(){if(!sound)return;if(selectedPreset==='custom'&&recordingMedia){startRecording().then(played=>{if(!played&&sound)builtInChime()});return}playPreset(selectedPreset,true)}
$('demo').onclick=()=>{demoStart=Date.now();demoEnd=demoStart+10000;lastCelebration='';closeMenu();tick()};$('share').onclick=async()=>{const u=selectionURL(true);try{await navigator.clipboard.writeText(u.href);$('status').textContent=tr('copied')}catch{history.replaceState(null,'',u);$('status').textContent=tr('copyFail')}};

function formatLocal(p){const d=new Date(Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second));const date=new Intl.DateTimeFormat(lang,{timeZone:'UTC',day:'numeric',month:'long',year:'numeric'}).format(d);return `${tr('now')}: ${String(p.hour).padStart(2,'0')}:${String(p.minute).padStart(2,'0')}:${String(p.second).padStart(2,'0')} · ${date}`;}
function tick(){const now=Date.now();if(demoEnd&&now>demoEnd+22000){demoStart=demoEnd=null;lastCelebration=''}const active=eventForRoute(now,zone,pinnedEvent),real=active.state;document.body.dataset.activeEvent=active.event.id;const demoing=demoEnd!==null,celebrating=demoing?now>=demoEnd:real.celebrating,year=real.year;const remain=demoing?Math.max(0,Math.ceil((demoEnd-now)/1000)):real.remaining;const parts=splitSeconds(remain);$('year').textContent=year;$('timer').hidden=celebrating;$('wish').hidden=!celebrating;$('demoLabel').hidden=!demoing;$('heading').textContent=celebrating?'':(document.body.dataset.pageTitle||tr('heading'));document.body.classList.toggle('celebrating',celebrating);$('daysUnit').hidden=$('daysSep').hidden=parts.days===0;for(const key of Object.keys(parts))$(key).textContent=String(parts[key]).padStart(2,'0');$('local').textContent=formatLocal(real.local);$('offset').textContent=offsetLabel(now,zone);const key=demoing?`demo-${demoEnd}`:`${zone}-${year}`;if(celebrating&&key!==lastCelebration){lastCelebration=key;celebrateUntil=performance.now()+28000;if(demoing||(lastTick!==null&&lastTick<real.target&&now-real.target<10000))chime()}if(!celebrating)celebrateUntil=0;lastTick=now;}
const canvas=$('effects'),ctx=canvas.getContext('2d');let w=0,h=0,stars=[],snow=[],particles=[],lastFrame=0,lastBurst=0,celebrateUntil=0,lastAmbient=0; const palettes=['#f9d98c','#fff8d6','#f0b8a5','#c4dbff','#dfcfed'];
// In mobile in-app browsers the visual viewport may be shorter than the layout viewport.
function resize(){const vp=window.visualViewport;if(!vp||Math.abs(vp.scale-1)<.01){document.documentElement.style.setProperty('--display-height',Math.floor(vp?.height||innerHeight)+'px')}const dpr=Math.min(devicePixelRatio||1,2);w=document.body.clientWidth||innerWidth;h=document.body.clientHeight||innerHeight;canvas.width=w*dpr;canvas.height=h*dpr;ctx?.setTransform(dpr,0,0,dpr,0,0);stars=Array.from({length:Math.min(85,Math.floor(w*h/12000))},()=>({x:Math.random()*w,y:Math.random()*h*.62,r:Math.random()*1.3+.3,phase:Math.random()*6.28}));snow=Array.from({length:Math.min(90,Math.floor(w*h/15000))},()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.4+.4,speed:.12+Math.random()*.38,phase:Math.random()*8}));particles=[]}
const rockets=[];
const schemes=[['#ffcf72','#fff6d0'],['#ff547e','#ffb5db'],['#65bfff','#b8eaff'],['#a879ff','#f0c8ff'],['#59e9ac','#e0ffac'],['#ff8050','#ffd28b']];
const rand=(a,b)=>a+Math.random()*(b-a);
function burst(ambient=false,x=(Math.random()<.5?rand(.07,.25):rand(.75,.93))*w,y=rand(.13,.45)*h){
 if(rockets.length>=24)return;
 rockets.push({x:Math.max(0,Math.min(w,x)),y:Math.max(0,Math.min(h,y)),sx:Math.max(0,Math.min(w,x+rand(-.16,.16)*w)),age:0,duration:rand(32,56),ambient,type:Math.floor(Math.random()*8),colors:schemes[Math.floor(Math.random()*schemes.length)]});
}
function explode(r){
 const scale=Math.max(.55,Math.min(w,h)/760), n=r.ambient?85:Math.min(230,w<600?135:220);
 for(let i=0;i<n;i++){
  const a=i/n*Math.PI*2+rand(-.025,.025), u=Math.random(),type=r.type;
  let speed=rand(2,8)*scale, vx=Math.cos(a)*speed,vy=Math.sin(a)*speed,decay=rand(.004,.008),gravity=.045;
  if(type===0){speed=rand(3,7)*scale;vx=Math.cos(a)*speed;vy=Math.sin(a)*speed;decay=rand(.0025,.004);gravity=.055}
  if(type===1||type===2){speed=(type===2&&i%2===0?3.4:7)*scale;vx=Math.cos(a)*speed;vy=Math.sin(a)*speed}
  if(type===3){const b=Math.round(a/1.047)*1.047+rand(-.12,.12);vx=Math.cos(b)*speed;vy=Math.sin(b)*speed}
  if(type===4){vx=16*Math.sin(a)**3*.42*scale;vy=-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*.42*scale}
  if(type===5){vx*=.65;vy=-Math.abs(vy);gravity=.075;decay*=.65}
  particles.push({x:r.x,y:r.y,vx,vy,life:1,decay,color:type===0?'#ffd17b':r.colors[i%2],ambient:r.ambient,gravity,twinkle:type===6||type===7,split:type===7&&i%12===0,trail:[],size:rand(.7,1.8)});
 }
 if(particles.length>3200)particles.splice(0,particles.length-3200);
}
function launchQuickFirework(){if(!animate||preferences.fireworks==='off'){if(!dialog.open)$('menuOpen').click();$('motion').focus();return}burst(false,w*.5,h*.25)}
function clearEffects(){particles=[];rockets.length=0;ctx?.clearRect(0,0,w,h)}
document.addEventListener('pointerdown',e=>{
 if(!animate||preferences.fireworks==='off'||dialog.open||e.button!==0||e.target.closest('button,a,input,select,label,dialog,[role="button"]'))return;
 burst(false,e.clientX,e.clientY);
});
function drawFireworks(delta,t){
 ctx.globalCompositeOperation='lighter';
 for(let i=rockets.length-1;i>=0;i--){
  const r=rockets[i];r.age+=delta;
  const pos=q=>({x:r.sx+(r.x-r.sx)*q,y:h+(r.y-h)*(1-(1-q)**1.5)});
  const q=Math.min(1,r.age/r.duration),p=pos(q);
  for(let j=0;j<18;j++){const k=Math.max(0,q-j*.012),a=pos(k),b=pos(Math.max(0,k-.012));ctx.globalAlpha=(1-j/18)*.85;ctx.strokeStyle=j<5?'#fff6d0':'#ffac48';ctx.lineWidth=2.8*(1-j/20);ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(a.x,a.y);ctx.stroke()}
  ctx.globalAlpha=1;ctx.fillStyle='#fff8dd';ctx.beginPath();ctx.arc(p.x,p.y,2.3,0,Math.PI*2);ctx.fill();
  if(q>=1){explode(r);rockets.splice(i,1)}
 }
 const spawned=[];
 for(const p of particles){
  p.trail.push([p.x,p.y]);if(p.trail.length>9)p.trail.shift();
  p.x+=p.vx*delta;p.y+=p.vy*delta;p.vx*=Math.pow(.985,delta);p.vy=p.vy*Math.pow(.99,delta)+p.gravity*delta;p.life-=p.decay*delta;
  if(p.life<=0)continue;
  if(p.split&&p.life<.52){p.split=false;for(let i=0;i<6;i++){const a=i*Math.PI/3;spawned.push({...p,vx:Math.cos(a)*2,vy:Math.sin(a)*2,life:.65,decay:.018,split:false,trail:[],size:.8,color:'#fff4c5'})}}
  const alpha=p.life*(p.ambient?.48:.95)*(p.twinkle?(.45+.55*Math.abs(Math.sin(t*.035+p.x))):1);
  ctx.strokeStyle=p.color;
  for(let j=1;j<p.trail.length;j++){ctx.globalAlpha=alpha*j/p.trail.length*.65;ctx.lineWidth=p.size*j/p.trail.length;ctx.beginPath();ctx.moveTo(...p.trail[j-1]);ctx.lineTo(...p.trail[j]);ctx.stroke()}
  ctx.globalAlpha=alpha*.22;ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.size*2.8,0,Math.PI*2);ctx.fill();
  ctx.globalAlpha=alpha;ctx.fillStyle=p.life>.8?'#fff9e9':p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.size*.75,0,Math.PI*2);ctx.fill();
 }
 particles=particles.filter(p=>p.life>0).concat(spawned).slice(-3200);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
}
function frame(t){requestAnimationFrame(frame);if(!ctx||!animate||document.hidden||t-lastFrame<15)return;const delta=Math.min(2,(t-lastFrame)/16.67);lastFrame=t;ctx.clearRect(0,0,w,h);for(const s of stars){ctx.globalAlpha=.14+.22*(Math.sin(t/1800+s.phase)+1)/2;ctx.fillStyle='#fff8de';ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1;for(const s of snow){s.y=(s.y+s.speed*delta)%h;s.x+=Math.sin(t/3000+s.phase)*.12*delta;if(s.x<0)s.x=w;else if(s.x>w)s.x=0;ctx.globalAlpha=.14+.12*s.r;ctx.fillStyle='#f9e8cc';ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1;const intensity={relaxed:[18000,1100],festive:[7000,420],grand:[1300,180]}[preferences.fireworks];if(intensity){if(t<celebrateUntil&&t-lastBurst>intensity[1]){burst();lastBurst=t}else if(t>celebrateUntil&&t-lastAmbient>intensity[0]){burst(true);lastAmbient=t}}drawFireworks(delta,t)}
function applyPreferences(){
 document.body.dataset.theme=preferences.theme;
 document.body.style.setProperty('--personal-scale',preferences.scale/100);
 $('fireworksChoice').value=preferences.fireworks;$('themeChoice').value=preferences.theme;$('sceneChoice').value=preferences.scene;$('timerScale').value=preferences.scale;$('customGreeting').value=preferences.greeting;
 $('wish').textContent=preferences.greeting||tr('wish');
 renderSelection();updateQuickSound();
}
function changePreferences(next){const previousScene=preferences.scene;preferences=normalize(next);if(previousScene!==preferences.scene&&new URLSearchParams(location.search).has('city'))history.replaceState(null,'',selectionURL());if(preferences.fireworks==='off'){particles=[];rockets.length=0;}try{persist(localStorage,preferences);$('prefStatus').textContent='';}catch{$('prefStatus').textContent='Settings could not be saved on this device.'}applyPreferences()}
for(const [id,key] of [['fireworksChoice','fireworks'],['themeChoice','theme'],['sceneChoice','scene'],['timerScale','scale'],['customGreeting','greeting']])$(id).addEventListener('input',e=>changePreferences({...preferences,[key]:key==='scale'?Number(e.target.value):e.target.value}));
$('exportPrefs').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(preferences,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='midnight-settings.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
$('importPrefs').onchange=async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>65536)throw Error();changePreferences(normalize(JSON.parse(await f.text())))}catch{$('prefStatus').textContent='Invalid or unsupported settings file.'}finally{e.target.value=''}};
$('resetPrefs').onclick=()=>{if(confirm('Reset appearance to defaults?'))changePreferences({...defaults})};
for(const [id,label] of [['toronto','Toronto'],['new-york','New York'],['rome','Rome'],['prague','Prague']])if(!$('sceneChoice').querySelector(`option[value="${id}"]`))$('sceneChoice').add(new Option(label,id));
const quickCopy={en:['Full screen','Sound','Fireworks','Exit full screen','Settings'],uk:['На весь екран','Звук','Феєрверк','Вийти з повного екрану','Налаштування'],ru:['На весь экран','Звук','Фейерверк','Выйти из полного экрана','Настройки'],hr:['Cijeli zaslon','Zvuk','Vatromet','Izlaz iz cijelog zaslona','Postavke']};
const quickBar=document.createElement('div');quickBar.className='quick-bar';$('menuOpen').before(quickBar);quickBar.append($('menuOpen'));
function quickButton(id,icon,callback){const b=document.createElement('button');b.type='button';b.className='quick-action';b.id=id;const symbol=document.createElement('span');symbol.className='quick-symbol';symbol.setAttribute('aria-hidden','true');symbol.textContent=icon;const label=document.createElement('span');label.className='quick-label';b.append(symbol,label);b.onclick=callback;quickBar.insertBefore(b,$('menuOpen'));return b}
const quickFull=quickButton('quickFull','⛶',toggleFullscreen);
const quickSound=quickButton('quickSound','♫',()=>{$('sound').checked=!sound;$('sound').dispatchEvent(new Event('change'))});
const quickFirework=quickButton('quickFirework','✦',launchQuickFirework);
// Move the existing native language selector into the top row. Keep its
// translated label and option names; only the circular badge is abbreviated.
const languageSelect=$('lang'),languageSection=languageSelect.closest('.section');
const languageLabel=languageSection.querySelector('label[for="lang"]');
const languageDock=document.createElement('span');languageDock.id='langDock';languageDock.className='quick-language';
const languageCode=document.createElement('span');languageCode.id='langCode';languageCode.setAttribute('aria-hidden','true');
languageLabel.classList.add('language-label');languageDock.append(languageLabel,languageCode,languageSelect);
quickBar.insertBefore(languageDock,$('menuOpen'));languageSection.remove();
const languageCodes={en:'EN',uk:'УКР',hr:'HR',ru:'RU'};
function updateQuickLanguage(){languageCode.textContent=languageCodes[lang]||'EN';languageDock.title=tr('language')+': '+(languageSelect.selectedOptions[0]?.textContent||lang)}

function updateQuickSound(){const t=quickCopy[lang]||quickCopy.en;quickSound.querySelector('.quick-label').textContent=t[1];quickSound.querySelector('.quick-symbol').textContent=sound?'♫':'♪';quickSound.setAttribute('aria-pressed',String(sound));quickSound.setAttribute('aria-label',tr('sound'));quickSound.title=tr('sound');quickFirework.querySelector('.quick-label').textContent=t[2];quickFirework.setAttribute('aria-label',t[2]);quickFirework.title=t[2]}
setupRemote({dialog,menu:$('menuOpen'),closeMenu,language:()=>lang});
loadSavedRecording();resize();addEventListener('resize',resize);window.visualViewport?.addEventListener('resize',resize);refreshTranslations();applyPreferences();tick();setInterval(tick,250);document.addEventListener('visibilitychange',()=>{if(!document.hidden){tick();keepAwake()}});requestAnimationFrame(frame);


// Only fresh automatic visits need geolocation. An explicit city or saved choice is never overwritten.
if(automaticLocation)void resolveAutomaticLocation();
