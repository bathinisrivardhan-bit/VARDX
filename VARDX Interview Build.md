# VARDX Interview Build

VARDX is a mobile-first fitness tracker built with Expo, React Native, and TypeScript. A user sets up a personal plan, records daily activity, and sees progress from the entries they log. The profile and logs stay on the device and persist when the app closes.

## Features

| Area | What you can show |
|---|---|
| Onboarding | Enter a fitness goal, activity level, training experience, and availability. Review the estimated calorie, macro, and water targets and the suggested weekly workout plan. |
| Dashboard | See today's workout, calories, protein, water, and VARDX Score. The totals update when you log an entry. |
| Workouts | Start a session, log weight and reps, use the rest timer, and finish the workout. View the session in history or create a custom workout. |
| Nutrition | Add a food to a meal and enter its calories, protein, carbohydrates, fat, and fiber. Edit or remove entries as needed. |
| Water | Log a preset or custom amount and see progress toward the daily water target. |
| Progress | Log weight and view seven-day charts for weight, calories, protein, water, workouts, and logged strength. See streaks and starter achievements. |
| Schedule | Add, edit, complete, and repeat daily tasks. |
| Profile | Edit your plan and export your data. The app follows the device's light or dark mode and respects Reduce Motion. |

## Run the project

Open Terminal in the VARDX project folder and run:

```sh
npm ci
npm start
```

Use a client compatible with Expo SDK 57 to open the QR code. Press `a` for an available Android emulator, `i` for an available iOS simulator, or `w` for the browser preview.

## Interview walkthrough

1. **Set up a profile.** Pick a fitness goal and review the estimated daily targets and weekly workout plan.
2. **Log water from Home.** Add 250 ml and point out the updated water meter and VARDX Score.
3. **Record a workout.** Start a session, log a set, show the rest timer, and finish the workout. Open the completed session from history.
4. **Log a meal.** Add a food with a calorie and protein value. Return to Home to show the updated totals.
5. **Show progress.** Log a weight, switch between chart metrics, and explain how the charts populate from saved entries.
6. **Show persistence.** Reopen the app and confirm the entries are still there.

## How it works

Expo Router manages screens and navigation. A shared state provider saves dated records with AsyncStorage. The dashboard and charts calculate their totals from those same records. The target estimates and VARDX Score live in separate modules so their formulas can change independently of the interface. Reanimated powers screen transitions and progress feedback.

## Verified

The browser walkthrough passed at seven viewport widths. It covered onboarding validation, water logging, workout sets and the rest timer, meal totals, schedule completion, chart updates, and persistence after reopening. The Android and iOS bundles compiled. Testing on physical phones is pending.
