import { supportedLanguages as locales } from './i18n.js';
const names=Object.fromEntries(locales.map(lang=>[lang,new Intl.DisplayNames([lang],{type:'region'})]));
const normal=value=>String(value).normalize('NFD').replace(/\p{Mark}/gu,'').toLocaleLowerCase().trim();
const aliases={US:['USA','United States of America','America','США','Америка','États-Unis','Vereinigte Staaten','Estados Unidos','EE. UU.','EEUU'],GB:['UK','Great Britain','Britain','Великобритания','Велика Британія','Royaume-Uni','Großbritannien','Grossbritannien','Reino Unido'],UA:['Украина','Україна','Ukraine','Ucrania'],CA:['Canada','Канада'],CZ:['Czech Republic','Czechia','Чехія','Чехия'],AE:['UAE','ОАЭ','ОАЕ'],KR:['South Korea','Південна Корея','Южная Корея'],NL:['Holland','Голландія','Голландия']};
export function countrySearch(query,countries,lang='en'){
 const q=normal(query);if(!q)return [];
 return countries.map(cc=>{
  const label=names[lang]?.of(cc)||names.en.of(cc);
  const forms=[label,cc,...locales.map(l=>names[l].of(cc)),...(aliases[cc]||[])].map(normal);
  let score=Infinity;
  for(const form of forms){
   if(form===q)score=Math.min(score,0);
   else if(form.startsWith(q))score=Math.min(score,1);
   else if(form.split(/[\s,()-]+/).some(word=>word.startsWith(q)))score=Math.min(score,2);
   else if(form.includes(q))score=Math.min(score,3);
  }
  return {cc,label,score};
 }).filter(r=>Number.isFinite(r.score)).sort((a,b)=>a.score-b.score||a.label.localeCompare(b.label,lang)).map(r=>r.cc);
}
