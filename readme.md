# Toni's Total Training Tracker — Version 83

Version 83 builds on the Version 82 application and keeps the existing Netlify deployment structure.

## What's new

- Local Apple Health `export.xml` import with streaming file reads and workout deduplication.
- Apple Health workout heart-rate zone boundaries and time-in-zone reporting.
- Latest imported Apple Watch zone boundaries update when a workout recorded with the changed settings appears in a new export.
- Imported swims are added automatically; no separate swim entry is required.
- Clearer Coach overview and a dedicated Heart Rate Zones section.

## Apple Health import

1. Export health data from the Apple Health app.
2. Extract the export ZIP on your computer.
3. In the tracker, open **Coach → Swimming → Import Apple Health workouts**.
4. Select the extracted `export.xml` file.

The XML is processed locally in the browser and is not uploaded by this import. Re-importing an export skips workouts already imported. Keep the existing Version 82 full JSON backup as a separate safety copy.

Apple Health exports include workout-specific heart-rate zone groups when available. The tracker uses those Apple-provided boundaries and durations; it does not invent zones from age. If you change Apple Watch zones, the displayed boundaries update after a later workout recorded with the new settings is included in a fresh Apple Health export and imported. Each historical workout retains the zone results recorded with that workout.

## Repository layout

- `site/` — published web application, planner pages, styles, scripts, PWA manifest, service worker, bundled history seed, and icons.
- `netlify/functions/` — Netlify Functions for shared data and reminder-related endpoints.
- `netlify.toml` — publishes `site/` and loads functions from `netlify/functions/`.
- `package.json` — Netlify Blobs dependency used by the functions.

## Deployment

Keep the repository connected to the existing Netlify site. Retain its existing environment variables and Netlify Blobs store. Do not create a new Netlify site or clear the existing data store.
