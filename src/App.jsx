import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './AuthContext'
import Layout from './components/Layout'
import Login from './pages/Login'
import Home from './pages/Home'
import EmptyPage from './pages/EmptyPage'
import Villa from './pages/Villa'
import Questionnaires from './pages/Questionnaires'
import Questionnaire from './pages/Questionnaire'
import { TABS } from './tabs'
import { LOGO } from './logo'

const CUSTOM_PAGES = ['/villa', '/questionnaires']

export default function App() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="splash">
        <img src={LOGO} alt="G25" className="splash-logo" />
      </div>
    )
  }

  if (!user) return <Login />

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="/villa" element={<Villa />} />
        <Route path="/questionnaires" element={<Questionnaires />} />
        <Route path="/questionnaires/:id" element={<Questionnaire />} />
        <Route path="/questionnaire" element={<Navigate to="/questionnaires" replace />} />
        {TABS.filter((t) => !CUSTOM_PAGES.includes(t.path)).map((t) => (
          <Route key={t.path} path={t.path} element={<EmptyPage {...t} />} />
        ))}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
