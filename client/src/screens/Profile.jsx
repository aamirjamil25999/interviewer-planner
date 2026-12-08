import { useEffect, useState } from 'react'
import { getMeta, saveProfile, uploadCv } from '../api'
import { ROUNDS } from '../meta'

export default function Profile({ user, onSaved, onCancel, onSkip }) {
  const [meta, setMeta] = useState({ roles: [], skills: [], goals: [], experience: [] })
  const [form, setForm] = useState({
    name: user.name || '',
    roleId: user.roleId || 'frontend',
    customRole: user.roleId === 'other' ? user.role : '',
    experienceId: user.experienceId || '1',
    goalId: user.goalId || 'job',
    roundId: user.roundId || 'technical',
    company: user.company || '',
    jobDescription: user.jobDescription || '',
    skills: user.skills?.length ? user.skills : ['htmlcss', 'javascript', 'react'],
    cvText: user.cvText || '',
    cvName: '',
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    getMeta().then(setMeta).catch((err) => setError(err.message))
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
    setForm((current) => ({
      ...current,
      skills: current.skills.includes(id)
        ? current.skills.filter((skill) => skill !== id)
        : [...current.skills, id],
    }))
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
        setForm((current) => ({ ...current, cvText: text.slice(0, 15000), cvName: file.name }))
        return
      }
      if (!lower.endsWith('.pdf')) {
        setError('Upload a PDF or a text file, or paste the CV below.')
        return
      }
      setBusy(true)
      const data = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result || ''))
        reader.onerror = () => reject(new Error('Could not read that file.'))
        reader.readAsDataURL(file)
      })
      const result = await uploadCv(file.name, data)
      setForm((current) => ({ ...current, cvText: result.text, cvName: file.name }))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const result = await saveProfile({
        name: form.name.trim(),
        roleId: form.roleId,
        customRole: form.customRole.trim(),
        experienceId: form.experienceId,
        goalId: form.goalId,
        roundId: form.roundId,
        company: form.company.trim(),
        jobDescription: form.jobDescription,
        skills: form.skills,
        cvText: form.cvText,
      })
      onSaved(result.user)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="wrap narrow">
      {onCancel && (
        <button className="text-btn" type="button" onClick={onCancel}>
          ← Home
        </button>
      )}
      {onSkip && (
        <button className="text-btn" type="button" onClick={onSkip}>
          Practice once without saving
        </button>
      )}
      <p className="eyebrow">{user.email}</p>
      <h1 className="auth-title">Set up your profile. Mock questions use this context.</h1>
      <form className="sheet" onSubmit={submit}>
        <label>
          Name
          <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
        </label>
        <label>
          Role
          <select value={form.roleId} onChange={(event) => setRole(event.target.value)}>
            {meta.roles.map((role) => (
              <option key={role.id} value={role.id}>{role.label}</option>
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
          <legend>Default round</legend>
          <div className="chips">
            {ROUNDS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={form.roundId === item.id ? 'chip on' : 'chip'}
                onClick={() => setForm({ ...form, roundId: item.id })}
              >
                {item.label}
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
            placeholder="Paste projects and tools. This text changes the questions."
          />
        </label>
        {error && <p className="error">{error}</p>}
        <button className="btn primary" type="submit" disabled={busy}>
          {busy ? 'Saving…' : 'Save profile'}
        </button>
      </form>
    </main>
  )
}
