# TV sign-in: how the phone and the TV connect

**Goal:** a viewer scans the code on the TV, signs in on their phone, taps one button, and the TV signs in by itself.

**Status:** the TV side is built and tested on this computer with made-up accounts (`backend/` and `dev/`). The live website and the Firebase project have not been changed. Section 11 lists what differs from this plan.

---

## 1. The short version

The phone cannot hand its sign-in to the TV directly. A small piece of server code has to sit between them: it gives the TV a code, lets the signed-in phone approve that code, then gives the TV its own sign-in pass.

Three things have to be built:

| Part | Size | Where |
|---|---|---|
| Four small server functions | New | Firebase Cloud Functions, in the website's existing project |
| One new page, `#tv` | New | The website |
| A real code and a waiting state | Change | The TV app's sign-in screen, which already exists |

**One decision comes first.** Firebase only runs server functions on its pay-as-you-go plan, called Blaze. It has a free allowance that should cover this (section 7), but it needs a payment card on the project. See section 8.

---

## 2. What the viewer sees

| Step | TV | Phone |
|---|---|---|
| 1 | Shows a code to scan, with `WDJB-MJHT` written under it | |
| 2 | Waits | Camera opens the website at `#tv/WDJB-MJHT` |
| 3 | Waits | Signs in or creates an account. Skipped if already signed in |
| 4 | Waits | "Sign in this TV? Check that your TV shows **WDJB-MJHT**." Buttons: **Sign in this TV**, **Cancel** |
| 5 | Opens Profile with their name, within about 3 seconds | "Your TV is signed in. You can put your phone away." |

Without a camera: go to the website address followed by `/#tv` and type the eight letters.

The phone never approves by itself, even when the viewer is already signed in. Someone could send a victim the code from *their own* TV; the question and the matching letters are what stop that.

### When something goes wrong

| What happened | What the viewer sees |
|---|---|
| Nobody scans for 10 minutes | TV: "This code has expired." Button: **Get a new code**. The TV stops asking the server |
| The code was mistyped, used or expired | Phone: "This code no longer works. Get a new code on your TV." |
| The TV has no internet | TV: "No connection. Trying again." It keeps trying |
| The viewer taps Cancel | Phone: returns to the website. The TV's code simply runs out |
| The server refuses or fails | TV: "Sign-in did not work. Get a new code." |

---

## 3. How it works underneath

```
TV                         Server functions               Phone
│── tvStart ──────────────▶│ makes code + secret           │
│◀─ code, secret ──────────│                               │
│   shows the code ········│······························▶│ scans, signs in
│── tvPoll (every 3 s) ───▶│ "waiting"                     │
│                          │◀── tvApprove(code) ───────────│ taps Sign in this TV
│── tvPoll ───────────────▶│ makes a sign-in pass          │
│◀─ pass (custom token) ───│ deletes the code              │
│   signInWithCustomToken  │                               │
```

The "pass" is a Firebase **custom token**, the documented way to sign a device in to an existing account. After that the TV has its own session and stays signed in; the phone is no longer needed.

### The four functions

All are callable functions (`onCall`) in one file, `functions/src/index.ts`.

| Function | Who may call it | Takes | Gives back |
|---|---|---|---|
| `tvStart` | Anyone | nothing | `{ code, secret, expiresAt }` |
| `tvPoll` | Whoever holds the secret | `{ code, secret }` | `{ status: 'waiting' }`, `{ status: 'expired' }` or `{ status: 'approved', token }` |
| `tvApprove` | Signed-in people | `{ code }` | `{ ok: true }`, or a "not found" error |
| `signOutEverywhere` | Signed-in people | nothing | `{ ok: true }` |

### What is stored

One document per code, `tvPairings/{code}`, deleted as soon as it is used:

| Field | Value |
|---|---|
| `secretHash` | SHA-256 of the TV's secret. The secret itself is never stored |
| `status` | `waiting`, then `approved` |
| `uid` | Empty until the phone approves |
| `expiresAt` | Ten minutes after creation |

**The security rules do not change.** The website's rules already refuse everything not named in them, so neither phones nor TVs can read this collection. Only the functions can.

---

## 4. Safety rules the code must follow

1. **The code is not the key.** It is on a screen anyone in the room can photograph. Only the TV holds the secret, 32 random bytes, and `tvPoll` gives nothing without it.
2. **Eight letters from `BCDFGHJKLMNPQRSTVWXZ`**, chosen with a secure random source. No vowels, so no accidental words, and no digits to mix up with letters. That is about 25 billion codes. When typed, small letters and a missing dash are accepted.
3. **Check the expiry in the code on every call.** Firestore's automatic clean-up can take 24 hours, so it only tidies up.
4. **One use.** `tvPoll` makes the pass, deletes the document in a transaction, and returns the pass only if it was the one that deleted it.
5. **`tvApprove` runs in a transaction** and only accepts a code that is `waiting` and not expired.
6. **The account comes from the phone's verified sign-in** (`request.auth.uid`), never from anything the phone sends.
7. **Mark TV sessions.** Create the pass with `{ tv: true }`, so future rules can let a TV read a list but not delete an account.
8. **Cap the functions** at `maxInstances: 10`, so a flood of requests cannot run up a large bill.
9. **Never log** the secret, the pass or an email address.

Guessing a code gains an attacker little: they would only sign a stranger's TV into the attacker's own account.

---

## 5. What changes in each project

### TV app (this folder)

| File | Change |
|---|---|
| `src/core/firebase.ts` | New. Starts Firebase sign-in only, loaded after Home is on screen |
| `src/core/tvSignIn.ts` | New. Gets a code, asks every 3 seconds, stops when approved, expired or the screen closes |
| `src/core/site.ts` | Add `tv(code)`, giving `…/#tv/CODE`, and `…/#tv/CODE/new` for Create account |
| `src/screens/SignIn.tsx` | Show the real code, the letters under it, and the states in section 2. Remove the "cannot use it yet" text |
| `src/core/store.ts` | `useAccount` filled from Firebase instead of the demo button |
| `src/screens/Profile.tsx` | Sign out also ends the Firebase session |

- Name, email and "member since" come from the sign-in itself, so Profile needs no database access.
- Firebase sign-in adds about 26 KB (compressed) to the app, measured with a build for 2021 Samsung TVs. Whether it *runs* on one must be tested on a real set.
- The functions are called with a plain `fetch`, which avoids adding another Firebase package.
- Both tabs stay. They use the same code; only the page the phone opens on differs.

### Website (a copy first, not the live one)

| File | Change |
|---|---|
| `src/components/auth/TvLinkView.tsx` | New. If signed out, shows the existing sign-in form; if signed in, shows the question in section 2 |
| `src/App.tsx` | Show `TvLinkView` in place of the sign-in form when the address is `#tv` |
| `index.html` | Add `#tv`, `#tv/CODE` and `#tv/CODE/new` to the two places that read the address and the one that rewrites it |
| `NetflixAuthView.tsx` | Add **Sign out of all devices**, which calls `signOutEverywhere` |

**Watch out for:** the website rewrites the address to `#signin` or `#signup` when someone switches between Sign In and Create Account. If `#tv/CODE` is not handled there, the code is lost halfway through.

### New: `functions/`

Lives beside the website code, because it belongs to the website's project. It must name the website's database explicitly; that project does not use the default one.

---

## 6. Order of work

Each step can be checked before the next one starts, and nothing goes live until step 6.

- [x] **1. Local copy.** Firebase's emulators on this computer, made-up accounts. No cost, no live data.
- [x] **2. Functions.** Build the four functions with tests for: wrong secret, expired code, code used twice, two phones approving at once, and approving while signed out.
- [x] **3. TV app.** Connect the sign-in screen to the emulators. Extend the arrow-key tests to cover waiting, expired, no connection, approved and signed out.
- [ ] **4. Website page.** Build `#tv` in a copy of the website. Test signed out, signed in, new account and Google sign-in.
- [ ] **5. Test project.** Put all of it on a separate Firebase project. Try real phones (iPhone and Android) and at least one real TV. Leave the TV overnight and check it is still signed in.
- [ ] **6. Go live, with your approval each time:** functions first, then the website page, then the TV app. Each is harmless without the next one.

**Done when:** a new viewer can go from the code to their name on a real TV, a used or expired code never works, and signing out on the TV leaves the phone signed in.

### To undo it

Release the TV app with the sign-in screen as it is today, then delete the functions. The website's accounts are not affected at any point.

---

## 7. Cost

| | Free allowance | One sign-in taking a minute |
|---|---|---|
| Function calls | 2 million a month | about 22 |
| Database reads | 50,000 a day | about 22 |

By that measure, the reads run out first, at roughly 2,200 sign-ins a day. Processor time has its own allowance, and the first call after a quiet spell can take a few seconds.

- Set a **budget alert**. It sends an email; it does not stop spending.
- Confirm in the Firebase console that the free reads apply to this project's database, since it is not the default one.
- **Gemini:** this project appears to have been made by Google AI Studio. Google says linking a billing account is part of moving a project's Gemini use from the free tier to the paid one. The website's code does not call Gemini today, but check whether anything else uses a key from this project.

---

## 8. Decisions needed

| # | Question | Recommendation |
|---|---|---|
| 1 | Who owns the Firebase project, and may it move to Blaze? | The channel should own it and its billing, not one person's account |
| 2 | Test in a separate project first? | Yes. It protects real accounts |
| 3 | Can someone approve a TV before confirming their email? | Yes. Stopping them mid-way to find an email loses people, and the TV only shows their own name. Saving to the account can still require it |
| 4 | Final website address? | Decide before release. It is inside every code |

---

## 11. What was built, and how it differs

- Functions are in `backend/functions/index.js`, not TypeScript, and run in `europe-west2` (London), which the plan did not name.
- `tvStart` returns `expiresIn` (seconds) instead of a time. The TV counts the ten minutes itself, because a TV's clock can be wrong.
- A custom token is made with `{ tv: true }`. `tvApprove` refuses a caller who is a TV.
- The TV's sign-in code is in `src/core/pairing.ts`, with the screen in `src/screens/SignIn.tsx`. Firebase loads only after Home has appeared, and only for a remembered sign-in or an attempt to sign in.
- `dev/phone.html` stands in for the website's `#tv` page. It is development-only and never in a release build.
- Tests: `backend/tests/pairing.test.mjs` (10), `tests/unit/pairing.test.ts`, and `tests/remote/signin.mjs` (the whole flow between the TV and a phone, seven checks).
- Testing against the emulators showed the phone is approved and the TV signs in about two seconds later.
- Run it: `npm run signin` (the emulators), then `npm run dev:phone` (the TV app on the same address).

## 9. Not included

- **Syncing My List and progress.** Today they stay on each device; the website's database has no place for them. Signing in will show the right name, but not the phone's list. This is the natural next plan.
- **Signing out one TV from the phone.** `signOutEverywhere` signs out every device, including the phone, and a TV may take up to an hour to notice. Per-TV control needs a list of devices.
- **Several profiles in one account**, and editing the profile on the website.
- **Account deletion.** Google Play has rules about this for apps with accounts. Check the current policy before the store release.

### Ways considered and not chosen

| Way | Why not |
|---|---|
| Google's own TV sign-in | Only for Google accounts; the website also has email and password |
| Typing a password with the remote | Slow, and visible to everyone in the room |
| Putting the pass inside the QR code | Anyone who photographs the screen could use it |
| Running the functions on the website's host | Means storing a master key for all accounts there. Cloud Functions does not need one |

---

## 10. To prove early

These are not certain from the documentation, so steps 1 and 5 must show them:

1. A TV session made with a custom token still counts as "email verified" in the security rules. This plan does not depend on it, but syncing will.
2. The project allows its functions to create passes. Google documents a permission error here, fixed by giving the functions' account the "Service Account Token Creator" role.
3. The API key accepts requests from a packaged TV app, which has no normal web address.
4. The website opens fast enough from a scanned code. Its donate page took about 10 seconds in one test at phone size.

## Sources

- [Create custom tokens](https://firebase.google.com/docs/auth/admin/create-custom-tokens)
- [Manage user sessions](https://firebase.google.com/docs/auth/admin/manage-sessions)
- [Rules and sign-in](https://firebase.google.com/docs/rules/rules-and-auth)
- [Callable functions](https://firebase.google.com/docs/functions/callable) and [getting started](https://firebase.google.com/docs/functions/get-started)
- [Automatic deletion in Firestore](https://firebase.google.com/docs/firestore/ttl)
- [Firebase pricing](https://firebase.google.com/pricing) and [Gemini billing](https://ai.google.dev/gemini-api/docs/billing)
- [Google's TV sign-in](https://developers.google.com/identity/protocols/oauth2/limited-input-device)
- Website code: `src/lib/firebase.ts`, `firestore.rules`, `NetflixAuthView.tsx`, `App.tsx`, `index.html`
