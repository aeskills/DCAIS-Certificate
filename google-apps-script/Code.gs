/**
 * Google Apps Script — DCAIS Certificate Portal Response Logger
 *
 * Stores student submissions in two dedicated tabs inside one Google Sheet:
 *   - English responses -> "DCAIS Certificate - English"
 *   - Hindi responses   -> "DCAIS Certificate - Hindi"
 *
 * Columns (in order):
 *   1. Timestamp (IST)
 *   2. General Details (Student Name, Grade, Section, School Name with Branch, Note Acknowledged)
 *   3. Activity Links (Activity 1 Comic Strip Link, Activity 2 One Year One Word Link)
 *   4. All 5 Assessment Questions (stores the exact answer chosen by the student)
 *
 * RELIABILITY GUARANTEES:
 * - Uses ScriptLock + SpreadsheetApp.flush() so concurrent school lab submissions
 *   never overwrite or collide.
 * - Never relies on sheet.appendRow() (immune to active filters or blank cells);
 *   computes the exact next empty row deterministically from Timestamp & Student Name.
 * - Maps values dynamically by Row 1 header name so column order stays safe.
 *
 * DEPLOYMENT STEPS:
 * 1. Create or open your Google Sheet -> Extensions -> Apps Script.
 * 2. Delete any default code in Code.gs and paste this entire file.
 * 3. Click Save (Ctrl+S).
 * 4. Select "setupSheets" from the function dropdown at the top and click Run once
 *    (grant permission when prompted) — this immediately creates and formats both
 *    "DCAIS Certificate - English" and "DCAIS Certificate - Hindi" tabs.
 * 5. Click Deploy -> New deployment -> Select type: Web app
 *      - Description: DCAIS Certificate Portal Backend
 *      - Execute as: Me
 *      - Who has access: Anyone
 *    Click Deploy, copy the Web App URL (ending in /exec), and paste it into
 *    GOOGLE_SCRIPT_URL at the top of js/script.js.
 */

const TIMEZONE = "Asia/Kolkata";

const TAB_CONFIGS = {
  en: {
    sheetName: "DCAIS Certificate - English",
    headerBg: "#b91c1c", // Crimson header bar
    headers: [
      "Timestamp (IST)",
      "Student Name",
      "Grade",
      "Section",
      "School Name with Branch",
      "Note Acknowledged",
      "Activity 1 Link (Comic Strip)",
      "Activity 2 Link (One Year, One Word)",
      "Q1: Which of the following is NOT one of the 4Cs?",
      "Q2: How does creativity help in everyday life?",
      "Q3: What is the main use of Adobe Express in the classrooms?",
      "Q4: Which of these is not a feature of Adobe Express?",
      "Q5: How does Adobe Express help us share and engage with ideas in the digital world?"
    ],
    widths: {
      "Timestamp (IST)": 180,
      "Student Name": 200,
      "Grade": 105,
      "Section": 100,
      "School Name with Branch": 260,
      "Note Acknowledged": 135,
      "Activity 1 Link (Comic Strip)": 280,
      "Activity 2 Link (One Year, One Word)": 280,
      "Q1: Which of the following is NOT one of the 4Cs?": 210,
      "Q2: How does creativity help in everyday life?": 260,
      "Q3: What is the main use of Adobe Express in the classrooms?": 280,
      "Q4: Which of these is not a feature of Adobe Express?": 240,
      "Q5: How does Adobe Express help us share and engage with ideas in the digital world?": 280
    }
  },
  hi: {
    sheetName: "DCAIS Certificate - Hindi",
    headerBg: "#6d28d9", // Royal purple header bar to visually distinguish Hindi tab
    headers: [
      "Timestamp (IST)",
      "Student Name (छात्र/छात्रा का नाम)",
      "Grade (कक्षा)",
      "Section (वर्ग)",
      "School Name with Branch (स्कूल का पूरा नाम)",
      "Note Acknowledged (सूचना)",
      "Activity 1 Link (कॉमिक स्ट्रिप लिंक)",
      "Activity 2 Link (One Year, One Word लिंक)",
      "Q1: 'रचनात्मकता' (Creativity) का क्या मतलब है?",
      "Q2: रोज़मर्रा की ज़िंदगी में रचनात्मकता (Creativity) कैसे मदद करती है?",
      "Q3: कक्षाओं में Adobe Express का मुख्य उपयोग क्या है?",
      "Q4: इनमें से कौन-सी Adobe Express की विशेषता (Feature) नहीं है?",
      "Q5: Adobe Express डिजिटल दुनिया में विचारों को साझा करने और उनसे जुड़ने में हमारी कैसे मदद करता है?"
    ],
    widths: {
      "Timestamp (IST)": 180,
      "Student Name (छात्र/छात्रा का नाम)": 210,
      "Grade (कक्षा)": 115,
      "Section (वर्ग)": 105,
      "School Name with Branch (स्कूल का पूरा नाम)": 260,
      "Note Acknowledged (सूचना)": 145,
      "Activity 1 Link (कॉमिक स्ट्रिप लिंक)": 280,
      "Activity 2 Link (One Year, One Word लिंक)": 280,
      "Q1: 'रचनात्मकता' (Creativity) का क्या मतलब है?": 270,
      "Q2: रोज़मर्रा की ज़िंदगी में रचनात्मकता (Creativity) कैसे मदद करती है?": 270,
      "Q3: कक्षाओं में Adobe Express का मुख्य उपयोग क्या है?": 290,
      "Q4: इनमें से कौन-सी Adobe Express की विशेषता (Feature) नहीं है?": 260,
      "Q5: Adobe Express डिजिटल दुनिया में विचारों को साझा करने और उनसे जुड़ने में हमारी कैसे मदद करता है?": 290
    }
  }
};

/**
 * Manual setup helper — select "setupSheets" in the Apps Script toolbar and click Run once.
 * Creates and formats both "DCAIS Certificate - English" and "DCAIS Certificate - Hindi" tabs
 * and clears any active filter that might hide rows.
 */
function setupSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ["en", "hi"].forEach(function (langKey) {
    const cfg = TAB_CONFIGS[langKey];
    const existing = ss.getSheetByName(cfg.sheetName);
    if (existing) {
      const filter = existing.getFilter();
      if (filter) filter.remove();
    }
    getOrCreateTab_(langKey);
  });

  // Remove untouched default "Sheet1" if both DCAIS tabs now exist and Sheet1 is empty
  const defaultSheet = ss.getSheetByName("Sheet1");
  if (defaultSheet && ss.getSheets().length > 2 && defaultSheet.getLastRow() === 0) {
    ss.deleteSheet(defaultSheet);
  }

  SpreadsheetApp.flush();
}

/**
 * Reads Row 1 headers and returns a 1-based column index map: { headerText: colIndex }.
 */
function getColumnMap_(sheet) {
  const lastCol = Math.max(sheet.getLastColumn(), 1);
  const headerVals = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  const map = {};
  for (var i = 0; i < headerVals.length; i++) {
    const key = String(headerVals[i] || "").trim();
    if (key && !map[key]) {
      map[key] = i + 1;
    }
  }
  return map;
}

/**
 * Deterministically finds the next empty row at the bottom of the target tab
 * by checking Timestamp (Col 1) and Student Name (Col 2) from the bottom up.
 */
function getNextEmptyRow_(sheet, colMap, headers) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return 2;

  const tsCol = colMap[headers[0]] || 1;
  const nameCol = colMap[headers[1]] || 2;
  const maxCheckCol = Math.max(tsCol, nameCol);

  const vals = sheet.getRange(2, 1, lastRow - 1, maxCheckCol).getValues();
  for (var i = vals.length - 1; i >= 0; i--) {
    const hasTs = String(vals[i][tsCol - 1] || "").trim() !== "";
    const hasName = String(vals[i][nameCol - 1] || "").trim() !== "";
    if (hasTs || hasName) {
      return i + 3;
    }
  }
  return 2;
}

/**
 * Styles a single header cell consistently.
 */
function styleHeaderCell_(cell, title, bgHex) {
  cell
    .setValue(title)
    .setFontWeight("bold")
    .setFontColor("#ffffff")
    .setBackground(bgHex)
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle")
    .setWrap(true);
}

/**
 * Ensures the target language tab exists with all required headers and formatting.
 * Returns { sheet, colMap, cfg }.
 */
function getOrCreateTab_(langKey) {
  const key = langKey === "hi" ? "hi" : "en";
  const cfg = TAB_CONFIGS[key];
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(cfg.sheetName);

  if (!sheet) {
    sheet = ss.insertSheet(cfg.sheetName);
  }

  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, cfg.headers.length).setValues([cfg.headers]);
    const headerRange = sheet.getRange(1, 1, 1, cfg.headers.length);
    headerRange
      .setFontWeight("bold")
      .setFontColor("#ffffff")
      .setBackground(cfg.headerBg)
      .setHorizontalAlignment("center")
      .setVerticalAlignment("middle")
      .setWrap(true);
    sheet.setFrozenRows(1);
    sheet.setRowHeight(1, 42);

    cfg.headers.forEach(function (h, idx) {
      sheet.setColumnWidth(idx + 1, cfg.widths[h] || 220);
    });

    return { sheet: sheet, colMap: getColumnMap_(sheet), cfg: cfg };
  }

  // Safely append any missing standard header columns without disturbing existing rows
  var colMap = getColumnMap_(sheet);
  cfg.headers.forEach(function (h) {
    if (!colMap[h]) {
      const nextCol = sheet.getLastColumn() + 1;
      styleHeaderCell_(sheet.getRange(1, nextCol), h, cfg.headerBg);
      sheet.setColumnWidth(nextCol, cfg.widths[h] || 220);
      colMap = getColumnMap_(sheet);
    }
  });

  return { sheet: sheet, colMap: colMap, cfg: cfg };
}

/**
 * Health check endpoint — open the deployed Web App /exec URL in any browser
 * to verify both English and Hindi tabs are connected and ready.
 */
function doGet() {
  const enCtx = getOrCreateTab_("en");
  const hiCtx = getOrCreateTab_("hi");

  return ContentService.createTextOutput(
    JSON.stringify({
      status: "ok",
      service: "DCAIS Certificate Portal Response Logger",
      tabs: {
        english: {
          name: enCtx.cfg.sheetName,
          columns: Object.keys(enCtx.colMap).length,
          nextEmptyRow: getNextEmptyRow_(enCtx.sheet, enCtx.colMap, enCtx.cfg.headers),
          responsesCount: Math.max(getNextEmptyRow_(enCtx.sheet, enCtx.colMap, enCtx.cfg.headers) - 2, 0)
        },
        hindi: {
          name: hiCtx.cfg.sheetName,
          columns: Object.keys(hiCtx.colMap).length,
          nextEmptyRow: getNextEmptyRow_(hiCtx.sheet, hiCtx.colMap, hiCtx.cfg.headers),
          responsesCount: Math.max(getNextEmptyRow_(hiCtx.sheet, hiCtx.colMap, hiCtx.cfg.headers) - 2, 0)
        }
      },
      timestamp: Utilities.formatDate(new Date(), TIMEZONE, "dd-MM-yyyy hh:mm:ss a")
    })
  ).setMimeType(ContentService.MimeType.JSON);
}

/**
 * Receives student form submissions from the DCAIS Certificate Portal
 * and writes them atomically to either "DCAIS Certificate - English"
 * or "DCAIS Certificate - Hindi" based on payload.lang ("en" | "hi").
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);

    var data = {};
    if (e && e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (parseErr) {
        data = e.parameter || {};
      }
    } else if (e && e.parameter) {
      data = e.parameter;
    }

    const langKey = String(data.lang || "en").toLowerCase() === "hi" ? "hi" : "en";
    const ctx = getOrCreateTab_(langKey);
    const sheet = ctx.sheet;
    const colMap = ctx.colMap;
    const headers = ctx.cfg.headers;

    const timestamp = Utilities.formatDate(new Date(), TIMEZONE, "dd-MM-yyyy hh:mm:ss a");
    const answers = data.answers || {};

    const targetRowNum = getNextEmptyRow_(sheet, colMap, headers);
    if (targetRowNum > sheet.getMaxRows()) {
      sheet.insertRowsAfter(sheet.getMaxRows(), 100);
    }

    const totalCols = Math.max(sheet.getLastColumn(), headers.length);
    const rowValues = new Array(totalCols).fill("");

    function setByHeader(headerName, value) {
      const col = colMap[headerName];
      if (col && col <= totalCols) {
        rowValues[col - 1] = value;
      }
    }

    // 1. Timestamp
    setByHeader(headers[0], timestamp);

    // 2. General Details
    setByHeader(headers[1], String(data.name || "").trim());
    setByHeader(headers[2], String(data.grade || "").trim());
    setByHeader(headers[3], String(data.section || "N/A").trim() || "N/A");
    setByHeader(headers[4], String(data.school || "").trim());
    setByHeader(headers[5], data.noteAcknowledged === false ? "No" : "Yes");

    // 3. Activity Links
    setByHeader(headers[6], String(data.activity1Link || "").trim());
    setByHeader(headers[7], String(data.activity2Link || "").trim());

    // 4. All 5 Assessment Question Answers
    setByHeader(headers[8], String(answers.q1 || data.q1 || "").trim());
    setByHeader(headers[9], String(answers.q2 || data.q2 || "").trim());
    setByHeader(headers[10], String(answers.q3 || data.q3 || "").trim());
    setByHeader(headers[11], String(answers.q4 || data.q4 || "").trim());
    setByHeader(headers[12], String(answers.q5 || data.q5 || "").trim());

    // Keep Timestamp, Grade, and Section as plain text so values like "6th" or "01" stay intact
    [headers[0], headers[2], headers[3]].forEach(function (hName) {
      const col = colMap[hName];
      if (col) {
        sheet.getRange(targetRowNum, col).setNumberFormat("@");
      }
    });

    // Write the complete row atomically and wrap neatly
    const rowRange = sheet.getRange(targetRowNum, 1, 1, totalCols);
    rowRange.setValues([rowValues]);
    rowRange.setVerticalAlignment("middle").setWrap(true);

    // Commit before releasing lock
    SpreadsheetApp.flush();

    return ContentService.createTextOutput(
      JSON.stringify({
        status: "success",
        lang: langKey,
        sheet: ctx.cfg.sheetName,
        rowNumber: targetRowNum,
        timestamp: timestamp
      })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({
        status: "error",
        message: err && err.message ? err.message : String(err)
      })
    ).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
