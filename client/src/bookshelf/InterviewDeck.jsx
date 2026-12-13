import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, ChevronDown, Pause, Play, RotateCcw } from 'lucide-react'
import { books, href, languageNames, lessonId } from './books.mjs'
import { questions } from './interview.mjs'

const deck = books.filter((book) => questions[book.id])
const minute = 60000

// Each comparison refers to the specific example in the follow-up, independent of the student's notes.
const examples = {
  js: [
    'I start at −8 and update to −3. Starting at zero would give zero, a score nobody earned.',
    'Main −8 se shuru karke −3 par update karunga. Zero se shuru karne par jawab zero aayega, jo kisi ka score nahi hai.',
  ],
  py: [
    'I keep a set of casefolded skills for lookups. The first time I see a key, I append its original spelling to the result.',
    'Main casefold ki hui skills ek set mein rakhta hoon. Nayi key mile toh uski asli spelling result mein jodta hoon.',
  ],
  sql: [
    'I add the unique student ID as the final ORDER BY column. It decides which Noor appears first when both name and score match.',
    'ORDER BY mein aakhir mein unique student ID rakhunga. Naam aur score same hon tab bhi ID se dono Noor ka order tay rahega.',
  ],
  'js-strings': [
    'Both suffixes become 3. I keep the suffix as text so the desk can tell parcel 003 from parcel 3.',
    'Dono ka number 3 ban jaayega. Main aakhri hissa text rakhunga taaki parcel 003 aur 3 alag dikhein.',
  ],
  'py-strings': [
    'A single-space separator leaves tabs in place and creates empty words between spaces. I use split() without arguments to group whitespace.',
    'Ek space par todne se tabs reh jaate hain aur khaali words ban sakte hain. Main bina argument ke split() use karunga.',
  ],
  'sql-distinct': [
    'That learner counts once in SQL and once in Python. I count distinct student IDs across all topics to get a reach of one.',
    'Student SQL aur Python mein ek-ek baar ginega. Sabhi topics par saath mein distinct student IDs ginunga toh sirf ek milega.',
  ],
  'js-arrays': [
    'Filtering removes a paid shift and shifts later entries out of place. I map every shift and leave a five-hour shift at five.',
    'Filter se paid shift hat jaayegi aur baaki entries ki jagah badlegi. Main map se har shift rakhunga. Paanch ghante ki shift paanch hi rahegi.',
  ],
  'py-lists': [
    'Removing every Ali would lose the second reader. I move only the entry at index zero to the end of the queue.',
    'Naam se saare Ali hataane par doosra reader bhi hat jaayega. Main sirf index zero ki entry queue ke end mein bhejunga.',
  ],
  'sql-aggregates': [
    'Neither row reaches 40, but together they total 50. I group by topic and apply the threshold to SUM(minutes) in HAVING.',
    'Dono rows alag se 40 tak nahi pahunchti, par total 50 hai. Topic par group karke HAVING mein SUM(minutes) par limit lagaunga.',
  ],
  'js-objects': [
    'I initialise all three counters to zero, count by name, then return tea, poha and idli in menu order. Poha stays second with zero.',
    'Teenon counts zero se shuru karunga. Naam se ginkar tea, poha aur idli isi order mein dunga. Poha doosri jagah zero hi rahega.',
  ],
  'py-loops': [
    'The second batch takes the total from 60 to 100. Later batches can only add orders, so they cannot change when we first reached 100.',
    'Doosre batch ke baad 60 se 100 ho jaate hain. Agle batch sirf orders badha sakte hain, isliye pehli baar 100 kab hue ye nahi badlega.',
  ],
  'sql-joins': [
    'I start with students and use NOT EXISTS for a matching SQL session by student ID. A Python session cannot disqualify a student.',
    'Students se shuru karke har ID ke liye SQL session par NOT EXISTS lagaunga. Sirf Python karne waala student list mein rahega.',
  ],
  'js-functions': [
    'One plus three fits in one box only if the customers share it. I round each order up separately, giving one box each and two in total.',
    'Chaar kitaabein ek dabbe mein tabhi aayengi jab dono customer use share karein. Alag orders ke liye ek-ek, yaani do dabbe lagenge.',
  ],
  'py-dictionaries': [
    'I keep a dictionary by block. After incrementing the current block, I append its count. A, B, A produces 1, 1, 2 in a single pass.',
    'Har block ka count dictionary mein rakhunga. Har parcel par uska count badhaakar likhunga. A, B, A ka result ek pass mein 1, 1, 2 hai.',
  ],
  'sql-subqueries': [
    'The first row gives just one winner. Filtering on score equal to the class maximum keeps all three tied students.',
    'Pehli row sirf ek winner degi. Class ke maximum ke barabar score waali sabhi rows chununga toh teenon students milenge.',
  ],
  'js-search': [
    'Minute 15 works, so I save it while checking earlier trains. Minute 10 is too early. The saved 15 is the earliest train I can catch.',
    '15 ki train mil sakti hai, isliye use yaad rakhkar pehle ka time check karunga. 10 nikal chuki hai. Sabse pehli milne waali train 15 ki hai.',
  ],
  'py-pointers': [
    'I rule out 9 kg. Even its lightest partner gives 11 kg, so every other possible partner would also exceed 10 kg.',
    '9 kg waala parcel hataunga. Sabse halke parcel ke saath bhi 11 kg hote hain, toh kisi aur ke saath bhi 10 se zyada hi hoga.',
  ],
  'js-bike-pass': [
    'Neither ₹30 ride reaches the cap alone, so separate caps charge ₹60. I total the day first, then cap it at ₹50 to avoid a ₹10 overcharge.',
    'Dono rides alag se ₹50 se kam hain, toh alag limit par ₹60 lagenge. Pehle din ka total nikaalkar ₹50 ki limit lagaunga. Isse ₹10 bachenge.',
  ],
  'py-workshop-votes': [
    'I count all votes first. Both finish on two. I then scan the original order and choose the first topic with that count, which is SQL.',
    'Pehle sab votes ginunga. Dono ko do mile. Ab asli order mein do votes waala pehla topic chununga, yaani SQL.',
  ],
  'sql-coaching-project': [
    'I left join sessions onto students and use COALESCE on the sum. A missing total becomes zero minutes, so the student qualifies.',
    'Students ke saath sessions ka LEFT JOIN karunga. COALESCE se missing total zero minute banega aur student list mein aa jaayega.',
  ],
  'js-ticket-bugs': [
    'I copy the array with slice() and sort the copy using (a, b) => a - b. The screen shows 1, 2, 10 and the original stays 10, 2, 1.',
    'slice() se copy banakar us par (a, b) => a - b se sort karunga. Screen par 1, 2, 10 dikhega aur asli order 10, 2, 1 rahega.',
  ],
  'py-debug-streaks': [
    'The longest run is the final two days. With no later miss it never gets recorded, so I update the best after each successful day.',
    'Sabse lambi streak aakhri do din ki hai. Baad mein koi miss nahi hai, isliye har successful din par best update karunga.',
  ],
  'sql-counting-bugs': [
    'SUM(DISTINCT score) keeps only one 80. I keep one row per student ID before summing so the two students contribute 160 together.',
    'SUM(DISTINCT score) mein 80 sirf ek baar aayega. Har student ID ki ek row rakhkar jodunga taaki dono milkar 160 dein.',
  ],
}

function Timer() {
  const [remaining, setRemaining] = useState(minute)
  const [deadline, setDeadline] = useState(null)
  const seconds = Math.ceil(remaining / 1000)
  const running = deadline !== null

  useEffect(() => {
    if (!running) return
    function tick() {
      const left = Math.max(0, deadline - performance.now())
      setRemaining(left)
      if (!left) setDeadline(null)
    }
    const timer = setInterval(tick, 150)
    return () => clearInterval(timer)
  }, [deadline, running])

  function toggle() {
    if (running) {
      setRemaining(Math.max(0, deadline - performance.now()))
      setDeadline(null)
    } else {
      const duration = remaining || minute
      setRemaining(duration)
      setDeadline(performance.now() + duration)
    }
  }

  return (
    <section className="drill-timer" aria-label="Optional one-minute timer">
      <div>
        <span className="drill-caption">Speaking time</span>
        <strong role="timer" aria-label={seconds + ' seconds left'}>
          {seconds === 60 ? '1' : '0'}:{String(seconds % 60).padStart(2, '0')}
        </strong>
      </div>
      <div className="drill-clock-actions">
        <button className="drill-primary" onClick={toggle}>
          {running ? <Pause size={16} /> : <Play size={16} />}
          {running ? 'Pause' : !seconds ? 'Start again' : remaining < minute ? 'Resume' : 'Start timer'}
        </button>
        <button
          className="drill-reset"
          aria-label="Reset timer"
          title="Reset timer"
          onClick={() => {
            setDeadline(null)
            setRemaining(minute)
          }}
        >
          <RotateCcw size={16} />
        </button>
      </div>
      <p role="status">
        {!seconds
          ? 'Time is up. Review your answer or try again.'
          : 'Optional one-minute timer. No audio is recorded.'}
      </p>
    </section>
  )
}

const checks = [
  ['I answered the question directly.', 'Start with your decision in one sentence.'],
  ['I walked through an example.', 'Use the values in the question and explain each step.'],
  ['I explained what could go wrong.', 'Name one mistake and show how it would change the result.'],
]

function Review({ example }) {
  const [marked, setMarked] = useState({})
  const next = checks.findIndex((_, i) => !marked[i])
  return (
    <section className="drill-review">
      <h2>Self-review</h2>
      {checks.map(([text], i) => (
        <label key={text}>
          <input
            type="checkbox"
            checked={!!marked[i]}
            onChange={(e) => setMarked({ ...marked, [i]: e.target.checked })}
          />
          {text}
        </label>
      ))}
      <p role="status">
        {next < 0
          ? 'Try once more without your notes. Keep the example and shorten the opening.'
          : checks[next][1]}
      </p>
      <details>
        <summary>
          Compare with a sample answer <ChevronDown size={16} />
        </summary>
        <p>{example}</p>
      </details>
    </section>
  )
}

export function InterviewDeck({ info, patch, saved }) {
  const [index, setIndex] = useState(() => deck.findIndex((b) => b.id === 'js'))
  const b = deck[index]
  const lang = info.locale === 'hi' ? 'hi' : 'en'
  const answer = info.answers?.[b.id] || ''
  const completed = b.lessons.filter((_, i) => info.won?.[lessonId(b, i)]).length
  return (
    <div className="wrap drills">
      <div className="drill-head">
        <div>
          <h1>Interview drills</h1>
          <p>Practise your answer out loud, then review it in your own words.</p>
        </div>
        <div className="drill-language" role="group" aria-label="Question language">
          {['en', 'hi'].map((k) => (
            <button key={k} aria-pressed={k === lang} onClick={() => patch({ locale: k })}>
              {k === 'hi' ? 'Hinglish' : 'English'}
            </button>
          ))}
        </div>
      </div>
      <div className="drill-layout">
        <section className="drill-sheet" aria-label="Interview question">
          <div className="drill-picker">
            <button
              title="Previous question"
              aria-label="Previous question"
              disabled={!index}
              onClick={() => setIndex(index - 1)}
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <select
                aria-label="Choose a question"
                value={index}
                onChange={(e) => setIndex(Number(e.target.value))}
              >
                {deck.map((book, i) => (
                  <option key={book.id} value={i}>
                    {i + 1}. {book.title}
                    {info.answers?.[book.id]?.trim() ? ' ✓' : ''}
                  </option>
                ))}
              </select>
              <ChevronDown size={16} />
            </div>
            <button
              title="Next question"
              aria-label="Next question"
              disabled={index === deck.length - 1}
              onClick={() => setIndex(index + 1)}
            >
              <ArrowRight size={18} />
            </button>
          </div>
          <div aria-live="polite" aria-atomic="true" className="drill-question">
            <span className="drill-caption">
              {languageNames[b.language]} · Question {index + 1} of {deck.length}
            </span>
            <h2>{questions[b.id][lang]}</h2>
          </div>
          <label className="drill-notes">
            Your approach
            <textarea
              key={b.id}
              maxLength={2500}
              rows={5}
              value={answer}
              placeholder={
                lang === 'hi'
                  ? 'Apni baat ek example ke saath samjhao…'
                  : 'Explain your approach with an example…'
              }
              onChange={(e) => patch({ answers: { ...info.answers, [b.id]: e.target.value } })}
            />
          </label>
          <div className="drill-save">
            <span>{saved ? 'Notes saved on this device' : 'Notes available for this session only'}</span>
            <span>{answer.length} / 2500</span>
          </div>
          <div className="drill-course">
            <a href={href(b)}>
              <BookOpen size={17} />
              {b.title}
              <ArrowRight size={15} />
            </a>
            <span>
              {completed} of {b.lessons.length} chapters complete
            </span>
          </div>
        </section>
        <Timer key={'timer-' + b.id} />
        <Review key={'review-' + b.id} example={examples[b.id][lang === 'hi' ? 1 : 0]} />
      </div>
    </div>
  )
}
