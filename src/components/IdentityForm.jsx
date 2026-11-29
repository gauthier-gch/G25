import { useState } from 'react'
import { useAuth } from '../AuthContext'
import { SIGNS } from '../questionnaires'
import { saveAnswer } from '../saveAnswer'

// Pré-remplissage à partir du nom du compte : « Gauthier Gache » → Gauthier / Gache
function splitName(displayName = '') {
  const [first = '', ...rest] = displayName.trim().split(/\s+/)
  return { firstName: first, lastName: rest.join(' ') }
}

export default function IdentityForm({ onSaved }) {
  const { user, profile } = useAuth()
  const [values, setValues] = useState(() => {
    const saved = profile?.identity || {}
    const fromAccount = splitName(user.displayName || '')
    return {
      firstName: saved.firstName || fromAccount.firstName,
      lastName: saved.lastName || fromAccount.lastName,
      nickname: saved.nickname || '',
      sign: saved.sign || '',
    }
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }))

  const onSubmit = async (e) => {
    e.preventDefault()
    const data = {
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      nickname: values.nickname.trim(),
      sign: values.sign,
    }
    if (!data.firstName || !data.lastName || !data.nickname || !data.sign) {
      setError('Tous les champs sont obligatoires !')
      return
    }
    setBusy(true)
    setError('')
    try {
      await saveAnswer(user, profile, 'identity', data)
      onSaved()
    } catch (err) {
      console.error(err)
      setError("Oups, tes réponses n'ont pas pu être enregistrées.")
      setBusy(false)
    }
  }

  return (
    <form className="card q-form" onSubmit={onSubmit} noValidate>
      <label>
        <span className="q-question">Prénom</span>
        <input value={values.firstName} onChange={set('firstName')} autoComplete="given-name" required />
      </label>

      <label>
        <span className="q-question">Nom</span>
        <input value={values.lastName} onChange={set('lastName')} autoComplete="family-name" required />
      </label>

      <label>
        <span className="q-question">Surnom</span>
        <span className="q-hint">Par quel surnom tu aimes te faire appeler</span>
        <input
          value={values.nickname}
          onChange={set('nickname')}
          placeholder="Exemples : Spahd, G, Gaugau, Goat"
          autoComplete="nickname"
          required
        />
      </label>

      <label>
        <span className="q-question">Signe astrologique</span>
        <select value={values.sign} onChange={set('sign')} required>
          <option value="" disabled>Choisis ton signe…</option>
          {SIGNS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.emoji} {s.label} ({s.dates})
            </option>
          ))}
        </select>
      </label>

      {error && <p className="error">{error}</p>}

      <button className="btn primary" disabled={busy}>
        {busy ? 'Enregistrement…' : 'Valider ✨'}
      </button>
    </form>
  )
}
