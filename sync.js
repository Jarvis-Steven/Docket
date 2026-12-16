// Sends the queue of ticks to a Google Sheet when there is internet.
import { getQueue, clearQueue, onChange } from "./store.js";

// Paste your Apps Script web app URL between the quotes (see apps-script/Code.gs).
const SHEET_URL = "";

let sending = false;

// How many changes are waiting, and whether the phone is online.
export function getSyncState() {
  return { waiting: getQueue().length, online: navigator.onLine };
}

// Tries to send the queue. On failure the queue stays, so nothing is lost.
export async function syncNow() {
  const queue = getQueue();
  if (!SHEET_URL || sending || !navigator.onLine || !queue.length) return;
  sending = true;
  try {
    // No custom headers: a plain text POST needs no CORS preflight.
    const response = await fetch(SHEET_URL, { method: "POST", body: JSON.stringify(queue) });
    const answer = await response.json();
    if (answer.ok) {
      clearQueue(queue.length);
      window.dispatchEvent(new Event("docket-sync"));
    }
  } catch (error) {
    console.warn("Sync failed, will try again later", error);
  }
  sending = false;
}

// Try on app start, when internet comes back, after each tick, and every 15 seconds.
export function startSync() {
  window.addEventListener("online", syncNow);
  onChange((key) => { if (key === "docket.queue") setTimeout(syncNow, 0); });
  setInterval(syncNow, 15000);
  syncNow();
}
