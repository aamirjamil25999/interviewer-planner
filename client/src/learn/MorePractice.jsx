import { prompts } from './prompts.mjs'
import { cases } from './cases.mjs'

export default function MorePractice({ slug }) {
  if (!Object.hasOwn(prompts, slug)) return null
  const [path, example] = prompts[slug]
  const item = cases.find((c) => c.path === path)
  return (
    <aside className="wrap prep" style={{ maxWidth: 760 }}>
      <div className="sheet">
        <h2>Try this example</h2>
        <p>{example}</p>
        <a href={path}>{item.title} →</a>
      </div>
    </aside>
  )
}
