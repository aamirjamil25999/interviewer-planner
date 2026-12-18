import { track as countPractice } from '../prep/tracking'
import { workbooks, resumes } from './downloads.js'
import { FileDown } from 'lucide-react'
export default function Downloads() {
  return (
    <>
      <section className="toolgrid">
        {workbooks.map(([id, title, info, href]) => (
          <article className="sheet" key={id}>
            <h2>{title}</h2>
            <p>{info}</p>
            <a
              download
              onClick={() => countPractice('pdf_clicked')}
              className="btn primary"
              href={'/resources/' + id + '.pdf'}
            >
              <FileDown size={17} /> Download PDF
            </a>
            <a href={href}>Practise online →</a>
          </article>
        ))}
      </section>
      <section className="toolgroup">
        <h2>Resume templates for freshers</h2>
        <p>
          These profiles are fictional. Replace the contact details, projects and achievements with
          your own work before sending a resume.
        </p>
        <div className="pair">
          {resumes.map(([id, title]) => (
            <article className="sheet" key={id}>
              <h3>{title}</h3>
              <a download href={'/resources/' + id + '-resume.pdf'}>
                Download sample resume (PDF)
              </a>
              <a className="btn" href={'/resume-builder?template=' + id}>
                Edit in resume builder →
              </a>
            </article>
          ))}
        </div>
      </section>
      <a href="/interview-planner">Schedule revision with the interview planner →</a>
    </>
  )
}
