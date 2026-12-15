/** Attach to a private blank spreadsheet. Run only after reading the instructions.
 * Add APIFY_TOKEN in Apps Script Project Settings > Script properties.
 * Editors can access script properties. Never share the script or file with untrusted editors.
 * This script never schedules a run or replaces an existing sheet.
 */
function onOpen() {
  SpreadsheetApp.getUi().createMenu("City data").addItem("Import current records", "importCityRows").addToUi();
}
function importCityRows() {
  const ui = SpreadsheetApp.getUi();
  const token = PropertiesService.getScriptProperties().getProperty("APIFY_TOKEN");
  if (!token) return ui.alert("Configure APIFY_TOKEN in the private script settings first.");
  const message = "Run Seattle Building Permit Review Times for up to 20 rows? This uses your Apify credits with a $0.10 maximum per run.";
  if (ui.alert(message, ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
  const input = {
  "mode": "all",
  "minPlanReviewDays": 180,
  "permitClass": "Residential",
  "maxItems": 20
};
  const response = UrlFetchApp.fetch("https://api.apify.com/v2/acts/rahul_odedra~seattle-correction-cycles/run-sync-get-dataset-items?maxTotalChargeUsd=0.10", {
    method:"post",contentType:"application/json",payload:JSON.stringify(input),
    headers:{Authorization:"Bearer " + token},muteHttpExceptions:true,followRedirects:false
  });
  if (response.getResponseCode() !== 200) throw new Error("Apify returned HTTP " + response.getResponseCode() + ". Check the run in Apify before retrying.");
  const rows = JSON.parse(response.getContentText());
  if (!Array.isArray(rows)) throw new Error("Unexpected response. Check the run before retrying.");
  if (!rows.length) return ui.alert("No matching records. Your existing sheets are unchanged.");
  const columns = [...new Set(rows.flatMap(row => Object.keys(row)))];
  const safe = value => typeof value === "string" && /^[\s]*[=+@-]/.test(value) ? "'" + value : value;
  const matrix = [columns, ...rows.map(row => columns.map(k => safe(row[k] == null ? "" : row[k])))];
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const tab = book.insertSheet("seattle-review " + Date.now());
  tab.getRange(1,1,matrix.length,columns.length).setValues(matrix);
  tab.getRange(1,1,1,columns.length).setBackground("#113845").setFontColor("#ffffff").setFontWeight("bold");
  tab.setFrozenRows(1);
  tab.getDataRange().createFilter();
  book.toast(rows.length + " records imported");
}
