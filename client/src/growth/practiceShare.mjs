// Public sharing always starts from a known page. Never inherit URL parameters or private fields.
export function publicResult(kind, score, day, origin) {
  const daily = kind === 'daily'
  if (!daily && kind !== 'readiness') throw Error('Unknown result')
  const total = daily ? 5 : 8
  if (!Number.isInteger(score) || score < 0 || score > total) throw Error('Invalid score')
  if (daily && (!Number.isInteger(day) || day < 10000 || day > 99999)) throw Error('Invalid challenge')
  const title = daily ? 'Daily interview challenge' : 'Interview readiness checklist'
  const url = new URL(daily ? '/daily-interview' : '/interview-readiness', origin)
  url.searchParams.set('from', 'friend')
  if (daily) url.hash = 'round=' + day + '&score=' + score
  const label = daily
    ? 'I scored ' + score + '/5 on the InterviewPlanner daily challenge. Try the same five questions!'
    : 'I checked off ' +
      score +
      '/8 interview preparation tasks on InterviewPlanner. Which skill would you practise next?'
  const caption = daily
    ? 'One minute to explain a decision. Five questions to check my skills.\n\n' + label
    : 'I’m rehearsing for my next interview without notes.\n\n' + label
  return {
    title,
    label,
    total,
    score,
    url: url.href,
    caption: caption + '\n\n' + url.href + '\n\n#InterviewPrep #CampusPlacements',
    date: daily
      ? new Date(day * 86400000).toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          timeZone: 'UTC',
        })
      : 'Self-assessment',
    footer: daily ? 'Try five interview questions' : 'Build a practice plan',
    address: url.host + url.pathname,
  }
}

export function downloadResult(result) {
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1080
  const ctx = canvas.getContext('2d')
  const bg = ctx.createLinearGradient(0, 0, 1080, 1080)
  bg.addColorStop(0, '#151727')
  bg.addColorStop(1, '#272031')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 1080, 1080)
  const peach = '#ffd397'
  function line(y, text, size, colour = '#fffefa', weight = 650) {
    ctx.fillStyle = colour
    ctx.font = weight + ' ' + size + 'px system-ui, sans-serif'
    ctx.fillText(text, 84, y, 912)
  }
  line(134, 'INTERVIEWPLANNER.TOP', 33, peach, 780)
  line(277, result.title, 66)
  line(345, result.date, 38, '#ddd6ec', 500)
  line(617, result.score + ' / ' + result.total, 195, peach, 750)
  const bar = 912 / result.total
  for (let i = 0; i < result.total; i++) {
    ctx.fillStyle = i < result.score ? '#94ead3' : '#544d69'
    ctx.fillRect(84 + i * bar, 696, bar - 12, 22)
  }
  line(878, result.footer, 46)
  line(951, result.address, 39, peach, 500)
  const link = document.createElement('a')
  link.download = 'interview-practice.png'
  link.href = canvas.toDataURL('image/png')
  link.click()
}
