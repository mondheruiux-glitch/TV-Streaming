# Islam Channel TV: DESIGN.md (locked tokens)

Canvas 1920×1080. 1rem = 16 px at 1920 wide (`font-size: width / 120`, set in `src/main.tsx`), so every size is in rem.
Colours come from the mobile app. The layout references are listed in `docs/IC-TV-IMPLEMENTATION-PLAN.md`.

## Signature
The arch from the Islam Channel logo. It marks the channel at the top of the side menu and holds the place of the live picture while it loads.
A quiet outline also holds the space until the live picture starts. Do not use it as decoration elsewhere.

## Colour
| Token | Value | Use |
|---|---|---|
| `--ink` | `#131015` | Background |
| `--surface` | `#1e1a22` | Cards, panels, resting tiles |
| `--surface-hi` | `#332c38` | Resting buttons |
| `--text` | `#ffffff` | Titles, focused items |
| `--soft` | `rgba(255,255,255,.84)` | Descriptions |
| `--muted` | `rgba(255,255,255,.68)` | Details, unfocused row titles |
| `--brand` | `#ffcc05` | Progress, selected menu item, a switch that is on. Never the focus ring |
| `--live` | `#f22949` | LIVE badge only |

## Type
Geist for the interface. Plus Jakarta Sans 800 for show titles, matching the website.
Sizes in px: 24, 28, 36, 48, 64, 84. Nothing smaller than 24.
Show titles are capitals on two lines: a large first line, then a smaller spaced line (`src/core/splitTitle.ts`). Names of 14 letters or fewer stay on one line. Everything else is sentence case.

## Layout
Side menu: icons only, 112 px wide, labels appear over the page when it has focus. Content starts at 144 on menu screens and 96 elsewhere.
Safe area 96 right, 54 top/bottom. Cards 368×207, episodes 448×252, gap 24. Radius 8 / 12 / 20, buttons are pills or circles.
Artwork fills the top 672 px and fades into the page on the left and at the bottom. Most pictures contain the show title, so `src/core/artCrop.ts` sets the crop for each one. Titleless artwork would remove the need for this.

## Screens
- Home and My List: full-screen preview of the focused item above, cards below from 548.
- Browse and Search: choices on the left, a 3-column card grid on the right. Grids move by whole rows, so no card is cut under a heading.
- Live: the picture fills the screen. Down brings up today and tomorrow over it; Back puts them away. There is no separate Schedule screen.
- Live full screen button: a browser's full screen toggle. Hidden where the browser has none, since a TV is already full screen.
- Episode player: a preview until the channel supplies videos. Artwork stands in for the picture, with timeline, play, 10 seconds back and forward, and next episode. It says it is a preview and saves no progress.
- Prayer: the website's page on one screen. The sky changes with the prayer; its colours and icons live in `Sky.tsx` and are used nowhere else.
- Prayer in the menu: an icon, the next prayer's name and its time, always visible.
- Glass: the sign-in card and the Donate card are frosted glass (`ui/Glass`). The blur is made in advance (`scripts/glass.py`), never live.
- Sign in: the website's drifting poster wall behind one glass card. Two tabs, three steps and a code; nobody types with the remote.
- Codes to scan: black on white with an empty edge, at least 28rem wide, always with the web address in words nearby on sign-in and Donate.
- Donate: a sunset mosque skyline (AI-made), the website's words, one code, one button.
- Adhkar reminder: a small card, top right, on Home and My List only. It waits for 5 still seconds, stays 14, never takes focus, comes once per prayer, and can be turned off in Settings.
- Side panels (Read more, Change city) cover the right half, keep focus inside and close with Back.

## Focus
Card: scale 1.08, 4 px white ring. Button and menu item: white fill, ink text. A round icon button shows its name underneath.
One focused item at all times.

## Motion
180 ms, `cubic-bezier(.22,1,.36,1)`, transform and opacity only. No blur, no glow, no loops. Off with reduced motion.

## Oldest engine: Chromium 76 (Samsung 2021)
Not allowed: flexbox `gap` (use grid), `aspect-ratio`, `inset`, `dvh`, `:focus-visible`, `clamp()`, `backdrop-filter`.
`npm test` fails if any of these appear.
