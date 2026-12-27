# THALI

This week's hostel mess menu, rated by your floor.

## Features
- Breakfast, lunch and dinner hero that lists today's dishes (India time)
- Weekly menu book with page turns by swipe, arrows, day tabs or keyboard
- Dish range for each meal, with photo or text-only cards
- 1 to 5 rating dial for any started meal this week
- Floor verdict posters for Ground, 1st, 2nd, 3rd floor and Terrace
- Demo data switch, off by default, with clearly marked sample ratings
- Layouts for desktop and phone, with reduced-motion support

## Meal timings
| Meal | Time |
|---|---|
| Breakfast | 7:30 – 9:30 AM |
| Lunch | 12:30 – 2:30 PM |
| Dinner | 7:30 – 9:30 PM |

## How ratings work
- Ratings are shared by all visitors through Firebase (Firestore with silent anonymous sign-in).
- Only meals from the current week that have started (India time) can be rated.
- One rating per anonymous session for each date and meal. Rating again replaces it, even if you change floor.
- Verdicts and averages cover the last 4 weeks (28 days, India time).
- An average appears only after 5 ratings.
- Best and worst meals need at least two meals with 5 ratings each. Ties are not ranked.

## Tech
React 19, TypeScript, Vite 8, Tailwind CSS 4, Firebase, GSAP, Lucide icons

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
- `src/data/menu.ts`: menu, floors, timings and sample ratings
- `src/components/`: page sections
- `src/services/ratingsService.ts`: Firebase anonymous auth and live Firestore ratings
- `src/utils/`: rating and layout logic, with tests
- `public/food/`: food images

## Limitations
- Ratings are self-reported and shared through Firebase. Floors are not verified.
- Clearing browser data or using another browser creates a new anonymous session and allows another vote.
- Hero food images are illustrative and may not match the day's dishes.
- The menu and timings are sample data.

## Credits
Food images and footer artwork were generated with Gemini and are illustrative.
Visual style inspired by the Uniq Burger 3D website showcase.
Built with Google AI Studio.
