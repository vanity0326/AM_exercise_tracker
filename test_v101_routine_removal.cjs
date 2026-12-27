const assert = require('node:assert/strict');
const library = {
  mobility_finisher: [
    { id: 'basketball-kory', name: 'Basketball (Kory)' },
    { id: 'swim-laps', name: 'Swim (Laps)' },
    { id: 'stretch', name: 'Stretch', groupId: 'superset-a' },
    { id: 'mobility', name: 'Mobility', groupId: 'superset-a' },
  ],
};
const logs = {
  // Stale, unstarted copy should follow the updated reusable routine.
  '2027-01-02': { dayId: 'mobility', entries: {}, routineOverrides: { mobility_finisher: true }, lists: { mobility_finisher: structuredClone(library.mobility_finisher) } },
  // Completed history must remain unchanged.
  '2026-12-20': { dayId: 'mobility', entries: { stretch: { sets: [{ reps: 10 }] } }, routineOverrides: { mobility_finisher: true }, lists: { mobility_finisher: structuredClone(library.mobility_finisher) } },
};
function hasRealData(day) { return Object.keys(day.entries || {}).length > 0; }
function removeFromSavedRoutine(key, id) {
  library[key] = library[key].filter(x => x.id !== id);
  for (const day of Object.values(logs)) {
    if (hasRealData(day)) continue;
    const list = day.lists?.[key];
    if (!Array.isArray(list) || !list.some(x => x.id === id)) continue;
    day.lists[key] = list.filter(x => x.id !== id);
  }
}
removeFromSavedRoutine('mobility_finisher', 'basketball-kory');
removeFromSavedRoutine('mobility_finisher', 'swim-laps');
assert.deepEqual(library.mobility_finisher.map(x => x.id), ['stretch', 'mobility']);
assert.deepEqual(logs['2027-01-02'].lists.mobility_finisher.map(x => x.id), ['stretch', 'mobility']);
assert.deepEqual(logs['2026-12-20'].lists.mobility_finisher.map(x => x.id), ['basketball-kory', 'swim-laps', 'stretch', 'mobility']);
console.log('v101 saved-routine removal regression tests passed');
