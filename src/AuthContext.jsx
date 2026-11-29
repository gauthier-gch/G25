import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { doc, onSnapshot } from 'firebase/firestore'
import { auth, db } from './firebase'

const AuthContext = createContext({ user: null, loading: true, photo: null, profile: null })

export function AuthProvider({ children }) {
  const [state, setState] = useState({ user: null, loading: true })
  // Document Firestore users/{uid} (photo perso, réponses aux questionnaires…)
  // undefined = pas encore chargé
  const [profile, setProfile] = useState(undefined)

  useEffect(
    () => onAuthStateChanged(auth, (user) => setState({ user, loading: false })),
    [],
  )

  const uid = state.user?.uid
  useEffect(() => {
    setProfile(undefined)
    if (!uid) return
    return onSnapshot(
      doc(db, 'users', uid),
      (snap) => setProfile(snap.data() || {}),
      () => setProfile({}),
    )
  }, [uid])

  // Photo choisie par l'utilisateur (prioritaire sur celle du compte Google)
  const photo = profile?.photo || state.user?.photoURL || null

  return (
    <AuthContext.Provider
      value={{ ...state, photo, profile: profile ?? null, profileLoaded: profile !== undefined }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
