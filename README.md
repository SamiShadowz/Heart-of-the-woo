# Heart of the Woo

On-demand snow shoveling and winter storm dispatch for Worcester, MA. Version 0.1 is a mobile-first React demo: neighbors book a shoveler, follow the job in chat, then rate and tip. Operators run surge pricing, service rates, and the live dispatch queue. Both sides share one state store saved in `localStorage`.

## Stack

- React 19 + Vite
- Tailwind CSS
- `lucide-react` icons
- Plus Jakarta Sans and JetBrains Mono (loaded in `index.html`)

## Local setup

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Vite serves the app at `http://localhost:5173`. The phone frame is centered on desktop and full-width on a phone.

Other scripts:

```bash
npm run build    # production bundle in dist/
npm run preview  # serve the production bundle
```

## How to try the flow

Use the **Tester** bar at the top to move between **Neighbor** and **Operator**. **Reset Demo Data** restores sample services, surge, and the dispatch queue.

1. On **Operator**, toggle storm surge or edit a base price.
2. Switch to **Neighbor**. The storm banner and service prices update immediately.
3. Enter a Worcester address, pick a service, and press **Request Shoveler**.
4. On the live job, send a chat message or tap a quick reply, then **Simulate next stage** (or advance the same job from the operator queue) through Booked, En Route, In Progress, and Completed.
5. Rate the shoveler, pick a tip, and press **Submit & Complete**. Revenue and tips on the operator board include that job, and the neighbor returns to booking.

Prices for a job are locked when it is booked. Later price edits apply to the next request.

## Deploy

The app is a static Vite build. `npm run build` writes `dist/`. No server or environment variables are required.

### Vercel

1. Import this repository.
2. Framework preset: **Vite**.
3. Build command: `npm run build`.
4. Output directory: `dist`.
5. Deploy. There is no client-side router, so no rewrite rules are required.

### Netlify

1. Import this repository.
2. Build command: `npm run build`.
3. Publish directory: `dist`.
4. Deploy.

## Project layout

```
src/App.jsx                         Shared state, localStorage, tester switcher
src/data/mockData.js                Services, surge presets, sample queue
src/components/HomeBooking.jsx      Address, storm banner, service picker
src/components/ActiveJobChat.jsx    Progress, shoveler card, chat
src/components/RatingTipping.jsx    Photo, receipt, stars, tip
src/components/OperatorDashboard.jsx  KPIs, surge, prices, queue
```
