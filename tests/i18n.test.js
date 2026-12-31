import {test} from 'node:test';
import assert from 'node:assert/strict';
import {translations,searchCopy,favoriteCopy,recordingCopy,volumeLabels,presetCopy,quickCopy,languageCodes,languageNames,speechLocales,remoteWords,appearanceCopy,supportedLanguages} from '../public/i18n.js';
test('each of the seven languages provides complete UI, audio, appearance and remote labels',()=>{
 assert.deepEqual(supportedLanguages,['en','uk','hr','ru','fr','de','es']);
 const dictionaries=[translations,searchCopy,favoriteCopy,recordingCopy,volumeLabels,presetCopy,quickCopy,languageCodes,languageNames,speechLocales,remoteWords,appearanceCopy];
 for(const dict of dictionaries)for(const lang of supportedLanguages){
  assert.ok(dict[lang],lang);
  if(Array.isArray(dict.en)){assert.equal(dict[lang].length,dict.en.length,lang);assert.ok(dict[lang].every(s=>typeof s==='string'&&s.trim()),lang)}
  else if(typeof dict.en==='object')for(const key of Object.keys(dict.en))assert.ok(dict[lang][key],lang+' '+key);
 }
 assert.equal(speechLocales.fr,'fr-FR');assert.equal(speechLocales.de,'de-DE');assert.equal(speechLocales.es,'es-ES');
});
