const assert=require('node:assert/strict');
const lib={mobility_finisher:[{id:'basketball'}],mindful_recovery_day:[],commute_finisher:[{id:'walk'}]};
const archived=k=>`__archived_routine__${k}`;
const isArchived=k=>{const m=lib[archived(k)];return Array.isArray(m)||m?.status==='archived'};
const isDeleted=k=>lib[archived(k)]?.status==='deleted';
function archive(k){if(!k||isArchived(k)||isDeleted(k))return;const items=(Array.isArray(lib[k])?lib[k]:[]).map(x=>structuredClone(x));lib[archived(k)]={status:'archived',items};lib[k]=[];}
function restore(k){assert(isArchived(k));lib[k]=structuredClone(lib[archived(k)].items);lib[archived(k)]={status:'restored'};}
function del(k){delete lib[k];lib[archived(k)]={status:'deleted'};}
archive('mindful_recovery_day');assert(isArchived('mindful_recovery_day'));assert.deepEqual(lib[archived('mindful_recovery_day')].items,[]);restore('mindful_recovery_day');assert.deepEqual(lib.mindful_recovery_day,[]);
archive('commute_finisher');assert.equal(lib[archived('commute_finisher')].items.length,1);del('commute_finisher');assert(isDeleted('commute_finisher'));assert(!isArchived('commute_finisher'));
archive('mobility_finisher');del('mobility_finisher');assert(isDeleted('mobility_finisher'));
console.log('v94 empty/one-exercise archive and delete regression tests passed');
