// Each case starts from the shared students and sessions seed.
const copy = (en, hi) => ({ en, hi })
const check = (expected, input = '') => ({ input, expected })
const addSessions = (rows) => 'INSERT INTO sessions VALUES ' + rows + ';'
const addStudents = (rows) => 'INSERT INTO students VALUES ' + rows + ';'

export const sqlBooks = [
  {
    id: 'sql-distinct',
    title: 'Distinct values',
    language: 'sql',
    section: 'core',
    company: 'Kiteleaf Learning · Course catalogue',
    description: 'Build a topic menu and measure how many students use it.',
    story: 'The catalogue editor sees a menu item for every practice session.',
    level: 'Beginner',
    lessons: [
      {
        title: 'One label per topic',
        minutes: 3,
        concept: copy(
          '`SELECT DISTINCT topic` keeps one copy of each topic. Adding another column changes what counts as a duplicate.',
          '`SELECT DISTINCT topic` har topic ki ek copy rakhta hai. Ek aur column jodoge toh dono columns ki jodi compare hogi.',
        ),
        task: copy(
          'Build a menu from sessions. Return just the topic names, once each, in alphabetical order.',
          'Sessions se menu banao. Sirf topic ke naam dikhao, har naam ek baar, A se Z ke order mein.',
        ),
        hint: copy(
          'Put `DISTINCT` after `SELECT`. Leave out the session ID so two SQL entries can collapse into one.',
          '`SELECT` ke baad `DISTINCT` lagao. Session ID hata do taaki SQL ki do entries ek ho sakein.',
        ),
        why: copy(
          'Explain why adding the session ID brings duplicates back to the menu. Each ID makes a different pair with the topic.',
          'Session ID jodne se menu mein naam dobara kyun aata hai? Har ID aur topic ki jodi alag hoti hai.',
        ),
        starter: 'SELECT topic\nFROM sessions\nORDER BY topic;',
        solution: 'SELECT DISTINCT topic\nFROM sessions\nORDER BY topic;',
        cases: [
          check([['React'], ['SQL']]),
          check([['Excel'], ['React'], ['SQL']], addSessions("(5, 1, 'Excel', 15)")),
          check([['React'], ['SQL']], addSessions("(5, 4, 'SQL', 15), (6, 4, 'React', 20)")),
        ],
      },
      {
        title: 'Visits and visitors',
        minutes: 4,
        concept: copy(
          '`COUNT(*)` counts rows. `COUNT(DISTINCT student_id)` counts different student IDs even when one student returns.',
          '`COUNT(*)` saari rows ginta hai. `COUNT(DISTINCT student_id)` har student ID ko ek baar ginta hai, chahe koi baar baar aaye.',
        ),
        task: copy(
          'Return one row with the total number of sessions, followed by the number of students who attended at least once.',
          'Ek row mein pehle total sessions dikhao, phir un students ki ginti dikhao jo kam se kam ek baar aaye.',
        ),
        hint: copy(
          'Put both counts in one `SELECT` over sessions. Asha has two visits but only one student ID.',
          'Sessions par ek hi `SELECT` mein dono counts likho. Asha do baar aayi hai, lekin uski student ID ek hi hai.',
        ),
        why: copy(
          'An interviewer may ask what happens on the next visit. A returning student increases only the first number.',
          'Agli visit par kya badlega? Purana student phir aaye toh sirf pehla number badhta hai.',
        ),
        starter: 'SELECT COUNT(*), COUNT(student_id)\nFROM sessions;',
        solution: 'SELECT COUNT(*), COUNT(DISTINCT student_id)\nFROM sessions;',
        cases: [
          check([[4, 3]]),
          check([[5, 3]], addSessions("(5, 2, 'SQL', 10)")),
          check([[6, 4]], addSessions("(5, 4, 'Excel', 15), (6, 4, 'SQL', 30)")),
        ],
      },
    ],
  },
  {
    id: 'sql-aggregates',
    title: 'Sums and averages',
    language: 'sql',
    section: 'core',
    company: 'Mintboard Academy · Tutor scheduling',
    description: 'Compare session lengths and find topics that need more tutor time.',
    story: 'A tutor wants to reserve extra time for topics with at least 40 minutes of practice.',
    level: 'Beginner',
    lessons: [
      {
        title: 'Average session length',
        minutes: 4,
        concept: copy(
          '`AVG(minutes)` averages session lengths. `ROUND(AVG(minutes), 1)` rounds the final result to one decimal place.',
          '`AVG(minutes)` session ka average time deta hai. `ROUND(AVG(minutes), 1)` us result ko ek decimal tak round karta hai.',
        ),
        task: copy(
          'For each topic, return topic, total minutes and average minutes per session rounded to one decimal. Sort by topic A to Z.',
          'Har topic ke liye topic, total minutes aur per session average minutes dikhao. Average ek decimal tak round karo. Topic A se Z rakho.',
        ),
        hint: copy(
          'Use `SUM` and `AVG` on the same column in one group. React has 15 and 25 minutes, giving a mean of 20.',
          'Ek hi group mein minutes par `SUM` aur `AVG` lagao. React ke 15 aur 25 minutes ka average 20 hai.',
        ),
        why: copy(
          'Ask what the average describes. A student with three sessions contributes three observations to a per-session average.',
          'Pehle poochho average kis cheez ka hai. Ek student ke teen sessions hon toh per session average mein teen values aayengi.',
        ),
        starter: 'SELECT topic, SUM(minutes)\nFROM sessions\nGROUP BY topic\nORDER BY topic;',
        solution:
          'SELECT topic, SUM(minutes), ROUND(AVG(minutes), 1)\nFROM sessions\nGROUP BY topic\nORDER BY topic;',
        cases: [
          check([
            ['React', 40, 20],
            ['SQL', 30, 15],
          ]),
          check(
            [
              ['React', 40, 20],
              ['SQL', 50, 16.7],
            ],
            addSessions("(5, 2, 'SQL', 20)"),
          ),
          check(
            [
              ['Java', 18, 18],
              ['React', 52, 17.3],
              ['SQL', 30, 15],
            ],
            addSessions("(5, 4, 'Java', 18), (6, 1, 'React', 12)"),
          ),
        ],
      },
      {
        title: 'Reserve tutor time',
        minutes: 5,
        concept: copy(
          '`WHERE` filters individual rows. `HAVING SUM(minutes) >= 40` checks a total after grouping the rows.',
          '`WHERE` ek ek row ko filter karta hai. `HAVING SUM(minutes) >= 40` group banne ke baad uska total check karta hai.',
        ),
        task: copy(
          'Return topic and total minutes for topics with at least 40 minutes. Sort by total descending, then topic A to Z.',
          'Jin topics par kam se kam 40 minute lage unka topic aur total minutes dikhao. Bada total pehle, tie ho toh topic A se Z.',
        ),
        hint: copy(
          'Put `HAVING` between `GROUP BY` and `ORDER BY`. Two short React sessions together reach exactly 40 minutes.',
          '`GROUP BY` aur `ORDER BY` ke beech `HAVING` lagao. React ke do chhote sessions milkar theek 40 minute bante hain.',
        ),
        why: copy(
          'Explain why a row filter for 40 minutes would miss React. The threshold applies to the combined practice time.',
          '40 minute ka row filter React ko kyun hata dega? Limit dono sessions ke mile hue time par hai.',
        ),
        starter:
          'SELECT topic, SUM(minutes) AS total\nFROM sessions\nGROUP BY topic\nORDER BY total DESC, topic;',
        solution:
          'SELECT topic, SUM(minutes) AS total\nFROM sessions\nGROUP BY topic\nHAVING SUM(minutes) >= 40\nORDER BY total DESC, topic;',
        cases: [
          check([['React', 40]]),
          check(
            [
              ['React', 40],
              ['SQL', 40],
            ],
            addSessions("(5, 3, 'SQL', 10), (6, 4, 'Java', 39)"),
          ),
          check(
            [
              ['SQL', 50],
              ['React', 40],
            ],
            addSessions("(5, 3, 'SQL', 20), (6, 1, 'Excel', 5)"),
          ),
        ],
      },
    ],
  },
  {
    id: 'sql-joins',
    title: 'Inner and left joins',
    language: 'sql',
    section: 'core',
    company: 'Pebble Grove · Workshop desk',
    description: 'Match attendance to student records and find learners waiting to start.',
    story: 'The desk needs an SQL workshop log and a separate list for welcome calls.',
    level: 'Beginner',
    lessons: [
      {
        title: 'SQL workshop log',
        minutes: 5,
        concept: copy(
          'An `INNER JOIN` pairs matching rows. Use `ON` to match a session’s student ID to the ID in students.',
          '`INNER JOIN` matching rows ko milata hai. `ON` mein session ki student ID ko students table ki ID se milao.',
        ),
        task: copy(
          'For each SQL session, show student name and minutes. Sort by session ID ascending. Keep repeat visits.',
          'Har SQL session ka student name aur minutes dikhao. Chhoti session ID pehle rakho. Repeat visits bhi dikhao.',
        ),
        hint: copy(
          'Join `students AS t` on `t.id = s.student_id` before the topic filter. Change the first result column to `t.name`.',
          'Topic filter se pehle `students AS t` ko `t.id = s.student_id` par join karo. Result ka pehla column `t.name` rakho.',
        ),
        why: copy(
          'Show how to check the key. Session 1 belongs to student 2, so its first name should be Asha. Matching the two IDs directly gives Kabir.',
          'Key kaise check karoge? Session 1 student 2 ka hai, isliye Asha dikhni chahiye. Dono tables ki id seedha milaoge toh Kabir dikhega.',
        ),
        starter:
          "SELECT s.student_id, s.minutes\nFROM sessions AS s\nWHERE s.topic = 'SQL'\nORDER BY s.id;",
        solution:
          "SELECT t.name, s.minutes\nFROM sessions AS s\nJOIN students AS t ON t.id = s.student_id\nWHERE s.topic = 'SQL'\nORDER BY s.id;",
        cases: [
          check([
            ['Asha', 20],
            ['Dev', 10],
          ]),
          check(
            [
              ['Asha', 20],
              ['Dev', 10],
              ['Asha', 20],
            ],
            addSessions("(5, 2, 'SQL', 20)"),
          ),
          check(
            [
              ['Asha', 20],
              ['Dev', 10],
              ['Kabir', 12],
            ],
            addSessions("(5, 4, 'Java', 30), (6, 1, 'SQL', 12)"),
          ),
        ],
      },
      {
        title: 'Welcome call list',
        minutes: 6,
        concept: copy(
          '`LEFT JOIN` keeps every row from the left table. When no row matches, columns from the right table contain `NULL`.',
          '`LEFT JOIN` left table ki har row rakhta hai. Match na mile toh right table ke columns mein `NULL` aata hai.',
        ),
        task: copy(
          'Return student ID and name for students with no sessions in any topic. Put the smallest student ID first.',
          'Jinka kisi bhi topic mein koi session nahi hai unki student ID aur name dikhao. Sabse chhoti student ID pehle rakho.',
        ),
        hint: copy(
          'Start from students. After the join, use `WHERE s.id IS NULL` to keep only students without a matching session.',
          'Students se shuru karo. Join ke baad `WHERE s.id IS NULL` se sirf un students ko rakho jinka koi session nahi mila.',
        ),
        why: copy(
          'Explain why a plain inner join cannot build this list. A student without a matching session disappears before filtering.',
          'Inner join se yeh list kyun nahi banegi? Jiska session nahi mila uski row filter se pehle hi hat jaati hai.',
        ),
        starter:
          'SELECT t.id, t.name\nFROM students AS t\nLEFT JOIN sessions AS s ON s.student_id = t.id\nORDER BY t.id;',
        solution:
          'SELECT t.id, t.name\nFROM students AS t\nLEFT JOIN sessions AS s ON s.student_id = t.id\nWHERE s.id IS NULL\nORDER BY t.id;',
        cases: [
          check([[4, 'Riya']]),
          check(
            [
              [4, 'Riya'],
              [5, 'Alia'],
            ],
            addStudents("(5, 'Alia', 60)"),
          ),
          check([], addSessions("(5, 4, 'Excel', 12)")),
        ],
      },
    ],
  },
  {
    id: 'sql-subqueries',
    title: 'Subqueries',
    language: 'sql',
    section: 'core',
    company: 'Copper Finch · Peer mentoring',
    description: 'Use the latest class scores to select mentors and recognise every top scorer.',
    story: 'A fixed cutoff keeps going stale when new assessment scores arrive.',
    level: 'Intermediate',
    lessons: [
      {
        title: 'Beat the class mean',
        minutes: 5,
        concept: copy(
          'A query in parentheses can supply one value to another query. For example, `(SELECT AVG(score) FROM students)` gives the class mean.',
          'Brackets mein likhi query doosri query ko ek value de sakti hai. `(SELECT AVG(score) FROM students)` se class ka average milega.',
        ),
        task: copy(
          'Show name and score for students strictly above the class average. Sort by score highest first, breaking ties by student ID.',
          'Class average se zyada score waalon ka name aur score dikhao. Bada score pehle, tie ho toh chhoti student ID pehle.',
        ),
        hint: copy(
          'After `WHERE score >`, put the average query in parentheses. Use the unrounded mean, which starts at 83.75.',
          '`WHERE score >` ke baad brackets mein average waali query likho. Average round mat karo. Shuru mein yeh 83.75 hai.',
        ),
        why: copy(
          'Describe what happens when a new score arrives. The class mean moves, so a previous qualifier can fall below it.',
          'Naya score aane par kya hoga? Class average badal sakta hai, isliye pehle qualify karne waala bhi list se bahar ho sakta hai.',
        ),
        starter: 'SELECT name, score\nFROM students\nORDER BY score DESC, id;',
        solution:
          'SELECT name, score\nFROM students\nWHERE score > (SELECT AVG(score) FROM students)\nORDER BY score DESC, id;',
        cases: [
          check([
            ['Asha', 92],
            ['Riya', 85],
          ]),
          check(
            [
              ['Sana', 100],
              ['Asha', 92],
            ],
            addStudents("(5, 'Sana', 100)"),
          ),
          check(
            [
              ['Asha', 92],
              ['Riya', 85],
              ['Dev', 80],
            ],
            addStudents("(5, 'Jay', 55)"),
          ),
        ],
      },
      {
        title: 'Share first place',
        minutes: 5,
        concept: copy(
          '`MAX(score)` finds the highest score. Compare every student to that one value to keep everyone who reached it.',
          '`MAX(score)` sabse bada score deta hai. Har student ka score us value se milao taaki saare toppers mil sakein.',
        ),
        task: copy(
          'Return the ID and name of every student tied for the highest score, in increasing student ID order.',
          'Sabse zyada score paane waale har student ki ID aur name dikhao. Chhoti student ID pehle rakho.',
        ),
        hint: copy(
          'Use `WHERE score = (SELECT MAX(score) FROM students)`. Check what happens when two students both score 92.',
          '`WHERE score = (SELECT MAX(score) FROM students)` lagao. Check karo ki do students ke 92 aane par kya hota hai.',
        ),
        why: copy(
          'Ask whether first place can be shared. A query ending in `LIMIT 1` silently leaves out other winners.',
          'Pehle poochho ki first place share ho sakti hai kya. `LIMIT 1` lagane se baaki winners list mein nahi aayenge.',
        ),
        starter: 'SELECT id, name\nFROM students\nORDER BY id;',
        solution:
          'SELECT id, name\nFROM students\nWHERE score = (SELECT MAX(score) FROM students)\nORDER BY id;',
        cases: [
          check([[2, 'Asha']]),
          check(
            [
              [2, 'Asha'],
              [5, 'Aman'],
            ],
            addStudents("(5, 'Aman', 92)"),
          ),
          check(
            [
              [5, 'Zoya'],
              [6, 'Ash'],
            ],
            addStudents("(5, 'Zoya', 99), (6, 'Ash', 99)"),
          ),
        ],
      },
    ],
  },
  {
    id: 'sql-coaching-project',
    title: 'Coach outreach report',
    language: 'sql',
    section: 'project',
    company: 'Maple Loom · Placement coaching',
    description: 'Build a practice report and use it to invite students to a mock interview.',
    story: 'Coaches offer extra practice to high scorers who have logged fewer than 30 minutes.',
    level: 'Intermediate',
    lessons: [
      {
        title: 'Build the time report',
        minutes: 7,
        concept: copy(
          '`SUM` over missing matches yields `NULL`. Here a missing session means zero practice, so `COALESCE(SUM(s.minutes), 0)` gives zero.',
          'Match na milne par `SUM` se `NULL` milta hai. Yahan bina session ke time zero hai, isliye `COALESCE(SUM(s.minutes), 0)` lagao.',
        ),
        task: copy(
          'Show every student’s ID, name and total practice minutes, including zero. Sort by student ID ascending.',
          'Har student ki ID, name aur total practice minutes dikhao. Session na ho toh zero rakho. Chhoti student ID pehle dikhao.',
        ),
        hint: copy(
          'Group by `t.id, t.name` so two students called Dev stay separate. Replace the raw minutes column with a sum that handles missing rows.',
          '`t.id, t.name` se group karo taaki Dev naam ke do students alag rahein. Minutes ki jagah sum lagao aur missing time ko zero karo.',
        ),
        why: copy(
          'Tell the interviewer why zero is valid here. If a missing row meant a delayed sync, reporting zero would need a separate check.',
          'Zero kyun sahi hai? Yahan saare sessions record hue hain. Agar sync late hota toh zero dikhane se pehle check karna padta.',
        ),
        starter:
          'SELECT t.id, t.name, s.minutes\nFROM students AS t\nLEFT JOIN sessions AS s ON s.student_id = t.id\nORDER BY t.id;',
        solution:
          'SELECT t.id, t.name, COALESCE(SUM(s.minutes), 0)\nFROM students AS t\nLEFT JOIN sessions AS s ON s.student_id = t.id\nGROUP BY t.id, t.name\nORDER BY t.id;',
        cases: [
          check([
            [1, 'Kabir', 15],
            [2, 'Asha', 45],
            [3, 'Dev', 10],
            [4, 'Riya', 0],
          ]),
          check(
            [
              [1, 'Kabir', 15],
              [2, 'Asha', 45],
              [3, 'Dev', 10],
              [4, 'Riya', 0],
              [5, 'Dev', 0],
            ],
            addStudents("(5, 'Dev', 86)"),
          ),
          check(
            [
              [1, 'Kabir', 15],
              [2, 'Asha', 45],
              [3, 'Dev', 30],
              [4, 'Riya', 22],
            ],
            addSessions("(5, 3, 'SQL', 20), (6, 4, 'React', 22)"),
          ),
        ],
      },
      {
        title: 'Choose who to invite',
        minutes: 8,
        concept: copy(
          'A score belongs to one student. Check it with `WHERE`. Practice time spans sessions, so check the total with `HAVING`.',
          'Score ek student ka hai, use `WHERE` se check karo. Time kai sessions ka hai, isliye total par `HAVING` lagao.',
        ),
        task: copy(
          'For scores of 80 or more and total minutes below 30, show name and total minutes. Sort by minutes, then student ID, both ascending.',
          'Score 80 ya zyada aur total time 30 minute se kam ho toh name aur total minutes dikhao. Kam time pehle, tie par chhoti ID pehle.',
        ),
        hint: copy(
          'Keep the left join. Add `WHERE t.score >= 80` before grouping and `HAVING COALESCE(SUM(s.minutes), 0) < 30` after grouping.',
          'Left join rakho. Group se pehle `WHERE t.score >= 80` aur group ke baad `HAVING COALESCE(SUM(s.minutes), 0) < 30` lagao.',
        ),
        why: copy(
          'Walk through both edges. Dev qualifies with exactly 80 points, then stops qualifying once his time reaches exactly 30 minutes.',
          'Dono boundaries samjhao. Dev theek 80 points par qualify karta hai. Time theek 30 minute hote hi woh list se nikal jaata hai.',
        ),
        starter:
          'SELECT t.name, COALESCE(SUM(s.minutes), 0) AS total\nFROM students AS t\nLEFT JOIN sessions AS s ON s.student_id = t.id\nGROUP BY t.id, t.name\nORDER BY total, t.id;',
        solution:
          'SELECT t.name, COALESCE(SUM(s.minutes), 0) AS total\nFROM students AS t\nLEFT JOIN sessions AS s ON s.student_id = t.id\nWHERE t.score >= 80\nGROUP BY t.id, t.name\nHAVING COALESCE(SUM(s.minutes), 0) < 30\nORDER BY total, t.id;',
        cases: [
          check([
            ['Riya', 0],
            ['Dev', 10],
          ]),
          check([['Riya', 29]], addSessions("(5, 3, 'React', 20), (6, 4, 'SQL', 29)")),
          check(
            [
              ['Riya', 0],
              ['Aman', 0],
              ['Dev', 10],
            ],
            addStudents("(5, 'Aman', 80), (6, 'Ira', 79)"),
          ),
        ],
      },
    ],
  },
  {
    id: 'sql-counting-bugs',
    title: 'Inflated report totals',
    language: 'sql',
    section: 'bug',
    company: 'Plum Ladder · Dashboard review',
    description: 'Repair a phantom attendance count and a score total inflated by repeat visits.',
    story: 'The dashboard gives Riya a visit and adds Asha’s assessment score twice.',
    level: 'Intermediate',
    lessons: [
      {
        title: 'Remove a phantom visit',
        minutes: 5,
        concept: copy(
          '`COUNT(*)` includes the placeholder row from a left join. `COUNT(s.id)` only counts rows with a session ID.',
          '`COUNT(*)` left join ki khaali row bhi ginta hai. `COUNT(s.id)` sirf un rows ko ginta hai jahan session ki ID hai.',
        ),
        task: copy(
          'Fix the starter so it shows student name and true session count, including zero. Keep student ID order, smallest first.',
          'Starter sudhaaro. Har student ka name aur sahi session count dikhao, zero bhi. Chhoti student ID pehle rakho.',
        ),
        hint: copy(
          'Riya has a student ID but no session ID. Keep the left join and change just the expression inside `COUNT`.',
          'Riya ki student ID hai lekin session ID nahi hai. Left join rakho aur sirf `COUNT` ke andar waali value badlo.',
        ),
        why: copy(
          'Dropping students with no visits would hide the bug. Verify that Riya stays in the report and that her count reads zero.',
          'Bina visit waale students hatane se bug chhup jaayega. Check karo ki Riya report mein rahe aur uska count zero dikhe.',
        ),
        starter:
          'SELECT t.name, COUNT(*)\nFROM students AS t\nLEFT JOIN sessions AS s ON s.student_id = t.id\nGROUP BY t.id, t.name\nORDER BY t.id;',
        solution:
          'SELECT t.name, COUNT(s.id)\nFROM students AS t\nLEFT JOIN sessions AS s ON s.student_id = t.id\nGROUP BY t.id, t.name\nORDER BY t.id;',
        cases: [
          check([
            ['Kabir', 1],
            ['Asha', 2],
            ['Dev', 1],
            ['Riya', 0],
          ]),
          check(
            [
              ['Kabir', 1],
              ['Asha', 2],
              ['Dev', 1],
              ['Riya', 0],
              ['Tara', 0],
            ],
            addStudents("(5, 'Tara', 72)"),
          ),
          check(
            [
              ['Kabir', 1],
              ['Asha', 3],
              ['Dev', 1],
              ['Riya', 0],
            ],
            addSessions("(5, 2, 'React', 25)"),
          ),
        ],
      },
      {
        title: 'Count each score once',
        minutes: 7,
        concept: copy(
          '`EXISTS` asks whether a matching row exists. A second matching session leaves the answer unchanged.',
          '`EXISTS` check karta hai ki matching row hai ya nahi. Doosra matching session milne par bhi jawaab wahi rehta hai.',
        ),
        task: copy(
          'Return one number, the sum of scores for students with at least one session. Count each student once, even when two scores match.',
          'Ek number dikhao. Kam se kam ek session waale students ke scores jodo. Har student ek baar gino, chahe do scores same hon.',
        ),
        hint: copy(
          'Keep `FROM students AS t`. Replace the join with `WHERE EXISTS (SELECT 1 FROM sessions AS s WHERE s.student_id = t.id)`.',
          '`FROM students AS t` rakho. Join ki jagah `WHERE EXISTS (SELECT 1 FROM sessions AS s WHERE s.student_id = t.id)` likho.',
        ),
        why: copy(
          '`SUM(DISTINCT score)` loses a student when two people score 92. Use student IDs to decide whose score belongs in the sum.',
          '`SUM(DISTINCT score)` do logon ke 92 points ko ek baar jodega. Kiska score jodna hai yeh student ID se tay karo.',
        ),
        starter: 'SELECT SUM(t.score)\nFROM students AS t\nJOIN sessions AS s ON s.student_id = t.id;',
        solution:
          'SELECT SUM(t.score)\nFROM students AS t\nWHERE EXISTS (\n  SELECT 1 FROM sessions AS s\n  WHERE s.student_id = t.id\n);',
        cases: [
          check([[250]]),
          check([[250]], addSessions("(5, 3, 'SQL', 25), (6, 2, 'React', 15)")),
          check([[342]], addStudents("(5, 'Mira', 92)") + '\n' + addSessions("(5, 5, 'SQL', 10)")),
        ],
      },
    ],
  },
]
