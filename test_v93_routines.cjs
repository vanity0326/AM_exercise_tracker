const assert = require('node:assert/strict');
const dayDesignations = [
  {id:'upper',loggable:true},{id:'mobility',loggable:true},{id:'commute',loggable:true}
];
const library = {
  upper:[{id:'bench',name:'Bench'}],
  mobility_finisher:[{id:'basketball',name:'Basketball'},{id:'stretch',name:'Stretch'}],
  commute_finisher:[{id:'walk',name:'Walk'}],
  __archived_routine__upper:{status:'archived',items:[{id:'old',name:'Old'}]}
};
const finisherKey = id => `${id}_finisher`;
const isRoutineArchived = key => {const m=library[`__archived_routine__${key}`];return Array.isArray(m)||m?.status==='archived';};
function allRoutineListKeys(){const keys=new Set();dayDesignations.filter(d=>d.loggable).forEach(d=>{keys.add(d.id);keys.add(finisherKey(d.id));});Object.entries(library).forEach(([k,v])=>{if(k.startsWith('__archived_routine__')||!Array.isArray(v))return;keys.add(k);});return [...keys].filter(k=>!isRoutineArchived(k));}
assert(allRoutineListKeys().includes('commute_finisher'));
assert(allRoutineListKeys().includes('mobility_finisher'));
assert(!allRoutineListKeys().includes('upper'));
function removeFromRoutine(key,id){const current=library[key].find(x=>x.id===id);assert(current);const updated=library[key].filter(x=>x.id!==id);library[key]=updated;}
removeFromRoutine('mobility_finisher','basketball');
assert.deepEqual(library.mobility_finisher.map(x=>x.id),['stretch']);
function archive(key){assert(Array.isArray(library[key]));library[`__archived_routine__${key}`]={status:'archived',items:structuredClone(library[key])};library[key]=[];}
archive('commute_finisher');
assert.equal(isRoutineArchived('commute_finisher'),true);
assert.equal(library.commute_finisher.length,0);
assert.deepEqual(library.__archived_routine__commute_finisher.items,[{id:'walk',name:'Walk'}]);
function restore(key){const m=library[`__archived_routine__${key}`];library[key]=structuredClone(m.items);library[`__archived_routine__${key}`]={status:'restored'};}
restore('commute_finisher');
assert.deepEqual(library.commute_finisher,[{id:'walk',name:'Walk'}]);
assert.equal(isRoutineArchived('commute_finisher'),false);
console.log('Version 93 routine removal/archive regression tests passed.');
