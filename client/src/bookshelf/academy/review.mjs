// Answer key for a lesson: every practice question with its accepted answer and
// the reason. Shared by the static lesson page and the reader so both show the
// same text.
export function answerKey(chapter) {
  return chapter.questions.map((q) => {
    const code = q.kind === 'code'
    const answer = String(code ? q.solution : q.answer)
    const reason = q.explain && q.explain !== answer ? q.explain : ''
    return {
      prompt: q.prompt,
      snippet: code ? '' : q.snippet || '',
      answer,
      block: code || answer.includes('\n'),
      reason,
    }
  })
}
