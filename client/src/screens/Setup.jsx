import { useEffect, useState } from 'react'
import { createInterview, getMeta, uploadCv } from '../api'
import { LEVELS, ROUNDS } from '../meta'
import { loadSetup, saveSetup } from '../setupStore'

function initialForm() {
  const saved = loadSetup()
  if (!saved) return EMPTY
  return {
    candidateName: saved.candidateName || '',
    roleId: saved.roleId || 'frontend',
    customRole: saved.customRole || '',
    experienceId: saved.experienceId || '1',
    goalId: saved.goal || 'job',
    level: saved.level || 'intermediate',
    round: saved.round || 'technical',
    company: saved.company || '',
    jobDescription: saved.jobDescription || '',
    skills: saved.skills,
    cvText: saved.cvText || '',
    cvName: saved.cvText ? 'Saved from your last mock' : '',
  }
}

const EMPTY = {
  candidateName: '',
  roleId: 'frontend',
  customRole: '',
  experienceId: '1',
  goalId: 'job',
  level: 'intermediate',
  round: 'technical',
  company: '',
  jobDescription: '',
  skills: ['htmlcss', 'javascript', 'react'],
  cvText: '',
  cvName: '',
}

export default function Setup({ resume, onBack, onCreated, onSignUp }) {
  const [meta, setMeta] = useState({
    roles: [],
    skills: [],
    goals: [],
    experience: [],
    ai: false,
  })
  const [form, setForm] = useState(()=>({...initialForm(),...(resume?{...resume,cvName:'Resume checker'}:{})}))
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    getMeta()
      .then(setMeta)
      .catch((err) => setError(err.message))
  }, [])

  function setRole(roleId) {
    const role = meta.roles.find((item) => item.id === roleId)
    setForm((current) => ({
      ...current,
      roleId,
      skills: role?.skills?.length ? role.skills : current.skills,
    }))
  }

  function toggleSkill(id) {
    setForm((current) => {
      const has = current.skills.includes(id)
      return {
        ...current,
        skills: has ? current.skills.filter((skill) => skill !== id) : [...current.skills, id],
      }
    })
  }

  async function submit(event) {
    event.preventDefault()
    setError('')
    const role =
      form.roleId === 'other'
        ? form.customRole.trim()
        : meta.roles.find((item) => item.id === form.roleId)?.label || form.customRole.trim()
    setBusy(true)
    try {
      const payload = {
        candidateName: form.candidateName.trim(),
        role,
        roleId: form.roleId,
        customRole: form.customRole.trim(),
        level: form.level,
        experienceId: form.experienceId,
        goal: form.goalId,
        round: form.round,
        company: form.company.trim(),
        jobDescription: form.jobDescription,
        skills: form.skills,
        cvText: form.cvText,
      }
      saveSetup(payload)
      const interview = await createInterview(payload)
      onCreated(interview)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  function fillSample() {
    setForm({
      candidateName: 'Aamir',
      roleId: 'frontend',
      customRole: '',
      experienceId: '2',
      goalId: 'job',
      level: 'intermediate',
      skills: ['htmlcss', 'javascript', 'react'],
      cvText:
        'Frontend developer. Built an ecommerce checkout with React. Worked on cart, orders, and a reporting dashboard.',
      cvName: '',
    })
  }

  function readFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result || ''))
      reader.onerror = () => reject(new Error('Could not read that file.'))
      reader.readAsDataURL(file)
    })
  }

  async function onCvFile(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setError('')
    const lower = file.name.toLowerCase()
    if (file.size > 4 * 1024 * 1024) {
      setError('CV file must be under 4 MB.')
      return
    }
    try {
      if (lower.endsWith('.txt') || lower.endsWith('.md')) {
        const text = await file.text()
        setForm((current) => ({
          ...current,
          cvText: text.slice(0, 15000),
          cvName: file.name,
        }))
        return
      }
      if (!lower.endsWith('.pdf')) {
        setError('Upload a PDF or a text file, or paste the CV below.')
        return
      }
      setBusy(true)
      const data = await readFile(file)
      const result = await uploadCv(file.name, data)
      setForm((current) => ({
        ...current,
        cvText: result.text,
        cvName: file.name,
      }))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="wrap narrow">
      <button className="text-btn" type="button" onClick={onBack}>
        ← Home
      </button>
      <aside className="suggest">
        <strong>Sign up for better practice.</strong>
        <p>
          This form is only for this mock. An account saves your role, experience, goal, and CV, so the next questions stay personal and your scores stay with you.
        </p>
        {onSignUp && (
          <button className="text-btn" type="button" onClick={onSignUp}>
            Create an account
          </button>
        )}
      </aside>
      <div className="setup-head">
        <h1>Set up this mock</h1>
        <button className="text-btn" type="button" onClick={fillSample}>
          Fill a sample
        </button>
      </div>
      <form className="sheet" onSubmit={submit}>
        <label>
          Name
          <input
            value={form.candidateName}
            onChange={(event) => setForm({ ...form, candidateName: event.target.value })}
            placeholder="For example, Aamir"
            required
          />
        </label>

        <label>
          Role
          <select value={form.roleId} onChange={(event) => setRole(event.target.value)}>
            {meta.roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.label}
              </option>
            ))}
            <option value="other">Other</option>
          </select>
        </label>
        {form.roleId === 'other' && (
          <label>
            Role title
            <input
              value={form.customRole}
              onChange={(event) => setForm({ ...form, customRole: event.target.value })}
              placeholder="For example, Android Developer"
            />
          </label>
        )}

        <fieldset>
          <legend>Experience</legend>
          <div className="chips">
            {meta.experience.map((item) => (
              <button
                key={item.id}
                type="button"
                className={form.experienceId === item.id ? 'chip on' : 'chip'}
                onClick={() => setForm({ ...form, experienceId: item.id })}
              >
                {item.label}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>Goal</legend>
          <div className="chips">
            {meta.goals.map((item) => (
              <button
                key={item.id}
                type="button"
                className={form.goalId === item.id ? 'chip on' : 'chip'}
                onClick={() => setForm({ ...form, goalId: item.id })}
              >
                {item.label}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>Round</legend>
          <div className="level-grid round-grid">
            {ROUNDS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={form.round === item.id ? 'choice on' : 'choice'}
                onClick={() => setForm({ ...form, round: item.id })}
              >
                <strong>{item.label}</strong>
                <span>{item.hint}</span>
              </button>
            ))}
          </div>
        </fieldset>
        <label>
          Company
          <input
            value={form.company}
            onChange={(event) => setForm({ ...form, company: event.target.value })}
            placeholder="Optional. For example, Razorpay"
          />
        </label>
        <label>
          Job description
          <textarea
            rows={4}
            value={form.jobDescription}
            onChange={(event) => setForm({ ...form, jobDescription: event.target.value })}
            placeholder="Optional. Paste the role you are practicing for."
          />
        </label>
        <fieldset>
          <legend>Level</legend>
          <div className="level-grid">
            {LEVELS.map((level) => (
              <button
                key={level.id}
                type="button"
                className={form.level === level.id ? 'choice on' : 'choice'}
                onClick={() => setForm({ ...form, level: level.id })}
              >
                <strong>{level.label}</strong>
                <span>{level.hint}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>Skills</legend>
          <p className="fine">Choosing a role fills these. Turn extra skills on or off.</p>
          <div className="chips">
            {meta.skills.map((skill) => (
              <button
                key={skill.id}
                type="button"
                className={form.skills.includes(skill.id) ? 'chip on' : 'chip'}
                onClick={() => toggleSkill(skill.id)}
              >
                {skill.label}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="upload">
          CV file
          <input type="file" accept=".pdf,.txt,.md,application/pdf,text/plain" onChange={onCvFile} />
          <span>{form.cvName || 'Upload a PDF or text file. You can still paste below.'}</span>
        </label>

        <label>
          CV or projects
          <textarea
            rows={7}
            value={form.cvText}
            onChange={(event) => setForm({ ...form, cvText: event.target.value })}
            placeholder="Paste text from your CV. Projects and tools change the questions. For example: ecommerce checkout, React, AWS, API testing."
          />
        </label>

        {error && <p className="error">{error}</p>}
        <button className="btn primary" type="submit" disabled={busy}>
          {busy ? 'Building questions…' : 'Start interview'}
        </button>
      </form>
    </main>
  )
}
