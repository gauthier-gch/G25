// Script Google Apps Script à coller dans le Google Sheet (Extensions > Apps Script).
// Il reçoit les réponses aux questionnaires envoyées par le site et tient une ligne par personne.

const SHEET_NAME = 'Réponses'
const KEYS = ['uid', 'email', 'compte', 'presence', 'prenom', 'nom', 'surnom', 'signe', 'maj']
const HEADERS = ['UID', 'Email', 'Compte', 'Présent ?', 'Prénom', 'Nom', 'Surnom', 'Signe astro', 'Mis à jour le']

function doPost(e) {
  const data = JSON.parse(e.postData.contents)
  if (!data.uid) return ContentService.createTextOutput('uid manquant')

  const lock = LockService.getScriptLock()
  lock.waitLock(10000)
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet()
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME)
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS)
      sheet.setFrozenRows(1)
    }

    const row = KEYS.map((k) => (k === 'maj' ? new Date(data.maj || Date.now()) : data[k] || ''))
    const count = sheet.getLastRow() - 1
    const uids = count > 0 ? sheet.getRange(2, 1, count, 1).getValues().flat() : []
    const index = uids.indexOf(data.uid)
    if (index >= 0) sheet.getRange(index + 2, 1, 1, row.length).setValues([row])
    else sheet.appendRow(row)

    return ContentService.createTextOutput('ok')
  } finally {
    lock.releaseLock()
  }
}
