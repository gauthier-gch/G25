import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import { QUESTIONNAIRES } from '../questionnaires'
import PresenceForm from '../components/PresenceForm'
import IdentityForm from '../components/IdentityForm'

const FORMS = { presence: PresenceForm, identite: IdentityForm }

export default function Questionnaire() {
  const { id } = useParams()
  const { profileLoaded } = useAuth()
  const [saved, setSaved] = useState(false)

  const q = QUESTIONNAIRES.find((x) => x.id === id)
  if (!q) return <Navigate to="/questionnaires" replace />
  const Form = FORMS[q.id]

  return (
    <section className="page">
      <Link to="/questionnaires" className="q-back">‹ Les questionnaires</Link>
      <h1>{q.title}</h1>

      {saved ? (
        <div className="card q-saved">
          <span className="q-saved-emoji" aria-hidden>🎉</span>
          <p>Réponse enregistrée !</p>
          <Link to="/questionnaires" className="btn primary">Retour aux questionnaires</Link>
        </div>
      ) : profileLoaded ? (
        <Form onSaved={() => setSaved(true)} />
      ) : (
        <div className="placeholder">⏳</div>
      )}
    </section>
  )
}
