# Docket: read this first

Context for any teammate (or teammate's AI) opening this repo. Last updated 16 Dec 2026.

## What we are building
Docket is a mobile web app (PWA) for people in Tamil Nadu, many of whom find reading hard. It tells them which government certificate they can apply for, which papers to get first, in what order and where, then helps them copy their details into the real form. Buildathon 1.0 finale, 10:00 to 18:00 IST. **Stop adding features at 17:00.**

Judged on: first useful screen under 3s on a cheap Android phone, Tamil + Hindi + English (content too), core task works offline and syncs later, tested with 3 real users on film.

## Design
https://claude.ai/artifact/1ocvaJPMJcn6vzvqwsc6zE is where the screens and flow came from. **The look is now Windows Phone style and `styles.css` wins over the canvas:** white page, big light headings, flat square teal tiles (`.blocks` + `.block`), sharp corners everywhere, one saffron button per screen, a bottom tab bar where the current tab is a solid teal tile. No rounded corners, shadows, ripples, bouncing or looping animation. System fonts, body text at least 16px.

Build screens from the shared parts: `header()`, `linkRow()`, `statusChip()` in `app.js` and `.card`, `.list` + `.item`, `.steps`, `.choices`, `.info`, `.btn-main` / `.btn-plain` / `.btn-text` in `styles.css`. Get steps and progress from `getJourney(paperId)` so every screen shows the same numbers.

## Rules for every AI and every member
1. Plain HTML, CSS, JavaScript ES modules. No React, npm, build step, frameworks, CSS or icon libraries, web fonts.
2. Edit only the files your role owns. Need a change in someone else's file? Message them.
3. Simple code a student can explain to a judge. Short functions, a one-line comment above each.
4. Never invent government facts. Not in `data/rules.json` with a source = show "Ask at your e-Sevai centre". Sample data is labelled "Sample".
5. Never show anything that looks like government approval, a seal or endorsement.
6. One saffron button per screen. Every icon has a word or an aria-label. Buttons 56px tall for main actions. Status always has a word, not just a colour.
7. `git pull --rebase` before every push.

## Who owns what
| Member | Files |
|---|---|
| A (screens and look) | `index.html`, `styles.css`, `app.js`, `screens/lang.js`, `signup.js`, `home.js`, `topic.js` |
| B (rules engine) | `engine.js`, `tests.html`, `screens/paper.js`, `screens/stepmap.js` |
| C (content, languages) | `data/rules.json`, `i18n/*.json`, `i18n.js`, `speak.js` |
| D (storage, offline) | `store.js`, `sync.js`, `apps-script/Code.gs`, `screens/copy.js`, `papers.js`, `me.js`, `sw.js`, `manifest.json` |

## Run it
```
python -m http.server 8000
```
Open http://localhost:8000. Opening `index.html` by double click will NOT work.

## Done (Member A, on `main`)
- [x] Folder structure and repo
- [x] `index.html`: shell + bottom nav
- [x] `styles.css`: colour tokens + shared classes
- [x] `app.js`: hash router + shared helpers
- [x] `screens/lang.js`: language pick
- [x] `screens/signup.js`: name, birthday, place, phone, 3 questions, all set
- [x] `screens/home.js`: greeting, search, next-step card, topic tiles
- [x] `screens/topic.js`: papers in one topic

## Ready to take, on branch `design-screens` (not merged)
First versions of the B and D screens, built from the design so nobody starts from a blank file. The owner should read them, change what they like and merge or copy them. To take only your own file:
```
git fetch
git checkout origin/design-screens -- screens/paper.js
```
- `paper.js`, `stepmap.js` (B)
- `copy.js`, `papers.js`, `me.js` (D)

## Still to do
- [ ] **B**: `engine.js` (`loadRules`, `evaluate`, `getSteps`, `search`), `tests.html`. Show not-eligible reasons in `paper.js`. Feed real data into `stepmap.js` (it is all Sample now).
- [ ] **C**: `data/rules.json` with sourced facts, `i18n.js`, the three language files, `speak.js`. Keys to translate are the first argument of every `tr("some.key", "English text")` call. Check the "Why we ask" text in `signup.js` (`signup.whyGraduate`) against a real source; it came from the design and is not verified.
- [ ] **D**: `store.js`, `sync.js`, `Code.gs`, `sw.js`, `manifest.json`, finish copy / papers / me.
- [ ] **A**: translate-check all screens once C is done, deploy online.
- [ ] **Everyone**: test with 3 real users and film it.

## How the code fits together
- `app.js` reads the URL hash, finds the route and calls `render(container, params)` from the matching file in `screens/`.
- Screens import helpers from `app.js`: `tr(key, english)`, `pick(obj)`, `getLang`, `setLang`, `store`, `getRules`, `getSteps`, `speak`, `esc`, `icon`, `ICONS`, `mascot`.
- Those helpers call `i18n.js`, `store.js`, `speak.js`, `engine.js` if the function exists and use a simple fallback if it doesn't. **So just export the functions named in the contract and the screens pick them up. You don't need to edit `app.js`.**
- Always wrap user-typed text in `esc()` before putting it in HTML.

## Copy page
`#/copy` shows one block per card, `#/copy/personal` and `#/copy/aadhaar` (or `pan`, `ration`, `voter`, `licence`, `passport`) open a block. Card numbers are saved with `store.getCards()` / `store.saveCard()` in the `docket.cards` key, on the phone only. **D: never add `docket.cards` to the sync queue or send it to Apps Script.**
