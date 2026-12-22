/**
 * KnoxHacks 2027 — Google Sheet copy of website registrations.
 *
 * This is a Google Apps Script webhook that runs inside the registration
 * spreadsheet. The Cloudflare Worker calls it after each new registration.
 * It can only ADD or UPDATE a row, and it needs the shared secret.
 *
 * Setup (short version; full steps are in docs/05-registration-platform-recommendation.md):
 *   1. Open the spreadsheet -> Extensions -> Apps Script.
 *   2. Paste this file. Replace PASTE_SYNC_SECRET_HERE with the secret the
 *      Tech Lead sends you.
 *   3. Deploy -> New deployment -> Web app.
 *      Execute as: Me.  Who has access: Anyone.
 *   4. Send the web app URL to the Tech Lead.
 */

const SYNC_SECRET = 'PASTE_SYNC_SECRET_HERE';
const SHEET_NAME = 'Registrations';

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    let body;
    try {
      body = JSON.parse(e.postData.contents);
    } catch (parseError) {
      return reply({ ok: false, error: 'bad-json' });
    }

    if (!body || body.secret !== SYNC_SECRET) {
      return reply({ ok: false, error: 'forbidden' });
    }

    const record = body.record;
    if (!record || record.id === undefined || record.id === null) {
      return reply({ ok: false, error: 'bad-record' });
    }

    const book = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = book.getSheetByName(SHEET_NAME) || book.insertSheet(SHEET_NAME);

    // First run: write the header row. `id` is always column A.
    let headers = [];
    if (sheet.getLastRow() === 0) {
      headers = ['id'].concat(Object.keys(record).filter(function (key) { return key !== 'id'; }));
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.setFrozenRows(1);
    } else {
      headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].filter(String);
    }

    // Form gained a new field: add a new column instead of dropping the value.
    Object.keys(record).forEach(function (key) {
      if (headers.indexOf(key) === -1) {
        headers.push(key);
        sheet.getRange(1, headers.length).setValue(key);
      }
    });

    // Idempotent: a retry with the same database id updates the existing row.
    let existingRow = 0;
    if (sheet.getLastRow() > 1) {
      const ids = sheet
        .getRange(2, 1, sheet.getLastRow() - 1, 1)
        .getValues()
        .flat()
        .map(String);
      existingRow = ids.indexOf(String(record.id)) + 1; // 0 means not found
      if (existingRow > 0) existingRow += 1; // range starts at row 2
    }

    // Update: replace only the columns present in the record so organizer
    // columns (status, notes…) keep the values the registration lead typed.
    if (existingRow > 0) {
      const current = sheet.getRange(existingRow, 1, 1, headers.length).getValues()[0];
      const merged = headers.map(function (key, index) {
        if (Object.prototype.hasOwnProperty.call(record, key)) {
          const value = record[key];
          return value === undefined || value === null ? '' : value;
        }
        return current[index];
      });
      sheet.getRange(existingRow, 1, 1, headers.length).setValues([merged]);
      return reply({ ok: true, updated: true });
    }

    const values = headers.map(function (key) {
      const value = record[key];
      return value === undefined || value === null ? '' : value;
    });

    sheet.appendRow(values);
    return reply({ ok: true });
  } catch (error) {
    return reply({ ok: false, error: 'failed' });
  } finally {
    lock.releaseLock();
  }
}

function reply(object) {
  return ContentService.createTextOutput(JSON.stringify(object)).setMimeType(
    ContentService.MimeType.JSON,
  );
}
