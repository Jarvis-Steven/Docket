// Docket's backend: a Google Apps Script that writes each tick as a row in a Google Sheet.
//
// How to set it up (5 minutes):
// 1. Make a new Google Sheet. Open Extensions > Apps Script.
// 2. Delete what is there, paste this whole file, press Save.
// 3. Deploy > New deployment > type: Web app. Execute as: Me. Who has access: Anyone.
// 4. Press Deploy, allow access, and copy the URL that ends in /exec.
// 5. Paste that URL into SHEET_URL at the top of sync.js, then push.

// Runs when the app sends us a POST. The body is a JSON list of ticks.
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000); // two phones at once must not write the same row
  try {
    var ticks = JSON.parse(e.postData.contents);
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) sheet.appendRow(["time", "device", "step", "done"]);
    ticks.forEach(function (tick) {
      sheet.appendRow([clean(tick.at), clean(tick.device), clean(tick.stepId), tick.done === true]);
    });
    return reply({ ok: true, rows: ticks.length });
  } catch (error) {
    return reply({ ok: false, error: String(error) });
  } finally {
    lock.releaseLock();
  }
}

// Stops text like "=1+1" from being run as a formula in the Sheet.
function clean(value) {
  var text = String(value || "").slice(0, 100);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

// Sends JSON back to the app.
function reply(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
