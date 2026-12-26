# THALI

This week's hostel mess menu, rated by your floor.

## Features
- Breakfast, lunch and dinner hero with layered food scenes
- Weekly menu book with page turns by swipe, arrows, day tabs or keyboard
- Dish range for each meal
- 1 to 5 rating dial with an optional short note
- Floor verdict posters for Ground to 4th floor
- Demo data switch, off by default, with clearly marked sample ratings
- Layouts for desktop and phone, with reduced-motion support

## How ratings work
- Only meals from the current week that have started (India time) can be rated.
- One rating per browser for each date and meal. Rating again replaces it, even if you change floor.
- An average appears only after 5 ratings.
- Best and worst meals need at least two meals with 5 ratings each. Ties are not ranked.

## Tech
React 19, TypeScript, Vite 8, Tailwind CSS 4, GSAP, Lucide icons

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
- `src/utils/`: rating and layout logic, with tests
- `public/food/`: food images

## Limitations
- Ratings are self-reported and stored in one browser. They are not shared or verified floor results.
- Clearing browser data or using another browser allows another vote.
- The hero shows a fixed selection for each meal; the menu book has the day-wise menu.

## Credits
Food images and footer artwork were generated with Gemini and are illustrative.
Visual style inspired by the Uniq Burger 3D website showcase.
Built with Google AI Studio.
