import test from 'node:test';
import assert from 'node:assert/strict';
import { countrySearch } from '../public/country-search.js';
import { zones } from '../public/zones.js';
const countries=Object.keys(zones);
test('country search filters on prefixes, codes, local language and common aliases',()=>{
 assert.equal(countrySearch('ukr',countries,'en')[0],'UA');
 assert.equal(countrySearch('укра',countries,'ru')[0],'UA');
 assert.equal(countrySearch('кан',countries,'uk')[0],'CA');
 assert.equal(countrySearch('CANADA',countries,'uk')[0],'CA');
 assert.equal(countrySearch('USA',countries,'en')[0],'US');
 assert.equal(countrySearch('UK',countries,'en')[0],'GB');
 assert.equal(countrySearch('Czech Republic',countries,'en')[0],'CZ');
 assert.equal(countrySearch('  CA  ',countries,'en')[0],'CA');
 assert.equal(countrySearch('xyzxyz',countries,'en').length,0);
});

test('French, German and Spanish country search uses localized names even from another language',()=>{
 assert.equal(countrySearch('Allemagne',countries,'fr')[0],'DE');
 assert.equal(countrySearch('Österreich',countries,'de')[0],'AT');
 assert.equal(countrySearch('España',countries,'es')[0],'ES');
 assert.equal(countrySearch('Ucrania',countries,'en')[0],'UA');
});
