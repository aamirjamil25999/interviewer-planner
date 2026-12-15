// Static reading fallbacks use the same cases, answer keys and plans as the interactive view.
import {queuePrompt,queueExplanation} from './queue.mjs'
import { topicMeta, introMeta } from './meta.mjs'
import { drills } from './challenges.mjs'
import { buildIntro, sample, sampleMix } from './intro.mjs'
import { roadmaps, roadmapPages } from './plans.mjs'
export { roadmapPages }

const escape = (text) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const link = ([url, text]) => '<a href="' + escape(url) + '">' + escape(text) + '</a>'
function casesHtml({ title, cases, lab }) {
  return (
    '<section><h2>' +
    escape(title) +
    '</h2>' +
    cases
      .map(
        ({ prompt, code, choices, correct, why, mix, follow, source }) =>
          '<h3>' +
          escape(prompt) +
          '</h3><pre style="white-space:pre-wrap"><code>' +
          escape(code) +
          '</code></pre>' +
          '<details><summary>Check your prediction</summary><p><strong>' +
          escape(choices[correct]) +
          '</strong></p><p>' +
          escape(why) +
          '</p><p lang="hi-Latn">' +
          escape(mix) +
          '</p><p>' +
          escape(follow) +
          '</p>' +
          link([source[1], source[0]]) +
          '</details>',
      )
      .join('') +
    '<p>' +
    link(lab) +
    '</p></section>'
  )
}
export const searchEnhancements = {
  ...Object.fromEntries(
    Object.entries(drills).map(([skill, drill]) => [
      '/interview-questions/' + skill,
      {
        title: topicMeta[skill][0],
        description: topicMeta[skill][1],
        staticHtml: casesHtml(drill)+(skill==='react'?'<h2>'+escape(queuePrompt)+'</h2><p>'+escape(queueExplanation)+'</p><a href="/react-debugging-interview">Debug a React component</a>':''),
      },
    ]),
  ),
  '/self-introduction-for-interview': {
    title: introMeta[0],
    description: introMeta[1],
    staticHtml:
      '<section><h2>Build your introduction</h2><p>Use your background, one task you handled, a check and the role you want. Replace these fictional details with your own.</p><p>' +
      escape(buildIntro(sample)) +
      '</p><p lang="hi-Latn">' +
      escape(buildIntro(sampleMix, true)) +
      '</p><a href="/self-introduction-practice">Rehearse with a timer</a></section>',
  },
}
export const roadmapHtml = Object.fromEntries(
  Object.entries(roadmaps).map(([slug, { days, company, id }]) => [
    slug,
    '<p>' +
      escape(roadmapPages[slug].tip) +
      '</p><h2>Your seven-day schedule</h2><p>' +
      escape(roadmapPages[slug].lesson) +
      '</p>' +
      days
        .map(
          ([title, task, check, path], n) =>
            '<section><h3>Day ' +
            (n + 1) +
            ' · ' +
            escape(title) +
            '</h3><p>' +
            escape(task) +
            '</p><details><summary>Compare your approach</summary><p>' +
            escape(check) +
            '</p></details>' +
            link([path, 'Open practice']) +
            '</section>',
        )
        .join('') +
      '<p>' +
      link(['/company/' + id, company + ' practice questions']) +
      ' · ' +
      link(['/placement-studio', 'Placement studio']) +
      '</p>',
  ]),
)
