import { examples } from './examples'
import { handbook } from './handbook'
export default function Example({ slug, guide = true }) {
  const sections = guide && Object.hasOwn(handbook, slug) ? handbook[slug] : []
  const reading = sections.length > 0 && (
    <section className="sheet tool-example tool-guide">
      {sections.map(([heading, text]) => (
        <div key={heading}>
          <h2>{heading}</h2>
          <p>{text}</p>
        </div>
      ))}
    </section>
  )
  if (!Object.hasOwn(examples, slug)) return reading || null
  const [title, body, ...links] = examples[slug]
  return (
    <>
      <aside className="sheet tool-example">
        <h2>{title}</h2>
        <p>{body}</p>
        <nav aria-label="Related practice" className="row">
          {links.map((path) => (
            <a key={path} href={'/' + path}>
              {path === 'interview-questions/sql'
                ? 'SQL interview questions'
                : path
                    .replaceAll('-', ' ')
                    .replace(/\b(dsa|nqt|tcs|sql)\b/g, (w) => w.toUpperCase())
                    .replace(/^./, (c) => c.toUpperCase())}{' '}
              →
            </a>
          ))}
        </nav>
      </aside>
      {reading}
    </>
  )
}
