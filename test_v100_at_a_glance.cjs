const assert = require('node:assert/strict');
const fs = require('node:fs');
const source = fs.readFileSync(require('node:path').join(__dirname, 'site/app.js'), 'utf8');
const start = source.indexOf('function overviewActivitiesFor(date) {');
const end = source.indexOf('\nfunction overviewWeekStart', start);
assert(start >= 0 && end > start, 'At a Glance activity resolver exists');
const resolver = source.slice(start, end);
assert.match(resolver, /const selectedLevelUp = dayLog\.plan\?\.levelup \|\| ""/);
assert.match(resolver, /const plannedActivities = plannedLevelUp \? \[plannedLevelUp\] : \[\]/);
assert.doesNotMatch(resolver, /dayLog\.dayId === "cardio"/);
assert.doesNotMatch(resolver, /getExerciseList\(date, finisherKey/);
assert.doesNotMatch(resolver, /: dayLog\.dayId/);

// Behavior contract: only the explicit per-date Level Up selection creates a
// planned exercise. Saved routine contents and Log day designation do not.
function resolve(plan, bank) {
  const selected = plan?.levelup || '';
  if (!selected) return [];
  if (selected.startsWith('lu-bank:')) {
    const item = bank[selected.slice('lu-bank:'.length)];
    return item?.name && !item.archived ? [item.name] : [];
  }
  return [plan.levelupName || selected];
}
const bank = { swim: { name: 'Swim (Laps)' }, ball: { name: 'Basketball (Kory)' } };
assert.deepEqual(resolve({ primary: 'cardio' }, bank), []);
assert.deepEqual(resolve({ primary: 'mob', levelup: '' }, bank), []);
assert.deepEqual(resolve({ primary: 'cardio', levelup: 'lu-bank:swim' }, bank), ['Swim (Laps)']);
assert.deepEqual(resolve({ primary: 'upper', levelup: 'lu-bank:ball' }, bank), ['Basketball (Kory)']);
console.log('v100 At a Glance plan-source regression tests passed');
