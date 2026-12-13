# VARDX

VARDX is a mobile-first personal fitness tracker for iOS and Android. It also runs in a browser for walkthroughs.

## Run locally

Install Node.js, then run the following from this folder.

```sh
npm ci
npm start
```

Open the QR code in a supported Expo Go client, or press `a` for an Android emulator, `i` for an iOS simulator, or `w` for the web preview. The project uses Expo SDK 57. A device requires a compatible Expo client or an SDK 57 development build. For web alone, use `npm run web`.

## Interview walkthrough

1. Set up a local profile and review its estimated targets and weekly workout plan.
2. On Home, log water and watch the goal meter and VARDX Score update.
3. Start a workout, log a set, use the rest timer, then finish the session.
4. In Nutrition, log a food and see the calorie and protein totals update.
5. Log a weight in Progress and switch the chart to view a different metric.
6. Reopen VARDX to see the saved entries. Export them from Profile if needed.

## How it works

- Expo Router uses files in `src/app` for navigation. Phone layouts use a bottom tab bar.
- `src/state/fitness-store.tsx` owns the on-device profile and dated records. AsyncStorage saves entries, and the dashboard filters them by the current local date.
- `src/services/fitness.ts` contains the estimated targets, weekly plan, and exercise catalog. `src/services/scoring.ts` contains VARDX Score and streak logic.
- The UI shares tokens and components. Reanimated drives screen reveals, press feedback, chart transitions, and progress indicators with system Reduce Motion support.

This edition uses a single on-device profile. Cloud accounts, sync, AI nutrition analysis, competitions, reminders, and photo storage are roadmap features.

Welcome screen photo from [Unsplash](https://images.unsplash.com/photo-1534438327276-14e5300c3a48).
