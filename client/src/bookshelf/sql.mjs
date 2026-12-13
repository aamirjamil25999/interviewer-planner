export const schema = {
  students: ['id', 'name', 'score'],
  sessions: ['id', 'student_id', 'topic', 'minutes'],
}

export const seed = `
CREATE TABLE students (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  score INTEGER NOT NULL
);
CREATE TABLE sessions (
  id INTEGER PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES students(id),
  topic TEXT NOT NULL,
  minutes INTEGER NOT NULL
);
INSERT INTO students VALUES
  (1, 'Kabir', 78),
  (2, 'Asha', 92),
  (3, 'Dev', 80),
  (4, 'Riya', 85);
INSERT INTO sessions VALUES
  (1, 2, 'SQL', 20),
  (2, 1, 'React', 15),
  (3, 2, 'React', 25),
  (4, 3, 'SQL', 10);
`

export const sql = [
  {
    title: 'Sort the class list',
    minutes: 3,
    concept: {
      en: '`SELECT name FROM students` picks a column. Add `ORDER BY` at the end to sort the rows.',
      hi: '`SELECT name FROM students` se naam milte hain. Rows ko sort karne ke liye end mein `ORDER BY` lagao.',
    },
    task: {
      en: 'Show each student’s name and score, in that column order. Sort by name from A to Z.',
      hi: 'Har student ka pehle name aur phir score dikhao. Naam A se Z ke order mein rakho.',
    },
    hint: {
      en: 'The starter picks both columns. Add `ORDER BY name` before the final semicolon. Ascending is the default.',
      hi: 'Starter mein dono columns hain. Aakhri semicolon se pehle `ORDER BY name` lagao. Default order ascending hota hai.',
    },
    why: {
      en: 'An interviewer may ask why Kabir appears first in one run. Without `ORDER BY`, SQL makes no promise about row order.',
      hi: 'Kabir pehle kyun dikha? Interview mein samjhao ki `ORDER BY` ke bina SQL rows ka order guarantee nahi karta.',
    },
    starter: 'SELECT name, score\nFROM students;',
    solution: 'SELECT name, score\nFROM students\nORDER BY name;',
    cases: [
      {
        input: '',
        expected: [['Asha', 92], ['Dev', 80], ['Kabir', 78], ['Riya', 85]],
      },
      {
        input: "INSERT INTO students VALUES (5, 'Dia', 72);",
        expected: [['Asha', 92], ['Dev', 80], ['Dia', 72], ['Kabir', 78], ['Riya', 85]],
      },
      {
        input: "INSERT INTO students VALUES (5, 'Aman', 95);",
        expected: [['Aman', 95], ['Asha', 92], ['Dev', 80], ['Kabir', 78], ['Riya', 85]],
      },
    ],
  },
  {
    title: 'Build a shortlist',
    minutes: 4,
    concept: {
      en: '`WHERE score > 70` keeps rows above 70. To include the cutoff itself, use `>=`. Put the filter before `ORDER BY`.',
      hi: '`WHERE score > 70` sirf 70 se zyada wale scores rakhta hai. Cutoff bhi chahiye toh `>=` lagao. Filter `ORDER BY` se pehle aata hai.',
    },
    task: {
      en: 'Show name and score for students scoring at least 80. Highest score first. For a tie, sort names A to Z.',
      hi: '80 ya usse zyada score waalon ka name aur score dikhao. Sabse bada score pehle rakho. Tie ho toh naam A se Z tak rakho.',
    },
    hint: {
      en: 'Keep Dev, who scored exactly 80. In `ORDER BY score DESC, name`, the second column breaks ties.',
      hi: 'Dev ke exactly 80 hain, use bhi rakho. `ORDER BY score DESC, name` mein same score waalon ka order name se tay hota hai.',
    },
    why: {
      en: 'Interviewers often vary the cutoff. Explain what happens at 79, 80 and 81, then check the order of two students with 80.',
      hi: 'Interview mein cutoff badal sakta hai. Batao ki 79, 80 aur 81 par kya hoga. Phir 80 waale do students ka order check karo.',
    },
    starter: 'SELECT name, score\nFROM students\nORDER BY score DESC, name;',
    solution: 'SELECT name, score\nFROM students\nWHERE score >= 80\nORDER BY score DESC, name;',
    cases: [
      {
        input: '',
        expected: [['Asha', 92], ['Riya', 85], ['Dev', 80]],
      },
      {
        input: "INSERT INTO students VALUES (5, 'Aman', 80);",
        expected: [['Asha', 92], ['Riya', 85], ['Aman', 80], ['Dev', 80]],
      },
      {
        input: "INSERT INTO students VALUES (5, 'Sana', 79), (6, 'Zoya', 97);",
        expected: [['Zoya', 97], ['Asha', 92], ['Riya', 85], ['Dev', 80]],
      },
    ],
  },
  {
    title: 'Total time by topic',
    minutes: 5,
    concept: {
      en: '`SUM(minutes)` adds time across rows. With `GROUP BY`, the database calculates a separate sum for each group.',
      hi: '`SUM(minutes)` rows ka time jodta hai. `GROUP BY` lagane par database har group ka total alag nikalta hai.',
    },
    task: {
      en: 'Use sessions to show one row per topic. Return the topic and total minutes across all students. Sort by topic A to Z.',
      hi: 'Sessions mein har topic ki ek row banao. Pehle topic, phir sabhi students ke us topic par total minutes dikhao. Topic A se Z rakho.',
    },
    hint: {
      en: 'Replace minutes with `SUM(minutes)`. Put `GROUP BY topic` before the sort. SQL has two sessions worth 20 + 10 minutes.',
      hi: 'Minutes ki jagah `SUM(minutes)` likho. Sort se pehle `GROUP BY topic` lagao. SQL ke do sessions ka time 20 + 10 minutes hai.',
    },
    why: {
      en: 'Explain the unit of the result. Each row describes one topic. Two 20-minute sessions both count, even when the durations match.',
      hi: 'Interview mein batao ki ek row ek topic ka total hai. Agar do sessions 20 minute ke hain toh dono jodoge, yaani 40 minute.',
    },
    starter: 'SELECT topic, minutes\nFROM sessions\nORDER BY topic;',
    solution: 'SELECT topic, SUM(minutes)\nFROM sessions\nGROUP BY topic\nORDER BY topic;',
    cases: [
      {
        input: '',
        expected: [['React', 40], ['SQL', 30]],
      },
      {
        input: "INSERT INTO sessions VALUES (5, 4, 'SQL', 20);",
        expected: [['React', 40], ['SQL', 50]],
      },
      {
        input: "INSERT INTO sessions VALUES (5, 1, 'Python', 30), (6, 3, 'React', 5);",
        expected: [['Python', 30], ['React', 45], ['SQL', 30]],
      },
    ],
  },
  {
    title: 'Match sessions to names',
    minutes: 6,
    concept: {
      en: '`JOIN` pairs rows from two tables. The `ON` condition says which keys match. In `sessions AS s`, s is a short name for sessions.',
      hi: '`JOIN` do tables ki rows milata hai. `ON` batata hai kaunsi keys match hongi. `sessions AS s` mein s table ka short name hai.',
    },
    task: {
      en: 'Show one row per session with student name, topic and minutes. Sort by session ID, smallest first. Skip students with no sessions.',
      hi: 'Har session ka student name, topic aur minutes dikhao. Sabse chhoti session ID pehle rakho. Bina session waale students ko chhodo.',
    },
    hint: {
      en: 'Add `JOIN students AS t ON t.id = s.student_id` after `FROM sessions AS s`. Pick `t.name` as the first column.',
      hi: '`FROM sessions AS s` ke baad `JOIN students AS t ON t.id = s.student_id` lagao. Pehla column `t.name` rakho.',
    },
    why: {
      en: 'Explain why Asha appears twice. Her student ID matches two sessions. Joining the two ID columns directly would assign the wrong names.',
      hi: 'Asha do baar kyun aayi? Uski student ID do sessions mein hai. Session ki apni ID ko student ID se milaoge toh galat naam aayenge.',
    },
    starter: 'SELECT s.student_id, s.topic, s.minutes\nFROM sessions AS s\nORDER BY s.id;',
    solution: 'SELECT t.name, s.topic, s.minutes\nFROM sessions AS s\nJOIN students AS t ON t.id = s.student_id\nORDER BY s.id;',
    cases: [
      {
        input: '',
        expected: [['Asha', 'SQL', 20], ['Kabir', 'React', 15], ['Asha', 'React', 25], ['Dev', 'SQL', 10]],
      },
      {
        input: "INSERT INTO sessions VALUES (5, 4, 'Python', 30);",
        expected: [['Asha', 'SQL', 20], ['Kabir', 'React', 15], ['Asha', 'React', 25], ['Dev', 'SQL', 10], ['Riya', 'Python', 30]],
      },
      {
        input: "INSERT INTO sessions VALUES (5, 2, 'SQL', 20);",
        expected: [['Asha', 'SQL', 20], ['Kabir', 'React', 15], ['Asha', 'React', 25], ['Dev', 'SQL', 10], ['Asha', 'SQL', 20]],
      },
    ],
  },
]
