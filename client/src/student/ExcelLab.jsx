import { track as countPractice } from '../prep/tracking'
import { useState, useRef } from 'react'
import { CheckCircle, Copy, ChevronRight } from 'lucide-react'
import { read, save, record } from '../prep/logic'
import {
  caseIndex,
  checkExcel,
  excelCases,
  excelSources,
  formulaChoices,
  resultLabel,
  worksheetText,
} from './excelCases'
import './excelLab.css'

function Worksheet({ sheet }) {
  const [copyState, setCopyState] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(worksheetText(sheet))
      setCopyState('copied')
    } catch {
      setCopyState('manual')
    }
  }
  return (
    <section className="sheet excel-worksheet">
      <div className="row between">
        <h3>{sheet.title}</h3>
        <button className="text-btn" onClick={copy}>
          <Copy size={16} aria-hidden="true" />
          Copy table
        </button>
      </div>
      <small>{sheet.note}</small>
      <div
        role="region"
        tabIndex={0}
        aria-label={sheet.title + ' worksheet'}
        className="excel-grid"
      >
        <table>
          <thead>
            <tr>
              <th aria-label="Row"></th>
              {sheet.columns.map((_, i) => (
                <th scope="col" key={i}>
                  {String.fromCharCode(65 + i)}
                </th>
              ))}
            </tr>
            <tr>
              <th scope="row">1</th>
              {sheet.columns.map((col) => (
                <th key={col} scope="col">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sheet.rows.map((row, i) => (
              <tr key={row[0]}>
                <th scope="row">{i + 2}</th>
                {row.map((cell, j) => (
                  <td key={j} className={typeof cell === 'number' ? 'excel-num' : undefined}>
                    {cell.toLocaleString('en-IN')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {copyState === 'manual' && (
        <label>
          Copy these tab-separated values
          <textarea
            readOnly
            rows={4}
            onFocus={(e) => e.target.select()}
            value={worksheetText(sheet)}
          />
        </label>
      )}
      <small role="status">
        {copyState === 'copied'
          ? 'Copied. Paste into cell A1.'
          : 'Fictional data. Copy into A1 in a blank spreadsheet to practise the formulas.'}
      </small>
    </section>
  )
}

function WorkbookTask({ item, onPass, onNext, last }) {
  const [formula, select] = useState(''),
    [answer, type] = useState(''),
    [result, setResult] = useState(null)
  const [revealed, reveal] = useState(false)
  const numeric =
    item.unit === '%'
      ? 'Enter the displayed percentage. For example, enter 12.5 for 12.5%.'
      : item.unit === '₹'
        ? 'Use a minus sign for a negative amount.'
        : 'Enter the count as a whole number.'
  function submit(e) {
    e.preventDefault()
    const output = checkExcel(item, formula, answer)
    setResult(output)
    if (output.passed) onPass()
  }
  return (
    <>
      <form className="sheet excel-task" onSubmit={submit}>
        <fieldset>
          <legend>1. Choose the formula</legend>
          {formulaChoices(item).map((choice) => (
            <label key={choice} className="excel-option">
              <input
                name="formula"
                type="radio"
                required
                checked={formula === choice}
                value={choice}
                onChange={() => {
                  select(choice)
                  setResult(null)
                }}
              />
              <code>{choice}</code>
            </label>
          ))}
        </fieldset>
        <label>
          2. Predict the result ({item.unit})
          <input
            type="text"
            required
            inputMode={item.answer < 0 ? 'text' : 'decimal'}
            maxLength={32}
            aria-describedby="excel-format"
            value={answer}
            onChange={(e) => {
              type(e.target.value)
              setResult(null)
            }}
            autoComplete="off"
          />
        </label>
        <small id="excel-format">{numeric}</small>
        <div className="row">
          <button className="btn primary">Check answer</button>
          <details>
            <summary>Hint</summary>
            <p>{item.hint}</p>
          </details>
        </div>
        {result && (
          <div role="status" className={'excel-feedback' + (result.passed ? ' is-correct' : '')}>
            <strong>
              {result.passed
                ? 'Both correct · ' + resultLabel(item)
                : result.formulaMatches
                  ? 'Formula correct. Check your result.'
                  : result.numberMatches
                    ? 'Result correct. Check your formula.'
                    : 'Recheck both parts.'}
            </strong>
            {!result.formulaMatches && <p>{item.hint}</p>}
            {!result.validNumber && (
              <p>Use a number with at most two decimal places. Do not enter a formula or words.</p>
            )}
          </div>
        )}
      </form>
      <section className="sheet excel-review">
        {result?.passed || revealed ? (
          <div className="excel-worked">
            <h3>Worked answer</h3>
            <p>
              <code>{item.formula}</code> → <b>{resultLabel(item)}</b>
            </p>
            <p>{item.explanation}</p>
            <p>
              <strong>Common mistake</strong> · {item.pitfall}
            </p>
          </div>
        ) : (
          <button type="button" className="text-btn" onClick={() => reveal(true)}>
            Show worked answer
          </button>
        )}
        <div className="excel-oral">
          <span className="eyebrow">Practise aloud</span>
          <p>
            <strong>{item.followUp}</strong>
          </p>
          <details>
            <summary>Compare with a sample interview answer</summary>
            <p>{item.sampleAnswer}</p>
          </details>
        </div>
        <button className="btn" onClick={onNext}>
          {last ? 'Back to first exercise' : 'Next exercise'}
          <ChevronRight size={17} aria-hidden="true" />
        </button>
      </section>
    </>
  )
}

function savedIds() {
  const ids = read('excel-passed')
  return excelCases
    .filter((item) => Array.isArray(ids) && ids.includes(item.id))
    .map((item) => item.id)
}

export default function ExcelLab() {
  const [index, setIndex] = useState(() =>
    caseIndex(new URLSearchParams(location.search).get('case')),
  )
  const [passed, setPassed] = useState(savedIds)
  const [temporary, setTemporary] = useState(false)
  const title = useRef(null)
  const item = excelCases[index]
  function pick(i, focus = false) {
    setIndex(i)
    try {
      const url = new URL(location.href)
      url.searchParams.set('case', String(i + 1))
      history.replaceState(history.state, '', url)
    } catch {
      // Embedded browsers may block URL edits. The in-page selector still works.
    }
    if (focus) title.current?.focus()
  }
  function complete() {
    if (!passed.includes(item.id)) countPractice('excel_pass')
    const ids = [...new Set([...savedIds(), ...passed, item.id])]
    setPassed(ids)
    setTemporary(!save('excel-passed', ids))
    record('excel-' + item.id, 100, 'excel')
  }
  return (
    <div className="excel-lab">
      <div className="excel-selector">
        <label>
          Exercise
          <select value={index} onChange={(e) => pick(Number(e.target.value))}>
            {excelCases.map((c, i) => (
              <option key={c.id} value={i}>
                {passed.includes(c.id) ? '✓ ' : ''}
                {i + 1}. {c.title}
              </option>
            ))}
          </select>
        </label>
        <div>
          <strong>
            {passed.length} / {excelCases.length} solved
          </strong>
          <progress
            aria-label="Excel exercises completed"
            value={passed.length}
            max={excelCases.length}
          />
          <small>
            {temporary
              ? 'Progress stays in this tab. Enable browser storage to keep it.'
              : 'Progress is saved in this browser.'}
          </small>
        </div>
      </div>
      <div className="sheet focus excel-heading">
        <div className="row between">
          <span className="eyebrow">
            Case {index + 1} of {excelCases.length}
          </span>
          {passed.includes(item.id) && (
            <strong className="row">
              <CheckCircle size={17} aria-hidden="true" />
              Solved
            </strong>
          )}
        </div>
        <h2 ref={title} tabIndex={-1}>
          {item.title}
        </h2>
        <p>{item.prompt}</p>
      </div>
      <div className="excel-layout">
        <Worksheet sheet={item.sheet} key={item.sheet.title} />
        <WorkbookTask
          key={item.id}
          item={item}
          onPass={complete}
          last={index === excelCases.length - 1}
          onNext={() => pick((index + 1) % excelCases.length, true)}
        />
      </div>
      <details className="sheet excel-references">
        <summary>Microsoft Excel references</summary>
        <p>
          These exercises use English function names and comma separators. Choose a preset formula
          and calculate the answer using the sample data.
        </p>
        <nav className="row" aria-label="Microsoft Excel references">
          {excelSources.map(([label, url]) => (
            <a href={url} key={url}>
              {label} ↗
            </a>
          ))}
        </nav>
      </details>
    </div>
  )
}
