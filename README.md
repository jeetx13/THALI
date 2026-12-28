# THALI

This week's hostel mess menu, rated by your floor.

**Live:** https://thali.embarko.app/

## Features
- Breakfast, lunch and dinner hero with today's dishes (India time)
- Weekly menu book with swipe, arrows, day tabs and keyboard
- A photo for every dish, 6 per page on every screen size
- 1 to 5 rating dial with no login screen
- Live floor verdicts for Ground, 1st, 2nd, 3rd floor and Terrace
- Layouts for phone and desktop

## Meal timings
| Meal | Time |
|---|---|
| Breakfast | 7:30 – 9:30 AM |
| Lunch | 12:30 – 2:30 PM |
| Dinner | 7:30 – 9:30 PM |

## How ratings work
- Only meals from the current week that have started (India time) can be rated.
- Visitors are signed in anonymously through Firebase.
- One rating per anonymous user, date and meal. Rating again replaces it, even if you change floor.
- Verdicts use the last 4 weeks. An average appears after 5 ratings.
- Best and worst meals need at least two meals with 5 ratings each.

## Tech
React 19, TypeScript, Vite 8, Tailwind CSS 4, GSAP, Firebase (Firestore and Anonymous Auth), Lucide

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:3000

## Tests
```bash
npx tsx --test src/utils/*.test.ts
```

## Project structure
- `src/data/menu.ts`: menu, floors and timings
- `src/components/`: page sections
- `src/services/`: Firebase ratings
- `src/utils/`: rating and layout logic, with tests
- `public/food/opt/`: food images
- `firestore.rules`: database security rules

## Limitations
- Ratings are self-reported. Floors are not verified.
- Clearing browser data or using another browser allows another vote.
- Week and meal-start limits are checked by the app, not by the database rules.
- Hero images are illustrative and may not match today's dishes.
- The menu and timings are sample data.

## Credits
Food images and footer artwork were generated with Gemini.
Visual style inspired by the Uniq Burger 3D website showcase.
Built with Google AI Studio and Antigravity. Deployed on Embarko.
