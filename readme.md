# Toni's Total Training Tracker — Version 108

Version 108 adds a primary Apple Health JSON import path, historical Apple Activity rings in Progress, and imported daily activity context for coaching.

## Apple Health JSON import

Open **History → Import Apple Health JSON**, choose the JSON produced by the standalone Apple Health Extractor, review the validation summary, then select **Import validated JSON**.

The standalone extractor's documented export is `AppleHealth_Import_PENDING.json`, with `schemaVersion: 2`, a `daily` array, a `workouts` array, and optional `warnings`.

Each `daily` record contains all-day `activeCalories` and `steps`, plus `activitySummary` when Apple's actual ActivitySummary exists. The importer reads the exact ActivitySummary fields `moveCalories`, `moveGoalCalories`, `exerciseMinutes`, `exerciseGoalMinutes`, `standHours`, and `standGoalHours`. It keeps the all-day Active Energy sample total separate from the ActivitySummary Move ring value. If ActivitySummary is missing, ring completion remains unavailable rather than being estimated.

Each workout uses the extractor's stable `id`, `date`, `category`, `minutes`, `distance`, `distanceUnit`, `activeCalories`, `source`, `avgHR`, `maxHR`, and `zones` fields. The importer preserves workout IDs and uses them to update records on corrected exports. Swimming records are linked to those same IDs so repeated imports do not create another swim.

The import validates the JSON before changing tracker data. It updates matching daily dates and workout IDs, does not replace manual Daily Log entries, and does not add all-day Active Calories to workout-only Exercise calories. Daily totals and ring values are kept in the coach data store. Missing ring data remains unavailable, not zero. The extractor's optional automatic API sync is not required for this workflow; manual JSON import is the primary transfer method.
## Apple Activity Progress

The Progress tab includes historical Move, Exercise, and Stand rings, using actual imported values and goals when supplied. It also shows a rolling seven-day summary. A missing goal is displayed as unavailable rather than estimating ring completion.

## Coaching

Cardio Coach includes daily Active Calories, Exercise minutes, and steps as activity context. These metrics are not treated as recovery scores and are not added again as workout duration.

## Preserved behavior

Existing routines, workout history, strength progression, Pilates, adaptive cardio coaching, manual records, and local-first sync remain. Hydration remains in its separate application. The existing XML Apple Health import is retained as a separate option.

## Deployment

This package has not been deployed. Keep the existing Netlify Blobs store and environment configuration. Do not clear browser data or reset the remote store. Deploy only with the user's separate authorization.

## Tests

Run from this folder:

```bash
node --check site/app.js
node test_v108_apple_health_json.cjs
node test_v107_adaptive_cardio.cjs
node test_v106_features.cjs
node test_v106_coaching_progression.cjs
```
