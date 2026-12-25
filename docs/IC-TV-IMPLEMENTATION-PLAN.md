# Islam Channel TV: implementation plan

24 December 2026. Status: draft for your approval. No app code has been written.

**Goal:** a TV app for Islam Channel, driven by a remote, that opens on live TV and extends the existing website and mobile app.

**Approach:** one React + TypeScript app designed at 1920×1080. It reuses the mobile app's data and logic, gets a new TV interface, and is wrapped for each TV platform. Android TV / Google TV comes first, then Samsung and LG.

---

## 1. What I found

### The two existing products

| | Website | Mobile app | What the TV app does |
|---|---|---|---|
| Structure | One 19,769-line `index.html` plus some React | Clean React app; data and logic separate from screens | Build from the mobile code |
| Navigation | Home, Live TV, Explore, Article, Prayer & Adhkar | Home, Live, Explore, More | Search, Home, Live (with the schedule), Browse, My List, Donate, Profile, Settings, Prayer |
| Catalogue | 11 categories, 67 titles | Same data, exported to JSON | Same JSON |
| Look | Ink `#131015`, white buttons, red live badge, logo yellow | Same tokens in `DESIGN.md` | Same colours, larger type, new focus states |
| Sign-in | Firebase (email, Google) | Form only; it reports "not available" | Screen and code built; the TV cannot receive the sign-in yet |

### Problems that affect the TV app

1. **There are no episodes to play.** The mobile player says so on screen, and advances a timer over a still image. The channel's Dailymotion account has one public video: the live stream.
2. **The live stream is a test.** Its Dailymotion title is "Islam Channel - RTMP Livestream [TEST]". You need the production stream before launch.
3. **The schedule is a placeholder.** Two hand-written day templates alternate. The page says "All times UK (GMT)", but the code uses the device's own clock, so it is wrong outside the UK.
4. **Some numbers are not real.** "950 watching" is written into the website HTML; Dailymotion reported 8 when I checked. New users also start with invented "Continue Watching" progress. The TV app will show neither.
5. **Prayer countdowns can be wrong.** Prayer times are fetched for the chosen city but compared with the device clock. A TV set to another time zone shows the wrong next prayer.
6. **Show artwork already contains the title.** Nearly all of it is 1920×1080 with the title and logo baked in. Text placed over it would show the title twice, and portrait crops would cut the title off.

### What the local Mobbin library has

It has no real TV-screen captures that I could find. It indexes 85,751 screens, all filed under Mobile or Web. The folders named Google TV, YouTube TV, Roku, Plex and Apple TV hold phone screens in every file I opened.

I used the landscape web screens for layout, and Google's Android TV guidelines for distances and remote behaviour. Statements below about how Netflix behaves on a TV come from general knowledge, so Phase 0 includes capturing it on a real set.

| Reference (`/Volumes/work/rea/Download/mobbin/Web/…`) | What we take |
|---|---|
| `Netflix/49573_screen.webp` | Home: large billboard, two buttons, first row visible below |
| `Netflix/49582_screen.webp` (mislabelled; it is Paramount+) | Live: programme list over the playing video, with time left |
| `Disney_/83385_Watching_Video.webp` | Series page: art, Play, season tabs, horizontal episodes |
| `Paramount_/0019_Paramount____HBO_Max.webp` | "Resume S1 E7" beside "Restart" |
| `Disney_/82283_Card.webp` | Search: large field above a 4-column grid |
| `Hulu/83656_Turning_On_Off.webp` | Player: title, thin progress bar, "Up next" |

---

## 2. UX brief

**Who and where:** families on a sofa about 3 metres away, sharing one remote, often with older relatives or children. Many just want the channel on.

**Main goal:** live TV playing within one press of opening the app.

**What people see first, second, third:** what is on now → what to continue or watch next → when the next prayer is.

**What makes it different from Netflix:** prayer times are part of the TV. The next prayer is always in the side menu, and a quiet notice appears over video before each prayer.

### In version 1

Live TV, schedule, Home, Browse, Search, show pages, player, My List, prayer times, adhkar, settings.

### Left out, and why

| Feature | On TV |
|---|---|
| Donate form | QR code to the website; nobody should type card details with a remote. The website only records a pledge today: it has no payment step |
| Articles, comments, share | Not in version 1; long reading and typing suit a phone |
| Qibla compass | Dropped; a TV has no compass |
| Sign-in and sync | Phase 6. The sign-in and Profile screens exist with a demo account; linking the TV to a real account needs a backend that does not exist yet. The website also has no page for editing a profile |
| Apple TV, Roku | Separate native projects; neither can run this web app |

---

## 3. Screens

### Home

```
┌──────────────────────────────────────────────────────────────────────┐
│ [logo]  ⌕  Home  Live  Browse  Prayer  My List      Dhuhr 12:00   ⚙  │
│                                                                      │
│  ● LIVE                                                              │
│  Voices of the Dawn                     (live video, full width,     │
│  Quran & Reflections · 39 min left       dark scrim on the left)     │
│  [▶ Watch live]  [Schedule]                                          │
│                                                                      │
│  Continue watching                                                   │
│  [ card ] [ card ] [ card ] [ card ] [ ca                            │
└──────────────────────────────────────────────────────────────────────┘
```

- Focus starts on **Watch live**.
- Moving down to a row swaps the top area to a **stage** for the focused show: text on the left on solid ink, whole artwork on the right. It waits 300 ms so fast scrolling does not flicker.
- The live player is removed once focus leaves the top area, which frees the TV's video decoder.
- Rows: Continue watching (only if real), Top 10, New episodes, then Quran, History, Documentaries, Kids.

### Live

- Full-screen video. Information appears on a key press and hides after 5 seconds.
- **OK** pauses or resumes, and resuming returns to live. **Down** opens the schedule. **Left** opens the programme list over the video.
- The schedule has seven days, with Now, Next and Remind me. Reminders only work while the app is open, and the screen says so. The demo shows today and tomorrow only and has no reminders, because it has placeholder data and no real schedule feed.

### Show page

- Whole artwork on the right, text on the left. Buttons: **Resume S1 E4**, **Restart**, **My List**.
- Season tabs, then a horizontal episode row with progress bars, then More like this.
- Long descriptions open in a panel.

### Player

- Controls appear on any key. Left/Right skips 10 seconds; holding it speeds up.
- "Up next" appears 20 seconds before the end, with a cancel button.
- **Back** hides the controls first, then leaves the player.

### Browse and Search

- Browse: a list of the 11 categories on the left that changes a 3-column grid of 16:9 cards as you move. No portrait posters (see finding 6).
- Search: letter grid on the left, results updating on the right, popular titles before typing starts.

### Prayer and Adhkar

- Large next-prayer countdown, six times in one row, sky background by time of day.
- Adhkar: a small reminder after each prayer time begins, on Home and My List only, with a switch in Settings. It replaces the separate adhkar screen.
- City is chosen from the existing list, since TVs have no GPS.

### First launch

One question, "Where do you pray?", then straight to live. It can be skipped, and defaults to London.

---

## 4. Remote and focus rules

These matter more than any single screen. If focus is lost, the app is unusable.

1. Exactly one item is focused at all times, and it is always visible.
2. Each row remembers its last position. Returning from a show page restores the same card.
3. Left on the first card and Right on the last card do nothing. Rows never wrap.
4. Left from the first card opens the side menu. Moving through it does not change page; **OK** does.
5. **Back** order: close panel → previous screen → side menu → Home → leave the app.
6. On Android, Back from Home returns to the TV home screen with no "are you sure?", as Google requires.
7. The video iframe never receives focus. Our own controls sit above it.

| Action | Browser | Android TV | Samsung | LG |
|---|---|---|---|---|
| Move / select | Arrows / Enter | D-pad | Arrows / Enter | Arrows / Enter |
| Back | Escape | Sent by the shell | 10009 | 461 |
| Play/pause | Space | 179 | 10252, 415, 19 | 415, 19 |

---

## 5. Design tokens (new `DESIGN.md`)

Colours are unchanged from mobile. Sizes are pixels on a 1920×1080 canvas.

| Token | Value |
|---|---|
| Safe area | 96 left/right, 54 top/bottom. Backgrounds and rows may run past it |
| Type | 24 caption · 28 body · 36 row title · 48 page title · 88 hero. Nothing below 24 |
| Fonts | Geist for the interface, Cormorant Garamond for hero titles, Amiri for Arabic |
| Card | 368×207, gap 24: four full cards and part of a fifth |
| Radius | 8 small · 12 card · 20 panel; buttons are pills |
| Focused card | Scale 1.08, 4 px white ring, title turns white |
| Focused button | White fill, ink text; unfocused is 12% white |
| Yellow `#ffcc05` | Selected tab, progress bars, next prayer. Never the focus ring |
| Red `#f22949` | LIVE badge only |
| Motion | 180 ms, `cubic-bezier(.22,1,.36,1)`, transform and opacity only |

No glass blur, no glows, no looping animation. They look cheap at this size and drop frames on TV chips.

---

## 6. Technical decisions

### Supported TVs

| Platform | Minimum | Browser engine |
|---|---|---|
| Android TV / Google TV, Android-based Fire TV | Set in Phase 5 from store rules | System WebView |
| Samsung | 2021 (Tizen 6.0) | Chromium 76 |
| LG | 2021 (webOS 6) | Chromium 79 |

This drives one important change from mobile: **no Tailwind v4.** It needs Chrome 111, and even 2024 Samsung and LG TVs run 108. The TV app uses CSS Modules with CSS variables. Flexbox `gap`, `aspect-ratio`, `inset`, `dvh` and `:focus-visible` are also banned, because they are missing at Chromium 76.

### Stack

React 19, TypeScript, Vite (build target `chrome76`), `react-router-dom` with hash routes, `@noriginmedia/norigin-spatial-navigation` 3.4 for focus (MIT; lists Samsung and LG support), `hls.js` only if we get direct streams. Vitest for logic, Playwright for remote-key tests.

### Folder layout

```
IC Streaming tv/
  DESIGN.md
  src/
    app/        App.tsx, routes.tsx, TopBar.tsx
    core/       copied from ic-mobile: types, api, schedule, seasons, search,
                store, hooks, prayer-engine, usePrayer, adhkar, JSON; new clock.ts
    platform/   keys.ts, platform.ts (exit, keep awake)
    focus/      FocusButton.tsx, FocusCard.tsx, Rail.tsx, FocusScope.tsx
    player/     source.ts, DailymotionPlayer.tsx, HlsPlayer.tsx, Controls.tsx
    screens/    Home, Live, Show, Watch, Browse, Search, MyList, Prayer, Adhkar, Settings
    styles/     tokens.css, base.css
  scripts/      make-card-images.mjs
  shells/       android/, tizen/, webos/
  tests/        unit/, remote/
```

### Contracts to fix early

```ts
// player/source.ts: screens never know which video provider is used
export type VideoSource =
  | { kind: 'dailymotion'; videoId: string }
  | { kind: 'hls'; url: string }
  | { kind: 'demo'; durationSec: number }; // demo build only

export interface PlayerHandle {
  play(): void;
  pause(): void;
  seekTo(sec: number): void; // ignored for live
  destroy(): void;
}

// core/clock.ts: fixes findings 3 and 5
export function zonedClock(now: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone, hourCycle: 'h23',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).formatToParts(now);
  const p = Object.fromEntries(parts.map((x) => [x.type, x.value]));
  return {
    dateIso: `${p.year}-${p.month}-${p.day}`,
    seconds: Number(p.hour) * 3600 + Number(p.minute) * 60 + Number(p.second),
  };
}
```

The schedule calls it with `Europe/London`, prayer times with the chosen city's time zone. Each city in `GLOBAL_CITIES` needs a time zone added, because the offline fallback currently uses the device's.

**Screen scaling:** `html { font-size: calc(100vw / 120) }`, so 1rem is 16 px at 1920 wide and 8 px at 960, and all sizes use rem. Android TV usually reports 960×540, so without this everything would be twice as large.

**Images:** a build script makes 736×414 WebP cards. The originals (14 MB for 67 shows) are used only for the stage.

---

## 7. Phases

Each phase ends with something you can try with a remote or arrow keys.

### Phase 0: prove live video works on a TV

The biggest risk, so it comes before any design work.

- [ ] Open the mobile app's Live page in a real Samsung or LG TV browser. Note whether it plays, how long it takes, and whether sound works.
- [ ] Build a bare Android shell showing only the live player, with autoplay sound allowed.
- [ ] Check that remote keys still reach the app while the Dailymotion iframe plays.
- [ ] Leave it running for 2 hours and record memory and stalls.
- [ ] Photograph Netflix, YouTube and one live-TV app on a real TV as references.

**Done when:** live plays with sound for 2 hours and Back always works. **If not:** switch to a direct HLS stream (section 8, item 2) before continuing.

### Phase 1: foundation

- [ ] Set up the project, `DESIGN.md`, tokens, scaling, and lint rules for the banned CSS.
- [ ] Copy the mobile logic into `src/core`. Remove the invented progress and the "Quran / Omar" default searches.
- [ ] Add `zonedClock`. Test it with a device clock in Tunis, London in summer, and Makkah.
- [ ] Build the key map, Back handling, side menu, `FocusButton`, `FocusCard` and `Rail`.

**Done when:** a sample page with 8 rows can be walked with arrow keys, focus never disappears, and Back follows section 4.

### Phase 2: Home and show page

- [ ] Generate card images.
- [ ] Build Home: live billboard, stage, rows.
- [ ] Build the show page: buttons, seasons, episodes, more like this, My List.
- [ ] Restore focus and scroll position on return.

**Done when:** you can go Home → row 4, card 6 → show → Back and land on the same card.

### Phase 3: Live and player

- [ ] Port the Dailymotion player behind `PlayerHandle`.
- [ ] Build Live: overlay, programme list, schedule, reminders.
- [ ] Build the player: controls, skip, progress saving, Up next.
- [ ] Handle no network, stream offline and slow start, each with a focused **Try again**.

**Done when:** unplugging the network during live shows a clear message and recovers without a restart.

### Phase 4: Browse, Search, My List, Prayer, Adhkar, Settings

- [ ] Browse and Search with the on-screen letters.
- [ ] My List with an empty state that leads to Browse.
- [ ] Prayer, city picker, adhkar, first-launch question.
- [ ] Prayer notice over video. It never takes focus and leaves after 15 seconds.
- [ ] Settings: city, calculation method, prayer notices, autoplay, clear history, Donate QR.

**Done when:** every screen passes the remote tests at 1920×1080 and 960×540.

### Phase 5: package and submit

- [ ] Android: launcher entry, 320×180 banner, bundled files, media keys, keep the screen awake only during playback.
- [ ] Samsung and LG packages. Check early that the built scripts load from inside the package.
- [ ] Test on a low-cost Android stick and a 2021 TV: Home usable within 4 seconds, no visible stutter in rows.
- [ ] Work through Google's TV quality checklist, then submit Android first.

**Done when:** the Android build is accepted for testing and the Samsung and LG builds run on real sets.

### Phase 6: later

Sign-in by QR code and short code (planned in [TV-SIGN-IN-PLAN.md](TV-SIGN-IN-PLAN.md)), synced progress and My List, adhan audio, voice search. Sync needs new Firestore collections and rules; today's rules only allow profiles and donation pledges.

---

## 8. What we need from the channel

| # | Needed | Blocks |
|---|---|---|
| 1 | The production live stream ID | Store release |
| 2 | Direct stream access. Dailymotion sells this as a plan add-on, and it needs a small server to hold the private key | Phase 3, only if Phase 0 fails |
| 3 | Video IDs for real episodes | Any on-demand viewing |
| 4 | The real broadcast schedule, as a feed or weekly file | Store release |
| 5 | Artwork without titles, ideally 1920×1080 | Nothing; improves Home |
| 6 | Developer accounts for Google, Samsung and LG, plus test TVs | Phases 0 and 5 |

**If episodes are not ready:** version 1 ships as Live + Schedule + Prayer + Adhkar, and Browse, Search and My List stay hidden. A separate demo build shows everything with a clearly labelled simulated player. Store builds never include simulated playback.

---

## 9. Risks

| Risk | Answer |
|---|---|
| The Dailymotion iframe misbehaves on TVs, shows adverts, or takes the remote | Phase 0 tests it; `VideoSource` lets us swap to HLS |
| Slow, cheap devices | Small images, simple motion, at most one video player alive |
| Focus bugs | One focus library, shared components, automated key tests from Phase 1 |
| Newest Fire TV sticks run Vega OS, not Android | Confirm with Amazon's documentation before promising Fire TV |
| Store rules on donations | QR to the website only; check each store's policy in Phase 5 |

---

## 10. Sources

- Android TV: [layouts](https://developer.android.com/design/ui/tv/guides/styles/layouts), [quality checklist](https://developer.android.com/docs/quality-guidelines/tv-app-quality)
- Engine versions: [Samsung](https://developer.samsung.com/smarttv/develop/specifications/web-engine-specifications.html), [LG](https://webostv.developer.lge.com/develop/specifications/web-api-and-web-engine)
- [Tailwind browser support](https://tailwindcss.com/docs/compatibility), [Dailymotion stream URLs](https://developers.dailymotion.com/docs/generate-stream-urls), [Norigin Spatial Navigation](https://github.com/NoriginMedia/Norigin-Spatial-Navigation)
- Your code: `../streaming app mobile/ic-mobile` and `../IC-Streaming-Web-main`

After you approve this, each phase gets its own detailed task list with tests before coding starts.
