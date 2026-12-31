import { zones } from './zones.js';

// A city is a geographic/visual choice, not a timezone. One zone may serve
// many cities. Stable city IDs are used in links and favorites.
// Entries: id, IANA zone, English / Ukrainian / Russian / Croatian, own panorama (optional).
const catalog = {
 UA: [
  ['kyiv','Europe/Kyiv','Kyiv','Київ','Киев','Kijiv','kyiv'],
  ['kharkiv','Europe/Kyiv','Kharkiv','Харків','Харьков','Harkiv','kharkiv'],
  ['lviv','Europe/Kyiv','Lviv','Львів','Львов','Lavov'],
  ['odesa','Europe/Kyiv','Odesa','Одеса','Одесса','Odesa'],
  ['dnipro','Europe/Kyiv','Dnipro','Дніпро','Днепр','Dnipro'],
  ['zaporizhzhia','Europe/Kyiv','Zaporizhzhia','Запоріжжя','Запорожье','Zaporižja'],
  ['vinnytsia','Europe/Kyiv','Vinnytsia','Вінниця','Винница','Vinica'],
  ['chernivtsi','Europe/Kyiv','Chernivtsi','Чернівці','Черновцы','Černivci'],
  ['uzhhorod','Europe/Kyiv','Uzhhorod','Ужгород','Ужгород','Užgorod']
 ],
 CA: [
  ['vancouver','America/Vancouver','Vancouver','Ванкувер','Ванкувер','Vancouver','vancouver'],
  ['victoria','America/Vancouver','Victoria','Вікторія','Виктория','Victoria'],
  ['kelowna','America/Vancouver','Kelowna','Келоуна','Келоуна','Kelowna'],
  ['toronto','America/Toronto','Toronto','Торонто','Торонто','Toronto','toronto'],
  ['ottawa','America/Toronto','Ottawa','Оттава','Оттава','Ottawa'],
  ['montreal','America/Toronto','Montréal','Монреаль','Монреаль','Montréal'],
  ['quebec-city','America/Toronto','Québec City','Квебек','Квебек','Québec'],
  ['edmonton','America/Edmonton','Edmonton','Едмонтон','Эдмонтон','Edmonton'],
  ['calgary','America/Edmonton','Calgary','Калгарі','Калгари','Calgary'],
  ['winnipeg','America/Winnipeg','Winnipeg','Вінніпег','Виннипег','Winnipeg'],
  ['regina','America/Regina','Regina','Реджайна','Реджайна','Regina'],
  ['saskatoon','America/Regina','Saskatoon','Саскатун','Саскатун','Saskatoon'],
  ['halifax','America/Halifax','Halifax','Галіфакс','Галифакс','Halifax'],
  ['whitehorse','America/Whitehorse','Whitehorse','Вайтгорс','Уайтхорс','Whitehorse'],
  ['yellowknife','America/Yellowknife','Yellowknife','Єллоунайф','Йеллоунайф','Yellowknife'],
  ['st-johns','America/St_Johns','St. John’s','Сент-Джонс','Сент-Джонс','St. John’s'],
  ['kenora','America/Rainy_River','Kenora','Кенора','Кенора','Kenora'],
  ['fort-st-john','America/Dawson_Creek','Fort St. John','Форт-Сент-Джон','Форт-Сент-Джон','Fort St. John'],
  ['dawson-creek','America/Dawson_Creek','Dawson Creek','Досон-Крік','Досон-Крик','Dawson Creek']
 ],
 US: [
  ['new-york','America/New_York','New York','Нью-Йорк','Нью-Йорк','New York','new-york'],
  ['washington-dc','America/New_York','Washington, DC','Вашингтон','Вашингтон','Washington'],
  ['boston','America/New_York','Boston','Бостон','Бостон','Boston'],
  ['miami','America/New_York','Miami','Маямі','Майами','Miami'],
  ['philadelphia','America/New_York','Philadelphia','Філадельфія','Филадельфия','Philadelphia'],
  ['atlanta','America/New_York','Atlanta','Атланта','Атланта','Atlanta'],
  ['chicago','America/Chicago','Chicago','Чикаго','Чикаго','Chicago'],
  ['houston','America/Chicago','Houston','Г’юстон','Хьюстон','Houston'],
  ['dallas','America/Chicago','Dallas','Даллас','Даллас','Dallas'],
  ['new-orleans','America/Chicago','New Orleans','Новий Орлеан','Новый Орлеан','New Orleans'],
  ['denver','America/Denver','Denver','Денвер','Денвер','Denver'],
  ['los-angeles','America/Los_Angeles','Los Angeles','Лос-Анджелес','Лос-Анджелес','Los Angeles'],
  ['san-francisco','America/Los_Angeles','San Francisco','Сан-Франциско','Сан-Франциско','San Francisco'],
  ['seattle','America/Los_Angeles','Seattle','Сіетл','Сиэтл','Seattle'],
  ['las-vegas','America/Los_Angeles','Las Vegas','Лас-Вегас','Лас-Вегас','Las Vegas'],
  ['san-diego','America/Los_Angeles','San Diego','Сан-Дієго','Сан-Диего','San Diego'],
  ['phoenix','America/Phoenix','Phoenix','Фінікс','Финикс','Phoenix'],
  ['anchorage','America/Anchorage','Anchorage','Анкоридж','Анкоридж','Anchorage'],
  ['honolulu','Pacific/Honolulu','Honolulu','Гонолулу','Гонолулу','Honolulu']
 ],
 HR: [
  ['zagreb','Europe/Zagreb','Zagreb','Загреб','Загреб','Zagreb','zagreb'],
  ['split','Europe/Zagreb','Split','Спліт','Сплит','Split'],
  ['dubrovnik','Europe/Zagreb','Dubrovnik','Дубровник','Дубровник','Dubrovnik'],
  ['rijeka','Europe/Zagreb','Rijeka','Рієка','Риека','Rijeka'],
  ['zadar','Europe/Zagreb','Zadar','Задар','Задар','Zadar']
 ],
 FR: [['paris','Europe/Paris','Paris','Париж','Париж','Pariz','paris'],['lyon','Europe/Paris','Lyon','Ліон','Лион','Lyon'],['marseille','Europe/Paris','Marseille','Марсель','Марсель','Marseille'],['nice','Europe/Paris','Nice','Ніцца','Ницца','Nica']],
 AT: [['vienna','Europe/Vienna','Vienna','Відень','Вена','Beč','vienna'],['salzburg','Europe/Vienna','Salzburg','Зальцбург','Зальцбург','Salzburg'],['innsbruck','Europe/Vienna','Innsbruck','Інсбрук','Инсбрук','Innsbruck'],['graz','Europe/Vienna','Graz','Грац','Грац','Graz']],
 PL: [['warsaw','Europe/Warsaw','Warsaw','Варшава','Варшава','Varšava'],['krakow','Europe/Warsaw','Kraków','Краків','Краков','Krakov','krakow'],['gdansk','Europe/Warsaw','Gdańsk','Гданськ','Гданьск','Gdanjsk'],['wroclaw','Europe/Warsaw','Wrocław','Вроцлав','Вроцлав','Wrocław'],['poznan','Europe/Warsaw','Poznań','Познань','Познань','Poznań']],
 ES: [['madrid','Europe/Madrid','Madrid','Мадрид','Мадрид','Madrid','madrid'],['barcelona','Europe/Madrid','Barcelona','Барселона','Барселона','Barcelona'],['valencia','Europe/Madrid','Valencia','Валенсія','Валенсия','Valencia'],['seville','Europe/Madrid','Seville','Севілья','Севилья','Sevilla'],['las-palmas','Atlantic/Canary','Las Palmas','Лас-Пальмас','Лас-Пальмас','Las Palmas']],
 GB: [['london','Europe/London','London','Лондон','Лондон','London','london'],['edinburgh','Europe/London','Edinburgh','Единбург','Эдинбург','Edinburgh'],['manchester','Europe/London','Manchester','Манчестер','Манчестер','Manchester'],['liverpool','Europe/London','Liverpool','Ліверпуль','Ливерпуль','Liverpool'],['cardiff','Europe/London','Cardiff','Кардіфф','Кардифф','Cardiff'],['belfast','Europe/London','Belfast','Белфаст','Белфаст','Belfast']],
 IT: [['rome','Europe/Rome','Rome','Рим','Рим','Rim','rome'],['milan','Europe/Rome','Milan','Мілан','Милан','Milano'],['venice','Europe/Rome','Venice','Венеція','Венеция','Venecija'],['florence','Europe/Rome','Florence','Флоренція','Флоренция','Firenca'],['naples','Europe/Rome','Naples','Неаполь','Неаполь','Napulj']],
 CZ: [['prague','Europe/Prague','Prague','Прага','Прага','Prag','prague'],['brno','Europe/Prague','Brno','Брно','Брно','Brno'],['ostrava','Europe/Prague','Ostrava','Острава','Острава','Ostrava']],
 DE: [['berlin','Europe/Berlin','Berlin','Берлін','Берлин','Berlin'],['munich','Europe/Berlin','Munich','Мюнхен','Мюнхен','München'],['hamburg','Europe/Berlin','Hamburg','Гамбург','Гамбург','Hamburg'],['frankfurt','Europe/Berlin','Frankfurt','Франкфурт','Франкфурт','Frankfurt'],['cologne','Europe/Berlin','Cologne','Кельн','Кёльн','Köln']],
 IL: [['jerusalem','Asia/Jerusalem','Jerusalem','Єрусалим','Иерусалим','Jeruzalem'],['tel-aviv','Asia/Jerusalem','Tel Aviv','Тель-Авів','Тель-Авив','Tel Aviv'],['haifa','Asia/Jerusalem','Haifa','Хайфа','Хайфа','Haifa']],
 RU: [['moscow','Europe/Moscow','Moscow','Москва','Москва','Moskva'],['saint-petersburg','Europe/Moscow','Saint Petersburg','Санкт-Петербург','Санкт-Петербург','Sankt Peterburg'],['kazan','Europe/Moscow','Kazan','Казань','Казань','Kazan']],
 JP: [['tokyo','Asia/Tokyo','Tokyo','Токіо','Токио','Tokio'],['osaka','Asia/Tokyo','Osaka','Осака','Осака','Osaka'],['kyoto','Asia/Tokyo','Kyoto','Кіото','Киото','Kyoto']],
 CN: [['shanghai','Asia/Shanghai','Shanghai','Шанхай','Шанхай','Šangaj'],['beijing','Asia/Shanghai','Beijing','Пекін','Пекин','Peking'],['shenzhen','Asia/Shanghai','Shenzhen','Шеньчжень','Шэньчжэнь','Shenzhen']],
 IN: [['mumbai','Asia/Kolkata','Mumbai','Мумбаї','Мумбаи','Mumbai'],['new-delhi','Asia/Kolkata','New Delhi','Нью-Делі','Нью-Дели','New Delhi'],['kolkata','Asia/Kolkata','Kolkata','Колката','Калькутта','Kolkata']],
 AU: [['sydney','Australia/Sydney','Sydney','Сідней','Сидней','Sydney'],['canberra','Australia/Sydney','Canberra','Канберра','Канберра','Canberra'],['melbourne','Australia/Melbourne','Melbourne','Мельбурн','Мельбурн','Melbourne'],['brisbane','Australia/Brisbane','Brisbane','Брисбен','Брисбен','Brisbane'],['gold-coast','Australia/Brisbane','Gold Coast','Голд-Кост','Голд-Кост','Gold Coast']],
 NZ: [['auckland','Pacific/Auckland','Auckland','Окленд','Окленд','Auckland'],['wellington','Pacific/Auckland','Wellington','Веллінгтон','Веллингтон','Wellington'],['christchurch','Pacific/Auckland','Christchurch','Крайстчерч','Крайстчерч','Christchurch']],
 BR: [['sao-paulo','America/Sao_Paulo','São Paulo','Сан-Паулу','Сан-Паулу','São Paulo'],['rio-de-janeiro','America/Sao_Paulo','Rio de Janeiro','Ріо-де-Жанейро','Рио-де-Жанейро','Rio de Janeiro'],['brasilia','America/Sao_Paulo','Brasília','Бразиліа','Бразилиа','Brasília']],
 TR: [['istanbul','Europe/Istanbul','Istanbul','Стамбул','Стамбул','Istanbul'],['ankara','Europe/Istanbul','Ankara','Анкара','Анкара','Ankara'],['antalya','Europe/Istanbul','Antalya','Анталія','Анталья','Antalya']],
 PT: [['lisbon','Europe/Lisbon','Lisbon','Лісабон','Лиссабон','Lisabon'],['porto','Europe/Lisbon','Porto','Порту','Порту','Porto']],
 NL: [['amsterdam','Europe/Amsterdam','Amsterdam','Амстердам','Амстердам','Amsterdam'],['rotterdam','Europe/Amsterdam','Rotterdam','Роттердам','Роттердам','Rotterdam'],['the-hague','Europe/Amsterdam','The Hague','Гаага','Гаага','Haag']],
 CH: [['zurich','Europe/Zurich','Zurich','Цюрих','Цюрих','Zürich'],['geneva','Europe/Zurich','Geneva','Женева','Женева','Ženeva'],['bern','Europe/Zurich','Bern','Берн','Берн','Bern']],
 AE: [['dubai','Asia/Dubai','Dubai','Дубай','Дубай','Dubai'],['abu-dhabi','Asia/Dubai','Abu Dhabi','Абу-Дабі','Абу-Даби','Abu Dhabi']],
 KR: [['seoul','Asia/Seoul','Seoul','Сеул','Сеул','Seul'],['busan','Asia/Seoul','Busan','Пусан','Пусан','Busan']]
};

// Common localized city names; stable IDs and IANA zones never change.
const localizedCityNames={
 fr:{'quebec-city':'Québec',london:'Londres',vienna:'Vienne',krakow:'Cracovie',warsaw:'Varsovie',munich:'Munich',cologne:'Cologne',rome:'Rome',milan:'Milan',venice:'Venise',florence:'Florence',seville:'Séville',barcelona:'Barcelone',valencia:'Valence',jerusalem:'Jérusalem',moscow:'Moscou','saint-petersburg':'Saint-Pétersbourg',beijing:'Pékin',lisbon:'Lisbonne',geneva:'Genève','the-hague':'La Haye',seoul:'Séoul'},
 de:{'quebec-city':'Québec',vienna:'Wien',krakow:'Krakau',warsaw:'Warschau',munich:'München',cologne:'Köln',rome:'Rom',milan:'Mailand',venice:'Venedig',florence:'Florenz',prague:'Prag',seville:'Sevilla',moscow:'Moskau','saint-petersburg':'Sankt Petersburg',beijing:'Peking',tokyo:'Tokio',lisbon:'Lissabon',zurich:'Zürich',geneva:'Genf','the-hague':'Den Haag'},
 es:{'quebec-city':'Quebec',montreal:'Montreal','new-york':'Nueva York','los-angeles':'Los Ángeles',london:'Londres',vienna:'Viena',krakow:'Cracovia',warsaw:'Varsovia',munich:'Múnich',cologne:'Colonia',rome:'Roma',milan:'Milán',venice:'Venecia',florence:'Florencia',prague:'Praga',seville:'Sevilla',jerusalem:'Jerusalén',moscow:'Moscú','saint-petersburg':'San Petersburgo',beijing:'Pekín',tokyo:'Tokio',lisbon:'Lisboa',geneva:'Ginebra','the-hague':'La Haya',seoul:'Seúl'}
};

const countryScenes={CA:'canada',US:'usa',IL:'israel',RU:'russia'};
export const cityCatalog = Object.fromEntries(Object.entries(zones).map(([cc,zs])=>{
 const entries=(catalog[cc]||[]).map(([id,zone,en,uk,ru,hr,scene])=>({id,zone,cc,names:{en,uk,ru,hr,...Object.fromEntries(Object.entries(localizedCityNames).map(([lang,labels])=>[lang,labels[id]||en]))},scene:scene||countryScenes[cc]||'world'}));
 for(const zone of zs){
  // Preserve every timezone, including uncommon and distinct regional rules.
  if(!entries.some(c=>c.zone===zone))entries.push({id:'tz:'+zone,zone,cc,names:{en:zone.split('/').at(-1).replaceAll('_',' ')},scene:countryScenes[cc]||'world'});
 }
 return [cc,entries];
}));
export const citiesFor=cc=>cityCatalog[cc]||[];
export const cityById=(cc,id)=>citiesFor(cc).find(c=>c.id===id);
export const cityForZone=(cc,zone)=>citiesFor(cc).find(c=>c.zone===zone);
export const cityBySlug=(id,zone)=>Object.values(cityCatalog).flat().find(c=>c.id===id&&(!zone||c.zone===zone));
export const cityLabel=(city,lang)=>city.names[lang]||city.names.en;
export function restoreCity(cc,zone,id){return cityById(cc,id)?.zone===zone?cityById(cc,id):cityForZone(cc,zone)}
export function cityLink(origin,city,lang,scene='auto'){
 const url=new URL(origin);
 for(const [key,value] of Object.entries({country:city.cc,city:city.id,tz:city.zone,lang,scene}))url.searchParams.set(key,value);
 return url;
}

const sharePaths={
 'UA:kyiv':'ukraine/kyiv/','UA:kharkiv':'ukraine/kharkiv/',
 'HR:zagreb':'croatia/','CA:vancouver':'canada/vancouver/','CA:toronto':'canada/toronto/',
 'US:new-york':'usa/new-york/','FR:paris':'france/paris/','AT:vienna':'austria/vienna/',
 'PL:krakow':'poland/krakow/','ES:madrid':'spain/madrid/','GB:london':'uk/london/',
 'IT:rome':'italy/rome/','CZ:prague':'czechia/prague/','IL:jerusalem':'israel/','RU:moscow':'russia/'
};
export function cityShareLink(origin,city,lang,scene='auto',eventPath='/new-year/'){
 const base=new URL(eventPath,origin);
 // Unknown city/event combinations retain the event URL; never invent a route.
 if(eventPath==='/new-year/'&&sharePaths[city.cc+':'+city.id])base.pathname=eventPath+sharePaths[city.cc+':'+city.id];
 return cityLink(base,city,lang,scene);
}
