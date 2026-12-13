import { ArrowRight, Lightbulb } from 'lucide-react'
import { EventLab, PythonLab } from './Traces.jsx'
import { SQLLab, RegexLab, GitLab } from './DataLabs'
import { MachineLab, DsaLab } from './Practice'
import Design from './Design'
import { pages } from './data.mjs'
import './labs.css'

const labs = {
  'javascript-event-loop': EventLab,
  'python-visualizer': PythonLab,
  'sql-visualizer': SQLLab,
  'git-simulator': GitLab,
  'regex-playground': RegexLab,
  'machine-coding': MachineLab,
  'dsa-patterns': DsaLab,
  'system-design-lab': Design,
}
export default function Labs({ slug }) {
  if (!Object.hasOwn(labs, slug)) return null
  const Component = labs[slug]
  const { lesson, example, tip } = pages[slug]
  const order = Object.keys(pages)
  const next = order[(order.indexOf(slug) + 1) % order.length]
  return (
    <div className="ll-lab">
      <Component />
      <section className="ll-reading">
        <div>
          <h2>How it works</h2>
          <p>{lesson}</p>
          <h3>Worked example</h3>
          <p>{example}</p>
        </div>
        <aside>
          <h3>
            <Lightbulb size={18} />
            Try it yourself
          </h3>
          <p>{tip}</p>
          <a href={'/' + next}>
            {pages[next].title}
            <ArrowRight size={16} />
          </a>
        </aside>
      </section>
    </div>
  )
}
