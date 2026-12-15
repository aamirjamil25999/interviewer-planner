import { atsScan } from './ats.mjs'

export function ATS({ text }) {
  const { headings, issues, lines } = atsScan(text)
  return (
    <section className="ip-ats">
      <h3>ATS readability check</h3>
      <p>
        Check how the extracted text reads from top to bottom. These simple checks cannot predict a
        recruiter’s decision or test a specific employer’s software.
      </p>
      {headings.map(([name, line]) => (
        <p key={name}>
          <strong>{name}</strong> ·{' '}
          {line ? 'Detected on line ' + line : 'Try a standard section heading'}
        </p>
      ))}
      {issues.length ? (
        <ul>
          {issues.map((issue) => (
            <li key={issue}>{issue}</li>
          ))}
        </ul>
      ) : (
        <p>
          No obvious spacing or symbol problems detected. Check dates and employer names in the text
          below.
        </p>
      )}
      <details>
        <summary>Inspect reading order · {lines.length} lines</summary>
        <ol
          tabIndex={0}
          aria-label="Extracted résumé lines"
          style={{
            maxHeight: 320,
            overflow: 'auto',
            overflowWrap: 'anywhere',
            paddingInlineStart: '3rem',
          }}
        >
          {lines.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ol>
      </details>
      <p>
        For a quick test, read each job title followed by its dates and first bullet. If the order
        is mixed, export a single-column version and compare.
      </p>
      <a href="/resume-builder">Build a single-column resume →</a>
    </section>
  )
}
