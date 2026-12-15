import { useState } from 'react'
import { download } from '../student/student'
const names = {
  studio_view: 'Placement studio opens',
  studio_referral: 'Visits via a challenge invitation',
  sprint_plan: 'Legacy plan interactions',
  study_saved:'Plans saved',study_session_done:'Study sessions marked done',study_start:'Browsers completing their first plan session',
  study_return7:'Browsers returning on day seven',job_match:'Job descriptions analysed',revision_started:'Revision sessions started',
  daily_interview_done:'Daily interviews finished',live_contest_done:'Saturday contests finished',invite_shared:'Referral links copied or shared',
  plus_view:'Practice pack visits',plus_done:'Practice packs reviewed',comparison_view:'Mock comparison views',
  simulation_finished: 'Company simulations completed',
  skill_track_done: 'Practice tracks reviewed',
  interest_view: 'Plan enquiry page opens',
  challenge_shared: 'Invitation links copied',
  practice_view: 'Practice pages opened',
  answer_checked: 'Initial answer checks',
  retry_checked: 'Answers checked again',
  resume_checked: 'Resume checks',
  plan_created: 'Study plans created',
  share_opened: 'Share menus opened',
  link_copied: 'Share links copied',
  shared_visit: 'Visits from a shared link',
  course_week_done: 'Course weeks marked complete',
  guide_answered: 'Guide exercises attempted',
  pdf_clicked: 'Workbook download clicks',
  excel_pass: 'Excel cases solved',
  sql_pass: 'SQL challenges solved',
  daily_pass: 'Daily coding challenges solved',
  contest_complete: 'Contests finished',
  rehearsal_review: 'Rehearsals reviewed',
  rehearsal_retry: 'Rehearsals compared',
}
export default function PracticeActivity({ rows }) {
  const [days, choose] = useState(7)
  const current = days === 7 ? 'week' : 'month',
    previous = days === 7 ? 'priorWeek' : 'priorMonth'
  const data = Object.entries(names).map(([key, name]) => {
    const event = rows.find((e) => e.event === key)
    const now = event?.[current] || 0,
      prior = event?.[previous] || 0
    return [name, event?.today || 0, now, prior, now - prior]
  })
  const heading = ['Practice action', 'Today', days + ' days', 'Previous ' + days, 'Change']
  const csv = () =>
    download(
      'practice-' + days + '-days.csv',
      [heading, ...data].map((row) => row.join(',')).join('\r\n'),
      'text/csv;charset=utf-8',
    )
  return (
    <section className="panel">
      <h2>Practice activity</h2>
      <div className="row">
        <label>
          Compare periods
          <select value={days} onChange={(e) => choose(Number(e.target.value))}>
            <option value="7">7 days</option>
            <option value="28">28 days</option>
          </select>
        </label>
        <button className="btn" onClick={csv}>
          Download totals
        </button>
      </div>
      <p>
        Two complete periods ending yesterday, using database dates. Today is separate. Counts
        measure actions. A person can repeat them and a zero may mean tracking was unavailable.
      </p>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', textAlign: 'left', borderSpacing: '8px' }}>
          <thead>
            <tr>
              {heading.map((h) => (
                <th key={h} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map(([key, ...values]) => (
              <tr key={key}>
                <th scope="row">{key}</th>
                {values.map((v, i) => (
                  <td key={i}>
                    {i === 3 && v > 0 ? '+' : ''}
                    {v}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <small>
        Use Search Console for search impressions and clicks. Only AdSense reports can confirm
        earnings. Avoid clicking your own ads or requesting ad clicks.
      </small>
    </section>
  )
}
