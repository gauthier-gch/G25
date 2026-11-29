import { doc, serverTimestamp, setDoc } from 'firebase/firestore'
import { db } from './firebase'
import { syncToSheet } from './sheets'

// Enregistre la réponse à un questionnaire dans users/{uid}.{key}, puis la recopie dans le Google Sheet
export async function saveAnswer(user, profile, key, data) {
  await setDoc(
    doc(db, 'users', user.uid),
    {
      [key]: { ...data, updatedAt: serverTimestamp() },
      name: user.displayName || user.email,
    },
    { merge: true },
  )
  syncToSheet(user, { ...profile, [key]: data })
}
