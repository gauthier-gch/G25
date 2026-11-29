import { PRESENCE_OPTIONS, findSign } from './questionnaires'

// URL du script Google Apps Script relié au Google Sheet (cf. apps-script/Code.gs et README).
// Si elle n'est pas renseignée, la synchro est simplement désactivée.
const SHEET_URL = import.meta.env.VITE_GSHEET_URL

// Envoie la ligne complète de l'utilisateur au Google Sheet (la ligne est mise à jour via l'uid)
export function syncToSheet(user, profile) {
  if (!SHEET_URL) return
  const presence = PRESENCE_OPTIONS[profile?.presence?.answer]
  const identity = profile?.identity || {}
  const sign = findSign(identity.sign)
  const row = {
    uid: user.uid,
    email: user.email || '',
    compte: user.displayName || '',
    presence: presence ? `${presence.label} ${presence.emoji}` : '',
    prenom: identity.firstName || '',
    nom: identity.lastName || '',
    surnom: identity.nickname || '',
    signe: sign ? `${sign.emoji} ${sign.label}` : '',
    maj: new Date().toISOString(),
  }
  // Apps Script ne gère pas le CORS : envoi "no-cors" en text/plain (la réponse n'est pas lisible)
  fetch(SHEET_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(row),
  }).catch((err) => console.error('Synchro Google Sheet impossible', err))
}
