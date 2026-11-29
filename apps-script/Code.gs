// Script Google Apps Script : reçoit les réponses aux questionnaires envoyées par le site G25
// et tient une ligne par personne dans l'onglet du questionnaire (FORM1, FORM2).
// À coller dans le Google Sheet : Extensions > Apps Script (cf. README).

const SPREADSHEET_ID = '1YEIkC_48MH-5UkYVxJR0-Sf9fByBmZU7EN3FLHHU33E'

// Onglet de chaque questionnaire : retrouvé par son identifiant (gid dans l'URL), sinon par son nom
const TABS = {
  FORM1: 1307243922, // « T'es là ? »
  FORM2: 1699035798, // « T'es qui toi ? »
}

function doPost(e) {
  const { form, row } = JSON.parse(e.postData.contents)
  if (!(form in TABS) || !row || !row.UID) return ContentService.createTextOutput('requête invalide')
  if (row['Mis à jour le']) row['Mis à jour le'] = new Date(row['Mis à jour le'])

  const lock = LockService.getScriptLock()
  lock.waitLock(10000)
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID)
    const sheet = ss.getSheetById(TABS[form]) || ss.getSheetByName(form) || ss.insertSheet(form)

    // En-têtes (ligne 1) : on retrouve les colonnes par leur nom et on ajoute celles qui manquent
    const lastCol = sheet.getLastColumn()
    const headers = lastCol > 0
      ? sheet.getRange(1, 1, 1, lastCol).getValues()[0].map((h) => String(h).trim())
      : []
    Object.keys(row).forEach((key) => {
      if (!headers.includes(key)) {
        headers.push(key)
        sheet.getRange(1, headers.length).setValue(key).setFontWeight('bold')
      }
    })
    sheet.setFrozenRows(1)

    // Ligne de la personne (via l'UID), sinon nouvelle ligne
    const uidCol = headers.indexOf('UID') + 1
    const count = sheet.getLastRow() - 1
    const uids = count > 0 ? sheet.getRange(2, uidCol, count, 1).getValues().flat() : []
    const index = uids.indexOf(row.UID)
    const rowNumber = index >= 0 ? index + 2 : sheet.getLastRow() + 1

    // On n'écrit que les colonnes connues : les autres colonnes de la ligne ne sont pas touchées
    headers.forEach((h, i) => {
      if (h in row) sheet.getRange(rowNumber, i + 1).setValue(row[h])
    })

    return ContentService.createTextOutput('ok')
  } finally {
    lock.releaseLock()
  }
}
