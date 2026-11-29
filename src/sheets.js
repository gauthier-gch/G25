import { PRESENCE_OPTIONS, findSign } from './questionnaires'

// URL du script Google Apps Script relié au Google Sheet (cf. apps-script/Code.gs et README).
// Si elle n'est pas renseignée, la synchro est simplement désactivée.
const SHEET_URL = import.meta.env.VITE_GSHEET_URL

// Colonnes envoyées pour chaque questionnaire (clé = en-tête de colonne dans le Sheet)
const FORMS = {
  presence: (data) => {
    const o = PRESENCE_OPTIONS[data.answer]
    return { form: 'FORM1', 'Présent ?': o ? `${o.label} ${o.emoji}` : '' }
  },
  identity: (data) => {
    const s = findSign(data.sign)
    return {
      form: 'FORM2',
      Prénom: data.firstName || '',
      Nom: data.lastName || '',
      Surnom: data.nickname || '',
      'Signe astro': s ? `${s.emoji} ${s.label}` : '',
    }
  },
}

// Envoie la réponse au Google Sheet : une ligne par personne et par onglet, mise à jour via l'UID
export function syncToSheet(user, key, data) {
  if (!SHEET_URL || !FORMS[key]) return
  const { form, ...answers } = FORMS[key](data)
  const payload = {
    form,
    row: {
      UID: user.uid,
      Email: user.email || '',
      Compte: user.displayName || '',
      ...answers,
      'Mis à jour le': new Date().toISOString(),
    },
  }
  // Apps Script ne gère pas le CORS : envoi "no-cors" en text/plain (la réponse n'est pas lisible)
  fetch(SHEET_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
  }).catch((err) => console.error('Synchro Google Sheet impossible', err))
}
