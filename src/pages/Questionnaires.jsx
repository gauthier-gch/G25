import { Link } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import { QUESTIONNAIRES } from '../questionnaires'

export default function Questionnaires() {
  const { profile, profileLoaded } = useAuth()

  return (
    <section className="page">
      <h1>
        <span aria-hidden>📝</span> Les questionnaires
      </h1>

      <div className="q-pills">
        {QUESTIONNAIRES.map((q) => {
          const done = profileLoaded && q.isDone(profile)
          return (
            <Link
              key={q.id}
              to={`/questionnaires/${q.id}`}
              className={`q-pill ${!profileLoaded ? 'loading' : done ? 'done' : 'todo'}`}
            >
              <span className="q-pill-emoji" aria-hidden>
                {!profileLoaded ? '⏳' : done ? '✅' : '⚠️'}
              </span>
              <span className="q-pill-text">
                <b>{q.title}</b>
                {profileLoaded && (
                  <small>{done ? q.summary(profile) : 'À compléter'}</small>
                )}
              </span>
              <span className="q-pill-chevron" aria-hidden>›</span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
