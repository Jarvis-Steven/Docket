# Docket: what to say to the judges

## In one line
Docket tells a student in Tamil Nadu which certificate to get first, in what order and where, in Tamil, Hindi or English, even with no internet.

## Demo, 2 minutes
Open the site once with internet before you go on stage, so the phone has its offline copy.

1. Pick **Tamil**. "My user finds English forms hard."
2. Home. "One screen says what to do next."
3. Open the **No Graduate certificate**. "Three steps, in order, plus exactly what to carry. The green or teal box is the rules engine answering *can I apply?*"
4. Press **Listen**. "For people who find reading hard."
5. **Turn on airplane mode.** Open My papers and tick Transfer certificates. "No internet, still works. It says 1 change is waiting."
6. Go back to the paper page. "The answer changed to *you can apply*. The engine ran on the phone."
7. **Copy details** tab. "Type your details once, then tap to paste them into the government form."

## How it works, in 5 files
| File | What it does | How to explain it |
|---|---|---|
| `data/rules.json` | The certificates, their rules and sources | "Facts are data. Adding a certificate means editing JSON, not code." |
| `engine.js` | Decides eligibility and the order of steps | "`getSteps` is a recursive function: before adding a paper, it adds everything that paper needs." |
| `store.js` | Saves on the phone | "localStorage. Every tick is also pushed into a queue." |
| `sync.js` + `apps-script/Code.gs` | The backend | "When internet is back, the queue is POSTed to a Google Apps Script, which writes to a Google Sheet with two tables: Events (every tick, the history) and Progress (one row per phone and paper, updated in place). The queue is only cleared if the server says ok." |
| `sw.js` | Offline | "A service worker caches every file on the first visit and answers from the cache first." |

## Questions they will probably ask
**Why no React?** It has to open in under 3 seconds on a cheap phone. Plain HTML, CSS and JS has nothing to download or build.

**What if the internet drops while syncing?** `fetch` fails, we do not clear the queue, and we try again when the phone is online and every 15 seconds.

**Where does the Aadhaar number go?** Nowhere. It stays in localStorage on the phone and is never put in the sync queue. Only step id, done or not, time and a random device id are sent.

**How do you know the government rules are right?** The No Graduate certificate comes from the DTE Tamil Nadu page linked in the app. The document lists, the Rs 60 service charge and the two timelines come from the official e-Sevai service list (tnesevai.tn.gov.in), linked in the app. That page says nothing about who can apply, so we did not invent eligibility rules for the other certificates. Anything we could not confirm is marked "Not checked yet" or says "Ask at your e-Sevai centre".

**What if the data has a mistake, like A needs B and B needs A?** The recursion keeps a `seen` set, so it stops. There is a test for it in `tests.html`.

**Did you use AI?** Yes, we used Claude Code to help write code. I can open any of these files and walk through it.

**What is not finished?** Six certificates are in, across five topics. Farming, Jobs and Health say coming soon. Only the two Education certificates ask eligibility questions so far. Tamil and Hindi need review by more native readers.

## Say this only if it is true by then
- "Ticks arrive in our Google Sheet": only after you deploy `Code.gs` and paste the URL into `sync.js`.
- "We tested with 3 people": only after you have filmed them.

## Filming 3 users, 3 minutes each
Hand them the phone and say only: "You want a fee concession for engineering. Find out what to get first." Do not help. Film the screen and their hands. Note: how long until they found the first step, where they got stuck, one sentence they said.
