# Parakram 2027

DIT Pimpri’s inter-department sports festival. The public experience runs entirely in the browser with Next.js, React and TypeScript.

## Run locally

```sh
npm ci
npm run dev
```

Visit [localhost:3000](http://localhost:3000). Run `npm run lint` and `npm run build` before releasing. The public pages work without environment variables. The existing admin tools still require [Appwrite configuration](docs/APPWRITE_SETUP.md).

## Explore

- Switch athletes using the poster arrows, a horizontal swipe or arrow keys while a poster control has focus. Flick the orange smiley to scatter confetti. Select the basketball to play Keep It Up. Only the personal best is stored in this browser.
- Open `/sports` to browse the eight sports or get a random suggestion. The department links at `/#teams` lead to the previous edition’s team names.
- Drag the jersey or use the flip button on `/jersey`. Export either side as a transparent 1200 × 1440 PNG. Names and numbers stay in the browser.

## Update the event

- Edit `app/data/sports.ts` and `app/data/departments.ts` for lineup and team changes. The sticker sheet follows the sports array order.
- Keep the schedule in `app/page.tsx` and the registration status in `app/register/page.tsx` current. The historical archive in `app/data/archive.ts` came from the 2026 site and ends in 2025. Verify it with organizers before publication.
- The 2027 frontend does not collect registrations, orders or payments. The previous edition’s services and ID configuration remain in the repository. Review them before reconnecting live forms.
- Original artwork lives in [public/posters](public/posters). The [artwork prompts](docs/ARTWORK.md) document the generated illustrations. They depict imagined players and venues.
