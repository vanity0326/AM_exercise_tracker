// The Exercise Tracker's only /api/data handler. Shared cross-device storage
// for Iron Log, backed by Netlify Blobs.
// GET  -> returns the current { library, logs, bank, marathon, updatedAt } JSON, or null if nothing saved yet.
// PUT  -> saves the posted { library, logs, bank, marathon } JSON, stamps updatedAt, returns it.
//
// No login/auth — this mirrors the Kory planner setup: one shared data pool,
// reachable by anyone who has the URL. Fine for personal/family use; not for
// a public app.

import { getStore } from "@netlify/blobs";

const KEY = "data";
function mergeRecord(localValue, remoteValue) {
  if (remoteValue === undefined) return localValue;
  if (localValue === undefined) return remoteValue;
  if (Array.isArray(localValue) && Array.isArray(remoteValue)) {
    const keyed = [...localValue, ...remoteValue].every(item => item && typeof item === "object" && !Array.isArray(item) && item.id != null);
    if (keyed) {
      const byId = new Map(localValue.map(item => [String(item.id), item]));
      remoteValue.forEach(item => byId.set(String(item.id), mergeRecord(byId.get(String(item.id)), item)));
      return [...byId.values()];
    }
    return remoteValue.length >= localValue.length ? remoteValue : localValue;
  }
  if (localValue && remoteValue && typeof localValue === "object" && typeof remoteValue === "object" && !Array.isArray(localValue) && !Array.isArray(remoteValue)) {
    const result = { ...localValue };
    Object.entries(remoteValue).forEach(([key, value]) => { result[key] = key in result ? mergeRecord(result[key], value) : value; });
    return result;
  }
  return remoteValue;
}
function mergeDatedRecords(localRecords, remoteRecords) {
  const result = { ...(localRecords || {}) };
  Object.entries(remoteRecords || {}).forEach(([date, record]) => { result[date] = date in result ? mergeRecord(result[date], record) : record; });
  return result;
}

export default async (req) => {
  try {
  // This dataset is read-modify-write shared state. Eventual reads can return an
  // older version for up to 60 seconds after an update, so use strong consistency.
  const store = getStore({ name: "iron-log", consistency: "strong" });

  if (req.method === "GET") {
    const data = await store.get(KEY, { type: "json", consistency: "strong" });
    return new Response(JSON.stringify(data || null), {
      headers: { "Content-Type": "application/json" },
    });
  }

  if (req.method === "PUT" || req.method === "POST") {
    let body;
    try {
      body = await req.json();
    } catch (e) {
      return new Response(JSON.stringify({ error: "Invalid JSON" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }
    // Optimistic concurrency control: every merge is based on a specific ETag.
    // If another device writes first, re-read its latest snapshot, merge again,
    // and retry rather than allowing a stale read-modify-write to win.
    for (let attempt = 0; attempt < 8; attempt++) {
      const current = await store.getWithMetadata(KEY, { type: "json", consistency: "strong" });
      const previous = current?.data || null;
      const replaceAll = body.replaceAll === true;
      const previousLibrary = previous?.library || {};
      const incomingLibrary = body.library || {};
      const previousLibraryVersion = Number(previous?.librarySnapshotVersion || 0);
      const incomingLibraryVersion = Number(body.librarySnapshotVersion || 0);
      const previousLibraryUpdatedAt = Number(previous?.libraryUpdatedAt || 0);
      const incomingLibraryUpdatedAt = Number(body.libraryUpdatedAt || 0);
      const previousLibraryKeyUpdatedAt = previous?.libraryKeyUpdatedAt || {};
      const incomingLibraryKeyUpdatedAt = body.libraryKeyUpdatedAt || {};
      let library = {};
      const libraryKeyUpdatedAt = {};
      if (replaceAll) {
        library = { ...incomingLibrary };
        Object.assign(libraryKeyUpdatedAt, incomingLibraryKeyUpdatedAt);
      } else {
        const keys = new Set([...Object.keys(previousLibrary), ...Object.keys(incomingLibrary)]);
        for (const key of keys) {
          const oldValue = previousLibrary[key];
          const newValue = incomingLibrary[key];
          const oldPresent = Object.prototype.hasOwnProperty.call(previousLibrary, key);
          const newPresent = Object.prototype.hasOwnProperty.call(incomingLibrary, key);
          const oldHasItems = Array.isArray(oldValue) && oldValue.length > 0;
          const newHasItems = Array.isArray(newValue) && newValue.length > 0;
          const oldRevision = Number(previousLibraryKeyUpdatedAt[key]) || (oldPresent ? previousLibraryUpdatedAt : 0);
          // Explicit marker objects (archived/deleted/restored) are first-class
          // values. Empty legacy arrays remain non-authoritative without a key revision.
          const newRevision = Number(incomingLibraryKeyUpdatedAt[key]) || ((newHasItems || (newPresent && !Array.isArray(newValue))) ? incomingLibraryUpdatedAt : 0);
          const staleLegacyClient = previousLibraryVersion >= 79 && incomingLibraryVersion < 79;
          const takeIncoming = !staleLegacyClient && (newRevision > oldRevision || (newRevision === oldRevision && incomingLibraryVersion >= 79 && newPresent));
          if (takeIncoming) {
            if (newPresent) library[key] = newValue;
            if (newRevision) libraryKeyUpdatedAt[key] = newRevision;
          } else {
            if (oldPresent) library[key] = oldValue;
            if (oldRevision) libraryKeyUpdatedAt[key] = oldRevision;
          }
        }
      }
      const librarySnapshotVersion = Math.max(previousLibraryVersion, incomingLibraryVersion);
      const libraryUpdatedAt = Math.max(previousLibraryUpdatedAt, incomingLibraryUpdatedAt);
      const previousBankResetVersion = Number(previous?.bankResetVersion || 0);
      const incomingBankResetVersion = Number(body.bankResetVersion || 0);
      const bankResetVersion = Math.max(previousBankResetVersion, incomingBankResetVersion);
      const previousBankUpdatedAt = Number(previous?.bankUpdatedAt || 0);
      const incomingBankUpdatedAt = Number(body.bankUpdatedAt || 0);
      let bank;
      if (replaceAll || (incomingBankUpdatedAt > 0 && incomingBankUpdatedAt >= previousBankUpdatedAt)) {
        bank = { ...(body.bank || {}) };
      } else if (previousBankUpdatedAt > 0) {
        // An older app or stale device cannot restore a deleted bank entry.
        bank = { ...(previous?.bank || {}) };
      } else if (incomingBankResetVersion >= 65) {
        bank = { ...(body.bank || {}) };
      } else if (previousBankResetVersion >= 65) {
        bank = { ...(previous?.bank || {}) };
      } else {
        bank = { ...(previous?.bank || {}), ...(body.bank || {}) };
      }
      const bankUpdatedAt = Math.max(previousBankUpdatedAt, incomingBankUpdatedAt);
      const toSave = {
        library,
        librarySnapshotVersion,
        libraryUpdatedAt,
        libraryKeyUpdatedAt,
        // Merge by date during ordinary sync so a partial cache cannot wipe
        // history. An explicit backup restore replaces the full dated dataset.
        logs: replaceAll ? (body.logs || {}) : mergeDatedRecords(previous?.logs, body.logs),
        coachData: replaceAll ? (body.coachData || {}) : mergeRecord(previous?.coachData || {}, body.coachData || {}),
        bank,
        bankUpdatedAt,
        bankResetVersion,
        classes: replaceAll
          ? (Array.isArray(body.classes) ? body.classes : [])
          : Array.isArray(body.classes) && body.classes.length
            ? body.classes
            : (previous?.classes || body.classes || []),
        marathon: replaceAll ? (body.marathon || null) : (body.marathon || previous?.marathon || null),
        dayDesignations: replaceAll
          ? (Array.isArray(body.dayDesignations) ? body.dayDesignations : [])
          : Array.isArray(body.dayDesignations) ? body.dayDesignations : (previous?.dayDesignations || []),
        updatedAt: new Date().toISOString(),
      };
      const writeOptions = current ? { onlyIfMatch: current.etag } : { onlyIfNew: true };
      const writeResult = await store.setJSON(KEY, toSave, writeOptions);
      // Netlify Blobs normally returns { modified, etag }. Some deployed SDK /
      // runtime combinations have returned undefined from setJSON, however.
      // Do not dereference that result: the strongly-consistent read below is
      // the authority for whether this exact payload reached shared storage.
      if (writeResult?.modified === false) {
        // Another tab/device won the conditional write. Give that writer time
        // to finish before re-reading, merging its version, and retrying.
        await new Promise(resolve => setTimeout(resolve, Math.min(50 * (attempt + 1), 400)));
        continue;
      }

      const verified = await store.getWithMetadata(KEY, { type: "json", consistency: "strong" });
      const payloadMatches = !!verified?.data && JSON.stringify(verified.data) === JSON.stringify(toSave);
      const resultHasEtag = typeof writeResult?.etag === "string" && writeResult.etag.length > 0;
      const etagMatches = !resultHasEtag || verified?.etag === writeResult.etag;
      if (!payloadMatches || !etagMatches) {
        // A concurrent writer may have replaced our version between the
        // conditional write and verification, or the write may not have landed.
        // Re-read, merge, and retry; never acknowledge an unverified save.
        await new Promise(resolve => setTimeout(resolve, Math.min(50 * (attempt + 1), 400)));
        continue;
      }
      return new Response(JSON.stringify({ ...verified.data, syncVerified: true }), {
        headers: { "Content-Type": "application/json", "ETag": verified.etag },
      });
    }
    return new Response(JSON.stringify({ error: "Concurrent updates prevented this save. Please retry." }), {
      status: 503,
      headers: { "Content-Type": "application/json", "Retry-After": "1" },
    });
  }

  return new Response("Method not allowed", { status: 405 });
  } catch (error) {
    // Keep the function from surfacing an opaque platform 502. The detailed
    // exception remains in Netlify function logs; clients retain local data.
    console.error("Shared tracker data operation failed", error);
    return new Response(JSON.stringify({ error: "Shared data storage is temporarily unavailable." }), {
      status: 503,
      headers: { "Content-Type": "application/json", "Retry-After": "5" },
    });
  }
};

export const config = { path: "/api/data" };
