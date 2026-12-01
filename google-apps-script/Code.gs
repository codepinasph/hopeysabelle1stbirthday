/** Hope Ysabelle's birthday — Google Apps Script web app. */
const RSVP_SHEET = 'RSVP Responses';
const HEADERS = ['Submitted at (Manila)', 'Guest name', 'Contact number', 'Attending', 'Adults', 'Children', 'Total guests', 'Birthday wish', 'Request ID'];

// Run once from the editor of the script bound to your Google Sheet.
function setup() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  if (!book) throw new Error('Open Apps Script from your RSVP Google Sheet before running setup.');
  PropertiesService.getScriptProperties().setProperty('RSVP_SPREADSHEET_ID', book.getId());
  book.setSpreadsheetTimeZone('Asia/Manila');
  const sheet = book.getSheetByName(RSVP_SHEET) || book.insertSheet(RSVP_SHEET);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sheet.getRange(1, 1, 1, HEADERS.length).setBackground('#86569e').setFontColor('#ffffff').setFontWeight('bold').setWrap(true);
    sheet.setFrozenRows(1);
    [175,220,155,100,85,85,105,340,240].forEach((width, i) => sheet.setColumnWidth(i+1, width));
    sheet.getRange('A2:A').setNumberFormat('yyyy-mm-dd hh:mm:ss');
    sheet.getRange('C2:C').setNumberFormat('@');
  } else if (sheet.getRange(1, 1, 1, HEADERS.length).getValues()[0].join('|') !== HEADERS.join('|')) {
    throw new Error('An existing RSVP Responses sheet has different headers. Rename it before running setup.');
  }
}

function doGet() { return json_({ok:false}); }
function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents);
    const secret = PropertiesService.getScriptProperties().getProperty('RSVP_SHARED_SECRET');
    if (!secret || payload.secret !== secret) return json_({ok:false});
    return json_(saveRsvp_(payload.data));
  } catch (err) { return json_({ok:false}); }
}
function json_(data) { return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON); }

// Public-facing function: validate all inputs, append only, and never return other guests' data.
function saveRsvp_(data) {
  if (!data || typeof data !== 'object' || data.website) throw new Error('Invalid response.');
  const name = validateText_(data.guestName, 100, true);
  const contact = validateText_(data.contact, 40, false);
  const message = validateText_(data.message, 500, false);
  const requestId = validateText_(data.requestId, 100, true);
  if (!/^[a-zA-Z0-9-]{10,100}$/.test(requestId)) throw new Error('Invalid request ID.');
  const attending = data.attendance;
  if (attending !== 'Yes' && attending !== 'No') throw new Error('Invalid attendance.');
  const adults = attending === 'Yes' ? Number(data.adults) : 0;
  const children = attending === 'Yes' ? Number(data.children) : 0;
  if (![adults, children].every(n => Number.isInteger(n) && n >= 0 && n <= 10) || (attending === 'Yes' && adults + children < 1)) throw new Error('Invalid guest count.');
  const id = PropertiesService.getScriptProperties().getProperty('RSVP_SPREADSHEET_ID');
  if (!id) throw new Error('Setup is not complete.');
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sheet = SpreadsheetApp.openById(id).getSheetByName(RSVP_SHEET);
    if (!sheet) throw new Error('RSVP sheet is missing.');
    const last = sheet.getLastRow();
    // A retry after a connection failure must not write the same response twice.
    if (last > 1 && sheet.getRange(2,9,last-1,1).createTextFinder(requestId).matchEntireCell(true).findNext()) return {ok:true};
    sheet.appendRow([new Date(), sheetText_(name), sheetText_(contact), attending, adults, children, adults + children, sheetText_(message), requestId]);
    SpreadsheetApp.flush();
    return {ok:true};
  } finally { lock.releaseLock(); }
}

function validateText_(value, limit, required) {
  if (typeof value !== 'string') throw new Error('Invalid text.');
  const text = value.trim();
  if (text.length > limit || (required && !text)) throw new Error('Invalid text length.');
  return text;
}

// Write user input as text, not a formula, and preserve phone numbers' leading zero.
function sheetText_(text) { return text ? "'" + text : ''; }
