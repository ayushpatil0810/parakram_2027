# Parakram 2027

DIT Pimpri’s inter-department sports festival. The public experience runs entirely in the browser with Next.js, React and TypeScript.

## Run locally

```sh
npm ci
npm run dev
```

Visit [localhost:3000](http://localhost:3000). Run `npm run lint` and `npm run build` before releasing. The public pages work without environment variables. The existing admin tools still require [Appwrite configuration](docs/APPWRITE_SETUP.md).

## Explore

- Type `chaos` on the home page or triple tap the orange smiley for a four-second sticker storm. Escape ends it early. The speaker button enables the bat impact and the Chaos Mode crowd cheer for the current visit. Past Winners stays silent.
- The eleven illustrated match tickets at the bottom of the hero link to individual sports. Hover or tab to lift a ticket. On smaller screens, swipe the tickets sideways and tap one to open the sport.
- Drag the sport stickers sideways to knock them into each other. A tap still opens the sport. Move across the final Parakram wordmark to stretch the letters.
- The posters cycle automatically while in view unless reduced motion is enabled. Use the pause button, select a progress strip, swipe horizontally or press arrow keys while a poster control has focus. Flick the orange smiley to scatter confetti. Open the basketball detail page to play Keep It Up. Only the personal best is stored in this browser.
- Open `/sports` to browse the 11 sports and their eligibility or get a random suggestion. The department links at `/#teams` lead to the ten department pages.
- Drag the jersey or use the flip button on `/jersey`. Export either side as a transparent 1200 × 1440 PNG. Names and numbers stay in the browser.

## Update the event

- Edit `app/data/sports.ts` and `app/data/departments.ts` for lineup and team changes. The sticker sheets are mapped by slug in `app/components/Sticker.tsx`.
- Keep the schedule in `app/page.tsx` and the registration status in `app/register/page.tsx` current. The winners in `app/data/archive.ts` cover 2022 through 2026.
- The 2027 frontend does not collect registrations, orders or payments. The previous edition’s services and ID configuration remain in the repository. Review them before reconnecting live forms.
- Original artwork lives in [public/posters](public/posters). The [artwork prompts](docs/ARTWORK.md) document the generated illustrations. They depict imagined players and venues.

## Motion and sound

GSAP and ScrollTrigger coordinate the poster exit, scoreboard, department calls and trophy assembly. Lenis handles desktop wheel scrolling. Touch scrolling remains native. The WebGL lights render on pointer movement on fine-pointer devices. Matter.js loads as the stickers approach or when Chaos Mode starts. Reduced motion skips these enhancements and keeps navigation manual. The cricket ball uses browser view transitions where available.

The original Sound effects in `public/sounds` load only after the visitor enables audio. The clips depict a cricket bat strike and a cheering college crowd.
