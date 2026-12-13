import { useEffect, useState } from 'react'
import { ChevronDown, Monitor, Moon, Sun } from 'lucide-react'

const options = [
  { value: 'system', label: 'System', icon: Monitor },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
]

export default function ThemePicker() {
  const [mode, setMode] = useState(() => document.documentElement.dataset.preference || 'system')
  const { label, icon: Icon } = options.find((item) => item.value === mode) || options[0]

  useEffect(() => {
    const scheme = window.matchMedia('(prefers-color-scheme: dark)')
    function apply() {
      const root = document.documentElement
      root.dataset.preference = mode
      root.dataset.theme = mode === 'system' ? (scheme.matches ? 'dark' : 'light') : mode
    }
    apply()
    if (mode !== 'system') return
    scheme.addEventListener('change', apply)
    return () => scheme.removeEventListener('change', apply)
  }, [mode])

  useEffect(() => {
    function sync(event) {
      if (event.key !== 'ip:theme' && event.key !== null) return
      const next = options.find((item) => item.value === event.newValue)
      setMode(event.newValue === null ? 'dark' : next?.value || 'system')
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  function change(event) {
    const value = event.target.value
    setMode(value)
    try {
      localStorage.setItem('ip:theme', value)
    } catch {
      // Private browsing can block persistence. Keep this tab usable.
    }
  }

  return (
    <label className="theme-picker" title={'Theme · ' + label}>
      <Icon size={17} aria-hidden="true" />
      <span aria-hidden="true">{label}</span>
      <ChevronDown size={14} aria-hidden="true" />
      <select aria-label="Theme" value={mode} onChange={change}>
        {options.map(({ label, value }) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </select>
    </label>
  )
}
