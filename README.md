# Toni's Total Training Tracker — Version 82

The repository contains the Version 82 tracker application and its Netlify deployment configuration.

## Repository layout

- `site/` — the published web application: tracker, planner pages, styles, scripts, PWA manifest, service worker, bundled history seed, and app icons.
- `netlify/functions/` — Netlify Functions for shared data and reminder-related endpoints.
- `netlify.toml` — configures Netlify to publish `site/` and load functions from `netlify/functions/`.
- `package.json` — declares the Netlify Blobs dependency used by the functions.

## Deploy with Netlify

Keep this repository connected to the existing Netlify site. The included `netlify.toml` sets the publish directory to `site` and the functions directory to `netlify/functions`.

When updating the deployment, retain the existing Netlify environment variables and the existing Netlify Blobs store. Do not create a new Netlify site or clear the existing data store.

## Local development

Use Node.js and run:

```bash
npm install
npx netlify-cli dev
```

Open the local URL reported by Netlify CLI.

## Backups

Use the application's **History → Backup / Restore** control to download a full JSON backup. Keep a separate copy of that file. The CSV export is useful for workout-history records but is not a substitute for the full JSON backup.

## Version notes

This clean repository keeps one current README instead of individual historical changelog and deployment-note files. Required application pages, scripts, icons, bundled history data, and Netlify functions are retained.
