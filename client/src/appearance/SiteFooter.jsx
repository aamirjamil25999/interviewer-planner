import { CodeXml, ArrowUpRight, MessageCircle } from 'lucide-react'
import './footer.css'

export default function SiteFooter() {
  return (
    <footer className="ip-footer">
      <div className="ip-footer-main">
        <div className="ip-footer-about">
          <a href="/" className="ip-wordmark" aria-label="InterviewPlanner home">
            <span>
              <CodeXml aria-hidden size={21} />
            </span>
            InterviewPlanner
          </a>
          <p>Learn to code, practise interviews and get ready for placements.</p>
          <a className="ip-support" href="/contact">
            <MessageCircle size={16} aria-hidden />
            Contact us
            <ArrowUpRight size={15} aria-hidden />
          </a>
        </div>
        <nav aria-label="Learning resources">
          <strong>Learn</strong>
          <a href="/learn">Bookshelf</a>
          <a href="/learn#/paths">Learning paths</a>
          {__NETLIFY__ && <a href="/library">Interview library</a>}
          <a href="/study-guides">Study guides</a>
          <a href="/opportunities">Placement calendar</a>
        </nav>
        <nav aria-label="Practice resources">
          <strong>Practise</strong>
          <a href="/#practice">Mock interview</a>
          <a href="/daily-interview">Daily interview</a>
          <a href="/coding-practice">Coding lab</a>
          <a href="/my-prep">My preparation</a>
          <a href="/interview-experiences">Interview experiences</a>
        </nav>
        <nav aria-label="Support resources">
          <strong>Support</strong>
          <a href="/about">About us</a>
          <a href="/learn#/guide">How it works</a>
          <a href="/account-security">Account security</a>
          <a href="/contact?topic=bug">Report a problem</a>
        </nav>
      </div>
      <div className="ip-footer-end">
        <span>© {new Date().getFullYear()} InterviewPlanner.top</span>
        <a href="/privacy">Privacy &amp; cookies</a>
        <a href="/terms">Terms</a>
      </div>
    </footer>
  )
}
