import { examples } from './examples'
export default function Example({ slug }) {
  if (!Object.hasOwn(examples, slug)) return null
  const [title, body, ...links] = examples[slug]
  return (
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
  )
}
