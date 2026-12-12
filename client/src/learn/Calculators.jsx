import { useState } from 'react'
import { cgpa, salary } from './metrics'
import { formulas } from './tools'
const money = (n) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n)
export default function Calculators({ slug }) {
  const pay = slug === 'salary-calculator'
  const [rows, set] = useState([
      ['', ''],
      ['', ''],
    ]),
    [values, change] = useState(['', '', '', ''])
  const [title, why, example] = formulas[slug]
  const result = pay ? salary(values) : cgpa(rows)
  function reset(sample) {
    if (pay) change(sample ? ['600000', '60000', '24000', '3000'] : ['', '', '', ''])
    else
      set(
        sample
          ? [
              ['8', '20'],
              ['9', '30'],
            ]
          : [
              ['', ''],
              ['', ''],
            ],
      )
  }
  return (
    <>
      <div className="split">
        <section className="sheet">
          <div className="row between">
            <h2>{pay ? 'Offer details · INR' : 'Your semesters'}</h2>
            <button className="text-btn" onClick={() => reset(true)}>
              Use example
            </button>
          </div>
          {pay
            ? [
                'Annual CTC',
                'Annual variable pay',
                'Annual employer costs included in CTC',
                'Monthly tax and employee deductions',
              ].map((label, i) => (
                <label key={label}>
                  {label}
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    placeholder="0"
                    value={values[i]}
                    onChange={(e) => change(values.map((v, j) => (j === i ? e.target.value : v)))}
                  />
                </label>
              ))
            : rows.map((row, i) => (
                <div className="sem" key={i}>
                  {['SGPA', 'Credits'].map((label, j) => (
                    <label key={j}>
                      {label} · {i + 1}
                      <input
                        type="number"
                        inputMode="decimal"
                        min={j ? 0.01 : 0}
                        max={j ? 500 : 10}
                        step="0.01"
                        value={row[j]}
                        onChange={(e) =>
                          set(
                            rows.map((r, k) =>
                              k === i ? r.map((v, n) => (j === n ? e.target.value : v)) : r,
                            ),
                          )
                        }
                      />
                    </label>
                  ))}
                  <button
                    className="text-btn"
                    aria-label={'Remove semester ' + (i + 1)}
                    disabled={rows.length === 1}
                    onClick={() => set(rows.filter((_, k) => i !== k))}
                  >
                    Remove
                  </button>
                </div>
              ))}
          <div className="row between">
            {!pay && (
              <button
                className="btn"
                disabled={rows.length >= 16}
                onClick={() => set([...rows, ['', '']])}
              >
                + Add semester
              </button>
            )}
            <button className="text-btn" onClick={() => reset(false)}>
              Clear
            </button>
          </div>
        </section>
        <aside className="sheet focus" aria-live="polite">
          <span className="eyebrow">{pay ? 'Estimated monthly take-home' : 'Credit-weighted CGPA'}</span>
          <strong className="bigResult">
            {!result ? '—' : pay ? money(result.monthly) : result.average.toFixed(2) + ' / 10'}
          </strong>
          <p>
            {result
              ? pay
                ? money(result.fixed) + ' annual fixed pay before deductions'
                : result.credits + ' total credits'
              : pay
                ? 'Enter positive CTC. Combined costs must fit within CTC. Blank deductions count as zero.'
                : 'Fill every row with SGPA from 0 to 10 and positive credits.'}
          </p>
          <small>Calculations stay on this page.</small>
          <a href={pay ? '/conversation-lab?mode=offer' : '/opportunities'}>
            {pay ? 'Rehearse a salary conversation' : 'Check placement eligibility'} →
          </a>
        </aside>
      </div>
      <article className="sheet">
        <h2>{title}</h2>
        <p>{why}</p>
        <p>{example}</p>
      </article>
    </>
  )
}
