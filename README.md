# Docket

**Buildathon 1.0 Finale. Statement: PS-7, Build for Bharat's Next 100 Million.**

Live demo: https://glowing-marshmallow-6c172f.netlify.app (no login)

## The problem
You go to an e-Sevai centre for one certificate and get sent home for a paper you did not know you needed. The official document lists are long and hard to read, especially for people who do not read English or do not read easily.

Docket is an installable web app that shows which paper to get first, what to carry and where to apply, in Tamil, Hindi and English.

## Setup
No install, no build step, no dependencies.

```
git clone https://github.com/Jarvis-Steven/Docket.git
cd Docket
python -m http.server 8000
```

Open http://localhost:8000. Engine tests: http://localhost:8000/tests.html

## Architecture
```mermaid
flowchart TD
  U[User on Android Chrome] --> S[screens/*.js<br>UI]
  S --> R[app.js<br>hash router]
  S --> E[engine.js<br>eligibility and step order]
  E --> D[(data/rules.json<br>certificates and sources)]
  S --> I[i18n.js + i18n/*.json<br>Tamil, Hindi, English]
  S --> L[(store.js<br>localStorage on the phone)]
  L --> Q[offline queue]
  Q -->|when online and configured| Y[sync.js]
  Y --> G[apps-script/Code.gs]
  G --> H[(Google Sheet)]
  W[sw.js<br>service worker] -. serves the app offline .-> S
```

## What works
- Ordered steps for a certificate, updated when you tick a paper you already have
- "What to carry" lists from the official [Tamil Nadu e-Sevai service list](https://www.tnesevai.tn.gov.in/citizen/Pages/ServiceList.aspx)
- Full flow in Tamil, Hindi and English, with large-text mode and a Listen button (browser speech)
- Opens and records ticks with no internet, after one online visit
- Copy-my-details screen. Aadhaar, PAN and other card numbers stay on the phone and are never queued for sync
- Installable to the home screen

## What doesn't work yet
- **The Google Sheet is not connected in the live demo.** The queue and Apps Script are written; `SHEET_URL` in `sync.js` is empty, so ticks wait on the phone
- Eligibility questions exist only for some certificates. Where we have no sourced rule, the user is told to ask at their e-Sevai centre
- Farming, Jobs and Health topics are not built
- Tamil and Hindi text has not been reviewed by a professional translator
- Listen depends on the phone having a voice installed for that language

## PS-7 must-haves

| Hard constraint | Status |
|---|---|
| 1. First useful screen under 3s, 4x CPU, throttled 4G | **Partly.** Live site, cold cache, headless Chrome with 4x CPU throttling: **2.3 s** at 9 Mbps / 165 ms, **3.5 s** at 1.6 Mbps / 150 ms (over budget). One run each on a laptop, not measured on a ₹7,000 phone |
| 2. Full flow in 2 Indian languages, content too | **Done.** Tamil and Hindi, plus English |
| 3. Works offline, syncs later without losing data | **Partly.** Offline use works and changes are queued. Sync was tested locally against the Apps Script code with a mock Sheet; not connected to a live Sheet |
| 4. Tested with 3 real users | **Not done yet** |

## Tools
Plain HTML, CSS and JavaScript. Built with the help of Claude Code.
