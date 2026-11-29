import { useRef, useState } from 'react'
import { useAuth } from '../AuthContext'
import { PRESENCE_OPTIONS } from '../questionnaires'
import { saveAnswer } from '../saveAnswer'

// Distance (px) à laquelle le bouton « crotte » fuit la souris
const FLEE_DISTANCE = 30

export default function PresenceForm({ onSaved }) {
  const { user, profile } = useAuth()
  const cardRef = useRef(null)
  const poopRef = useRef(null)
  const lastFlee = useRef(0)
  const [poopPos, setPoopPos] = useState(null) // null = à sa place d'origine
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  // Téléporte le bouton « crotte » ailleurs dans la carte, sans chevaucher les autres boutons
  const flee = () => {
    const card = cardRef.current
    const poop = poopRef.current
    if (!card || !poop) return
    lastFlee.current = Date.now()
    const c = card.getBoundingClientRect()
    const b = poop.getBoundingClientRect()
    const w = b.width
    const h = b.height
    const obstacles = [...card.querySelectorAll('.presence-option:not(.poop)')].map((el) => {
      const r = el.getBoundingClientRect()
      return { left: r.left - c.left, top: r.top - c.top, right: r.right - c.left, bottom: r.bottom - c.top }
    })
    const current = { x: b.left - c.left, y: b.top - c.top }
    const margin = 8
    let best = null
    for (let i = 0; i < 40; i++) {
      const x = margin + Math.random() * Math.max(0, c.width - w - 2 * margin)
      const y = margin + Math.random() * Math.max(0, c.height - h - 2 * margin)
      const overlaps = obstacles.some(
        (o) => x < o.right + 6 && x + w > o.left - 6 && y < o.bottom + 6 && y + h > o.top - 6,
      )
      const far = Math.hypot(x - current.x, y - current.y) > Math.min(c.width, c.height) / 3
      if (!overlaps && far) {
        best = { x, y }
        break
      }
      if (!overlaps && !best) best = { x, y }
    }
    if (best) setPoopPos(best)
  }

  // Sur ordi : le bouton fuit dès que la souris s'en approche
  const onPointerMove = (e) => {
    if (e.pointerType !== 'mouse' || !poopRef.current) return
    const r = poopRef.current.getBoundingClientRect()
    const dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right)
    const dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)
    if (Math.hypot(dx, dy) < FLEE_DISTANCE) flee()
  }

  const choose = async (answer) => {
    // Un tap sur le bouton « crotte » qui vient de fuir ne doit pas valider la case en dessous
    if (Date.now() - lastFlee.current < 500 || busy) return
    setBusy(true)
    setError('')
    try {
      await saveAnswer(user, profile, 'presence', { answer })
      onSaved()
    } catch (err) {
      console.error(err)
      setError("Oups, la réponse n'a pas pu être enregistrée.")
      setBusy(false)
    }
  }

  return (
    <div className="card presence" ref={cardRef} onPointerMove={onPointerMove}>
      <p className="q-question">Seras-tu présent au meilleur weekend de l'année ?</p>
      <p className="q-hint">Le G25 of course, du 21 mai au 23 mai</p>

      <div className="presence-options">
        {Object.entries(PRESENCE_OPTIONS).map(([key, o]) => (
          <button
            key={key}
            className={`btn presence-option ${key}`}
            disabled={busy}
            onClick={() => choose(key)}
          >
            <span>
              {o.label} <span aria-hidden>{o.emoji}</span>
            </span>
          </button>
        ))}

        {/* Emplacement réservé : la carte ne change pas de taille quand le bouton fuit */}
        <div className="poop-slot">
          <button
            ref={poopRef}
            type="button"
            className={`btn presence-option poop ${poopPos ? 'fled' : ''}`}
            style={poopPos ? { left: poopPos.x, top: poopPos.y } : undefined}
            onPointerDown={flee}
            onFocus={flee}
            onClick={(e) => {
              e.preventDefault()
              flee()
            }}
          >
            <span>
              Non jsuis une crotte <span aria-hidden>💩</span>
            </span>
          </button>
        </div>
      </div>

      {error && <p className="error">{error}</p>}
    </div>
  )
}
