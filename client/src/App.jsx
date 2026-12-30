import { lazy, Suspense, useEffect, useState } from 'react'
import { createInterview, currentUser, logout } from './api'
import { loadSetup, rememberOpenInterview } from './setupStore'
import { CodeXml } from 'lucide-react'
import SkipNavigation from './appearance/SkipNavigation'
import SiteFooter from './appearance/SiteFooter'
import ThemePicker from './ThemePicker'
const hasPracticeNote = import.meta.env.DEV || document.getElementById('root')?.hasAttribute('data-practice-note')
const hasWorkshop = import.meta.env.DEV || document.getElementById('root')?.hasAttribute('data-workshop')
const ToolWorkshop = lazy(() => import('./workshops/ToolWorkshop'))
const MorePractice = lazy(() => import('./learn/MorePractice.jsx'))
const Admin = lazy(() => import('./screens/Admin'))
const Auth = lazy(() => import('./screens/Auth'))
import { Navigation, route } from './prep/Nav'
import { routes } from './student/routes'
const Hub = lazy(() => import('./prep/Hub').then((m) => ({ default: m.Hub })))
const Students = lazy(() => import('./student/Students'))
import { articles } from './learn/paths'
import { tools } from './learn/tools'
const Learn = lazy(() => import('./learn/Learn'))
const slug = route.slice(1)
import { launchSlug } from './launch/routes.mjs'
const Contact = lazy(() => import('./contact/Contact.jsx'))
const Launch = lazy(() => import('./launch/Launch'))
const PublicTool = route === '/contact' ? Contact : launchSlug(route) ? Launch :
  Object.hasOwn(tools, slug) || articles.includes(slug)
    ? Learn
    : Object.hasOwn(routes, slug)
      ? Students
      : Hub
import Home from './screens/Home'
const Live = lazy(() => import('./screens/Live'))
const Profile = lazy(() => import('./screens/Profile'))
const Report = lazy(() => import('./screens/Report'))
const Setup = lazy(() => import('./screens/Setup'))

const STORAGE_KEY = 'interviewer-planner-session'
const ADMIN_PATH = '/admin'

function rememberScreen(value) {
  try {
    if (value) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value))
    else sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    // Storage is optional. Keep the interview available in React state.
  }
}

function isAdminPath() {
  return window.location.pathname === ADMIN_PATH
}

// Resolve a reload before mounting Home so a returning candidate never sees
// the harbour or starts the homepage requests on the way to their interview.
function initialInterview() {
  if (route !== '/' || location.search || location.hash) return null
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY))
    if (saved?.interviewId && ['live', 'report'].includes(saved.screen)) return saved
  } catch {
    // Storage may be disabled or contain an outdated session.
  }
  return null
}

export default function App() {
  const publicRoute = route !== '/' && !isAdminPath()
  const [resumeData, setResume] = useState(null)
  const [user, setUser] = useState(null)
  const [booting, setBooting] = useState(true)
  const [initial] = useState(initialInterview)
  const [screen, setScreen] = useState(isAdminPath() ? 'admin' : publicRoute ? 'tools' : initial?.screen || 'home')
  const [authMode, setAuthMode] = useState('signup')
  const [started, setStarted] = useState(null)
  const [interviewId, setInterviewId] = useState(initial?.interviewId || null)

  useEffect(() => {
    currentUser()
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setBooting(false))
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
      rememberScreen()
      return
    }
    rememberScreen({ screen, interviewId })
  }, [screen, interviewId])

  useEffect(() => {
    function onPop() {
      if (publicRoute) {
        // Native chapter links and browser history must not discard practice state.
        const samePath = location.pathname.replace(/\/+$/, '') === route
        if (samePath && (launchSlug(route) || route.startsWith('/interview-questions/'))) return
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
      rememberScreen()
      window.location.assign('/')
      return
    }
    setScreen('home')
    window.scrollTo(0, 0)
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
    try {
      await logout()
    } catch {
      window.alert('Could not log out. Check your connection and retry.')
      return
    }
    try {
      sessionStorage.removeItem('interviewer-planner-setup')
      sessionStorage.removeItem('preview-guest')
    } catch {}
    rememberOpenInterview('')
    setStarted(null)
    setUser(null)
    goHome()
  }

  function begin(interview) {
    if (location.search || location.hash || publicRoute) {
      window.history.replaceState({}, '', '/')
      document.title = 'Mock interview | InterviewPlanner.top'
    }
    setStarted(interview)
    rememberOpenInterview(interview.id)
    setInterviewId(interview.id)
    setScreen('live')
  }

  function resume(id) {
    setStarted(null)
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
      <SkipNavigation />
      <header className="topbar planner-header">
        <button className="brand" aria-label="InterviewPlanner home" onClick={goHome} type="button">
          <span className="brand-mark">
            <CodeXml size={24} />
          </span>
          <span>InterviewPlanner</span>
        </button>
        {['home', 'tools'].includes(screen) && <Navigation />}
        <ThemePicker />
        {user ? (
          <div className="account">
            <span>{user.name}</span>
            {user.admin && (
              <button className="text-btn" type="button" onClick={openAdmin}>
                Admin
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
      {__PREVIEW__ && (
        <aside className="preview-note">
          Preview · Guest mocks stay in this tab. Use sample accounts as server data may reset.
        </aside>
      )}
      <Suspense
        fallback={
          <main className="wrap ip-route-loading" role="status">
            Opening…
          </main>
        }
      >
        {screen === 'tools' && (
          <PublicTool
            user={user}
            login={() => openAuth('login')}
            onMock={(cvText, jobDescription) => {
              setResume({ cvText, jobDescription })
              setScreen('setup')
              window.scrollTo(0, 0)
            }}
          />
        )}
        {booting && !['tools', 'home'].includes(screen) && (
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
        {screen === 'home' && (
          <Home
            booting={booting}
            key={user?.id || 'guest'}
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
          <Live
            initial={started?.id === interviewId ? started : null}
            interviewId={interviewId}
            onDone={() => setScreen('report')}
            onQuit={goHome}
          />
        )}
        {!booting && screen === 'report' && (
          <Report interviewId={interviewId} onHome={goHome} onRepeat={repeatInterview} />
        )}
      </Suspense>
      {['home', 'tools'].includes(screen) && (
        <>
          {screen === 'tools' && hasWorkshop && (
            <Suspense fallback={null}><ToolWorkshop route={route} /></Suspense>
          )}
          {screen === 'tools' && hasPracticeNote && <Suspense fallback={null}><MorePractice slug={slug} /></Suspense>}
          <SiteFooter />
        </>
      )}
    </div>
  )
}
