import { BookOpen, ArrowUpRight, Flame, ChartNoAxesCombined, Database, ChevronRight } from 'lucide-react'
import {
  matchesLesson,
  relatedLessons,
  keyOf,
  paths,
  chapterUrl,
  topicUrl,
  courseTotal,
  titleOf,
} from './tracks.mjs'
import index from '../../../node_modules/.practice/index.json'
import './ribbon.css'
export function matchingLessons(filters) {
  const lang = { py: 'python', js: 'javascript', sql: 'sql' }[filters.lang]
  if (filters.pinned || filters.section !== 'all' || (!lang && !filters.q.trim())) return []
  return index.filter((c) => (!lang || lang === c.track) && matchesLesson(c, filters.q))
}

export function LessonResults({ items }) {
  return items.length ? (
    <section className="ac-results">
      <h2>Matching lessons · {items.length}</h2>
      {items.map((c) => (
        <a key={chapterUrl(c)} href={chapterUrl(c)}>
          {titleOf(c.track)} · {c.title}
          <ArrowUpRight size={14} />
        </a>
      ))}
    </section>
  ) : null
}
export function Ribbon() {
  return (
    <section className="ac-ribbon" aria-label="Practice courses">
      <div className="ac-line">
        <a href="#/courses">
          <BookOpen size={17} />
          All courses <small>{courseTotal.toLocaleString('en')} exercises</small>
          <ChevronRight size={16} />
        </a>
        <a href="#/mission">
          <Flame size={16} />
          Daily mission
        </a>
        <a href="#/studio">
          <ChartNoAxesCombined size={16} />
          Visualize code
        </a>
        <a href="#/playground">
          <Database size={15} />
          SQL playground
        </a>
      </div>
      <div className="ac-quick">
        {Object.entries(paths).map(([k, [name, mark, color]]) => (
          <a key={k} href={topicUrl(k)} style={{ '--paper': color }}>
            <i>{mark}</i>
            {name}
          </a>
        ))}
      </div>
    </section>
  )
}
export const courseSearch = index.map((c) => [
  c.title,
  titleOf(c.track),
  chapterUrl(c),
  c.slug.replaceAll('-', ' '),
])

export function RelatedLessons({ book }) {
  const lesson = index.find((c) => keyOf(c) === relatedLessons[book.id])
  if (!lesson) return null
  const track = lesson.track
  return (
    <section className="ac-related">
      <h3>More practice</h3>
      <a href={chapterUrl(lesson)}>
        <span>{lesson.title} · 10 questions</span>
        <ArrowUpRight size={16} />
      </a>
      <a href={topicUrl(track)}>
        <span>
          All {paths[track][3] * 10} {titleOf(track)} questions
        </span>
        <ChevronRight size={16} />
      </a>
    </section>
  )
}
