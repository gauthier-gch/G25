// Définition des questionnaires (onglet « Les questionnaires »)
// Les réponses sont stockées dans Firestore : users/{uid}.presence et users/{uid}.identity

export const PRESENCE_OPTIONS = {
  yes: { label: "Oui, j'ai trop hâte !!!", emoji: '🎉' },
  maybe: { label: "Je peux rien promettre pour l'instant", emoji: '😬' },
}

export const SIGNS = [
  { id: 'belier', label: 'Bélier', emoji: '♈', dates: '21 mars – 19 avril' },
  { id: 'taureau', label: 'Taureau', emoji: '♉', dates: '20 avril – 20 mai' },
  { id: 'gemeaux', label: 'Gémeaux', emoji: '♊', dates: '21 mai – 20 juin' },
  { id: 'cancer', label: 'Cancer', emoji: '♋', dates: '21 juin – 22 juillet' },
  { id: 'lion', label: 'Lion', emoji: '♌', dates: '23 juillet – 22 août' },
  { id: 'vierge', label: 'Vierge', emoji: '♍', dates: '23 août – 22 septembre' },
  { id: 'balance', label: 'Balance', emoji: '♎', dates: '23 septembre – 22 octobre' },
  { id: 'scorpion', label: 'Scorpion', emoji: '♏', dates: '23 octobre – 21 novembre' },
  { id: 'sagittaire', label: 'Sagittaire', emoji: '♐', dates: '22 novembre – 21 décembre' },
  { id: 'capricorne', label: 'Capricorne', emoji: '♑', dates: '22 décembre – 19 janvier' },
  { id: 'verseau', label: 'Verseau', emoji: '♒', dates: '20 janvier – 18 février' },
  { id: 'poissons', label: 'Poissons', emoji: '♓', dates: '19 février – 20 mars' },
]

export const findSign = (id) => SIGNS.find((s) => s.id === id)

const presenceOf = (profile) => PRESENCE_OPTIONS[profile?.presence?.answer]

const identityDone = (profile) => {
  const i = profile?.identity
  return !!(i?.firstName && i?.lastName && i?.nickname && findSign(i?.sign))
}

export const QUESTIONNAIRES = [
  {
    id: 'presence',
    title: "T'es là ?",
    isDone: (profile) => !!presenceOf(profile),
    summary: (profile) => {
      const o = presenceOf(profile)
      return `${o.label} ${o.emoji}`
    },
  },
  {
    id: 'identite',
    title: "T'es qui toi ?",
    isDone: identityDone,
    summary: (profile) => {
      const { nickname, sign } = profile.identity
      const s = findSign(sign)
      return `${nickname} · ${s.emoji} ${s.label}`
    },
  },
]

export const countTodo = (profile) => QUESTIONNAIRES.filter((q) => !q.isDone(profile)).length
