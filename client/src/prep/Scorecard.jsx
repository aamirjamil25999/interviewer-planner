import { Share } from './Practice'
import { stats } from './logic'

// Keep exports independent of private interview data and identifiers.
export default function Scorecard({ score, contest = false }) {
  const path = contest ? '/weekly-coding-contest' : '/daily-challenge'
  const title = contest ? 'WEEKLY CODING CONTEST' : 'MOCK INTERVIEW'
  function download() {
    const canvas = document.createElement('canvas')
    canvas.width = 1080
    canvas.height = 1080
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#0d4c3e'
    ctx.fillRect(0, 0, 1080, 1080)
    ctx.textAlign = 'center'
    function line(text, y, font, colour = '#fffaf0') {
      ctx.fillStyle = colour
      ctx.font = font
      ctx.fillText(text, 540, y, 960)
    }
    line('InterviewPlanner.top', 115, '48px Georgia')
    line(title, 245, 'bold 32px sans-serif', '#ffcf88')
    ctx.lineWidth = 18
    for (const [n, colour] of [
      [100, '#387160'],
      [score, '#ffcf88'],
    ]) {
      ctx.beginPath()
      ctx.strokeStyle = colour
      ctx.arc(540, 509, 195, -Math.PI / 2, -Math.PI / 2 + (n * Math.PI) / 50)
      ctx.stroke()
    }
    line(String(score), 545, 'bold 144px Georgia')
    line('out of 100', 614, '34px sans-serif')
    line(stats().streak + ' day practice streak', 807, '42px Georgia')
    line(
      contest ? 'Try this week’s problems' : 'Try the daily challenge',
      927,
      'bold 38px sans-serif',
      '#ffcf88',
    )
    line(location.host + path, 993, '34px sans-serif')
    const a = document.createElement('a')
    a.href = canvas.toDataURL('image/png')
    a.download = 'practice-score.png'
    a.click()
  }
  return (
    <div className="prep row">
      <Share
        path={path}
        whatsapp
        label="Share score"
        text={
          'I scored ' +
          score +
          (contest
            ? '/100 on the weekly coding practice. Your turn!'
            : '/100 in a practice mock. Try today’s question!')
        }
      />
      <button className="btn" onClick={download}>
        Save scorecard
      </button>
      <button className="btn" onClick={() => window.print()}>
        Print or save PDF
      </button>
      <a href="/interview-planner">Plan my next session</a>
    </div>
  )
}
