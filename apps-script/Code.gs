// Docket's database and backend: a Google Sheet, plus this small script in front of it.
//
// It keeps two tables (two tabs in the Sheet) and makes them by itself:
//   Events   = the history. One new row every time someone ticks or unticks a paper.
//   Progress = where things stand now. One row per phone and paper, updated in place.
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
    var events = table("Events", ["time", "phone", "paper", "done"]);
    var progress = table("Progress", ["phone", "paper", "done", "last updated"]);
    var rows = progress.getDataRange().getValues();
    ticks.forEach(function (tick) {
      var time = clean(tick.at), phone = clean(tick.device), paper = clean(tick.stepId), done = tick.done === true;
      events.appendRow([time, phone, paper, done]);
      saveProgress(progress, rows, [phone, paper, done, time]);
    });
    return reply({ ok: true, rows: ticks.length });
  } catch (error) {
    return reply({ ok: false, error: String(error) });
  } finally {
    lock.releaseLock();
  }
}

// Finds a tab by name, or makes it with its column headings.
function table(name, headings) {
  var book = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = book.getSheetByName(name) || book.insertSheet(name);
  if (sheet.getLastRow() === 0) sheet.appendRow(headings);
  return sheet;
}

// Updates the row for this phone and paper, or adds one if it is new.
function saveProgress(sheet, rows, row) {
  for (var i = 1; i < rows.length; i++) {
    if (rows[i][0] === row[0] && rows[i][1] === row[1]) {
      sheet.getRange(i + 1, 3, 1, 2).setValues([[row[2], row[3]]]);
      return;
    }
  }
  sheet.appendRow(row);
  rows.push(row);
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
