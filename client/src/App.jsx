import { useEffect, useState } from 'react'
import { createInterview, currentUser, logout } from './api'
import { loadSetup, rememberOpenInterview } from './setupStore'
import ThemePicker from './ThemePicker'
import Admin from './screens/Admin'
import Auth from './screens/Auth'
import { Navigation, Hub, route } from './prep/Hub'
import Home from './screens/Home'
import Live from './screens/Live'
import Profile from './screens/Profile'
import Report from './screens/Report'
import Setup from './screens/Setup'

const STORAGE_KEY = 'interviewer-planner-session'
const ADMIN_PATH = '/admin'

function isAdminPath() {
  return window.location.pathname === ADMIN_PATH
}

export default function App() {
  const publicRoute = route !== '/' && !isAdminPath()
  const [resumeData, setResume] = useState(null)
  const [user, setUser] = useState(null)
  const [booting, setBooting] = useState(true)
  const [screen, setScreen] = useState(() => (isAdminPath() ? 'admin' : publicRoute ? 'tools' : 'home'))
  const [authMode, setAuthMode] = useState('signup')
  const [interviewId, setInterviewId] = useState(null)

  useEffect(() => {
    currentUser()
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setBooting(false))
  }, [])

  useEffect(() => {
    if (isAdminPath() || publicRoute || location.search || location.hash) return
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return
    try {
      const saved = JSON.parse(raw)
      if (saved.screen && saved.interviewId) {
        setScreen(saved.screen)
        setInterviewId(saved.interviewId)
      }
    } catch {
      sessionStorage.removeItem(STORAGE_KEY)
    }
  }, [])

  useEffect(() => {
    if (screen === 'tools') return
    if (
      !interviewId ||
      screen === 'home' ||
      screen === 'profile' ||
      screen === 'setup' ||
      screen === 'auth' ||
      screen === 'admin'
    ) {
      sessionStorage.removeItem(STORAGE_KEY)
      return
    }
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ screen, interviewId }))
  }, [screen, interviewId])

  useEffect(() => {
    function onPop() {
      if (publicRoute) {
        window.location.reload()
        return
      }
      setInterviewId(null)
      setScreen(isAdminPath() ? 'admin' : 'home')
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  function goHome() {
    if (publicRoute || isAdminPath() || location.search || location.hash) {
      sessionStorage.removeItem(STORAGE_KEY)
      window.location.assign('/')
      return
    }
    setScreen('home')
    setInterviewId(null)
  }

  function openAdmin() {
    if (publicRoute) {
      window.location.assign(ADMIN_PATH)
      return
    }
    if (!isAdminPath()) window.history.pushState({}, '', ADMIN_PATH)
    setScreen('admin')
  }

  function openAuth(mode) {
    setAuthMode(mode)
    setScreen('auth')
  }

  function signedIn(next) {
    setUser(next)
    if (isAdminPath()) {
      setScreen('admin')
      return
    }
    setScreen(publicRoute ? 'tools' : next.profileReady ? 'home' : 'profile')
  }

  async function signOut() {
    await logout().catch(() => {})
    setUser(null)
    goHome()
  }

  function begin(interview) {
    if (location.search || location.hash || publicRoute) {
      window.history.replaceState({}, '', '/')
      document.title = 'Mock interview | Interviewer Planner'
    }
    rememberOpenInterview(interview.id)
    setInterviewId(interview.id)
    setScreen('live')
  }

  function resume(id) {
    rememberOpenInterview(id)
    setInterviewId(id)
    setScreen('live')
  }

  async function repeatInterview(interview, kind) {
    const weak = interview.questions.filter((question) => question.score != null && question.score < 5)
    if (kind === 'weak' && !weak.length) {
      throw new Error('No question scored under 5.')
    }
    const focus =
      kind === 'weak'
        ? {
            focusSkills: [...new Set(weak.map((question) => question.skill))],
            focusTopics: weak.map((question) => question.topic),
          }
        : {}
    const saved = loadSetup()
    const body = user?.profileReady
      ? {
          level: interview.level,
          round: interview.round || 'technical',
          company: user.company || '',
          jobDescription: user.jobDescription || '',
          ...focus,
        }
      : saved
        ? { ...saved, level: interview.level, ...focus }
        : null
    if (!body) {
      setScreen('setup')
      return
    }
    begin(await createInterview(body))
  }

  return (
    <div className="app">
      <header className="topbar">
        <button className="brand" onClick={goHome} type="button">
          <span className="brand-mark">I</span>
          <span>
            Interviewer Planner
            <small>Practice, then see the score</small>
          </span>
        </button>
        <ThemePicker />
        {user ? (
          <div className="account">
            <span>{user.name}</span>
            {user.admin && (
              <button className="text-btn" type="button" onClick={openAdmin}>
                Users
              </button>
            )}
            <button className="text-btn" type="button" onClick={() => setScreen('profile')}>
              Profile
            </button>
            <button className="text-btn" type="button" onClick={signOut}>
              Log out
            </button>
          </div>
        ) : (
          <div className="account">
            <button className="text-btn" type="button" onClick={() => openAuth('login')}>
              Log in
            </button>
            <button className="btn primary" type="button" onClick={() => openAuth('signup')}>
              Sign up
            </button>
          </div>
        )}
      </header>
      {['home', 'tools'].includes(screen) && <Navigation />}
      {screen === 'tools' && (
        <Hub
          user={user}
          login={() => openAuth('login')}
          onMock={(cvText, jobDescription) => {
            setResume({ cvText, jobDescription })
            setScreen('setup')
            window.scrollTo(0, 0)
          }}
        />
      )}
      {booting && screen !== 'tools' && (
        <main className="wrap">
          <p>Loading…</p>
        </main>
      )}
      {!booting && screen === 'auth' && (
        <Auth initialMode={authMode} onDone={signedIn} onBack={goHome} />
      )}
      {!booting && screen === 'profile' && user && (
        <Profile
          user={user}
          onSaved={(next) => {
            setUser(next)
            goHome()
          }}
          onCancel={user.profileReady ? goHome : undefined}
          onSkip={user.profileReady ? undefined : () => setScreen('setup')}
        />
      )}
      {!booting && screen === 'setup' && (
        <Setup
          resume={resumeData}
          onBack={goHome}
          onCreated={begin}
          onSignUp={user ? undefined : () => openAuth('signup')}
        />
      )}
      {!booting && screen === 'admin' && !user && (
        <Auth initialMode="login" purpose="admin" onDone={signedIn} onBack={goHome} />
      )}
      {!booting && screen === 'admin' && user && !user.admin && (
        <main className="wrap narrow">
          <p className="eyebrow">Admin</p>
          <h1 className="auth-title">Only an admin can open this page.</h1>
          <p className="lede">This account can practice. It cannot open the user list.</p>
          <div className="actions">
            <button className="btn primary" type="button" onClick={goHome}>
              Back home
            </button>
            <button className="text-btn" type="button" onClick={signOut}>
              Log out
            </button>
          </div>
        </main>
      )}
      {!booting && screen === 'admin' && user?.admin && <Admin onBack={goHome} />}
      {!booting && screen === 'home' && (
        <Home
          user={user}
          onEditProfile={() => setScreen('profile')}
          onPractice={() => setScreen('setup')}
          onSignUp={() => openAuth('signup')}
          onLogin={() => openAuth('login')}
          onStart={begin}
          onContinue={resume}
          onOpen={(id) => {
            setInterviewId(id)
            setScreen('report')
          }}
        />
      )}
      {!booting && screen === 'live' && (
        <Live interviewId={interviewId} onDone={() => setScreen('report')} onQuit={goHome} />
      )}
      {!booting && screen === 'report' && (
        <Report interviewId={interviewId} onHome={goHome} onRepeat={repeatInterview} />
      )}
    </div>
  )
}
