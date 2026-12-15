# DCAIS Certificate Portal — Google Sheet Backend Setup

This Apps Script stores all portal submissions into **one Google Sheet** with two separate formatted tabs:

- **`DCAIS Certificate - English`** — all English form submissions
- **`DCAIS Certificate - Hindi`** — all Hindi form submissions

Each tab records **13 columns** in order:
1. `Timestamp (IST)`
2. `Student Name`
3. `Grade`
4. `Section` (`N/A` if left blank)
5. `School Name with Branch`
6. `Note Acknowledged`
7. `Activity 1 Link (Comic Strip)`
8. `Activity 2 Link (One Year, One Word)`
9. `Q1` Answer
10. `Q2` Answer
11. `Q3` Answer
12. `Q4` Answer
13. `Q5` Answer

## Quick Setup (2 Minutes)

1. Open [Google Sheets](https://sheets.new) to create a new spreadsheet (e.g., **DCAIS Certificate Responses**).
2. Click **Extensions → Apps Script**.
3. Delete any starter code in `Code.gs` and paste the entire contents of [`google-apps-script/Code.gs`](Code.gs).
4. Click **Save** (`Ctrl + S`).
5. In the top toolbar dropdown, select **`setupSheets`** and click **Run** once (authorize permissions when prompted).
   - This automatically creates and formats both **`DCAIS Certificate - English`** and **`DCAIS Certificate - Hindi`** tabs.
6. Click **Deploy → New deployment**:
   - Click the gear icon → **Web app**
   - **Description**: `DCAIS Certificate Portal Backend`
   - **Execute as**: `Me`
   - **Who has access**: `Anyone`
   - Click **Deploy** and copy the **Web app URL** (ends with `/exec`).
7. Open `js/script.js` and paste that URL into `GOOGLE_SCRIPT_URL`:
   ```js
   const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/YOUR_DEPLOY_ID/exec";
   ```
8. Open your `/exec` URL in a browser tab once to confirm it returns `"status": "ok"` showing both tabs.

> **Updating later:** If you ever edit `Code.gs`, go to **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy** so your existing `/exec` URL stays the same.
