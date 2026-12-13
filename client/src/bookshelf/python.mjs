export const py = [
  {
    title: 'Format a name badge',
    minutes: 3,
    concept: {
      en: 'Chain string methods to clean text. `"  Ria ".strip().upper()` gives `"RIA"`. The original string stays unchanged.',
      hi: 'Text saaf karne ke liye methods jodo. `"  Ria ".strip().upper()` se `"RIA"` milta hai. Original string wahi rehti hai.',
    },
    task: {
      en: 'Remove spaces at both ends of a name and return it in uppercase. Keep all spaces between words.',
      hi: 'Naam ke shuru aur aakhir ki spaces hatao aur naam capital letters mein lautao. Beech ki saari spaces rehne do.',
    },
    hint: {
      en: 'Use `strip()` first. Call `upper()` on the result and return the new string.',
      hi: 'Pehle `strip()` lagao. Jo string mile us par `upper()` lagakar result return karo.',
    },
    why: {
      en: 'An interviewer may ask what happens when the name is all spaces. The cleaned result is an empty string.',
      hi: 'Interviewer pooch sakta hai ki agar naam mein sirf spaces hon toh kya milega. Safai ke baad khaali string milegi.',
    },
    starter: `def solve(input):
    # Format the name for a badge
    return input`,
    solution: `def solve(input):
    return input.strip().upper()`,
    cases: [
      { input: '  aMiR ', expected: 'AMIR' },
      { input: 'Neha  Rao  ', expected: 'NEHA  RAO' },
      { input: '   ', expected: '' },
    ],
  },
  {
    title: 'Check the cutoff',
    minutes: 4,
    concept: {
      en: 'An `if` runs its indented code when a condition holds. With `score >= 50`, a score of exactly 50 qualifies.',
      hi: '`if` ki condition sahi ho toh uske andar ka code chalta hai. `score >= 50` mein poore 50 marks bhi qualify karte hain.',
    },
    task: {
      en: 'A mock placement round requires at least 60 marks. Return `"Eligible"` for 60 or more and `"Retry"` for lower scores.',
      hi: 'Mock placement round ke liye kam se kam 60 marks chahiye. 60 ya zyada par `"Eligible"` aur kam par `"Retry"` return karo.',
    },
    hint: {
      en: 'Check `input >= 60`. A `return` inside the `if` ends the function, so the next return covers lower scores.',
      hi: '`input >= 60` check karo. `if` ke andar `return` se function ruk jaata hai. Neeche wala return kam marks ke liye hai.',
    },
    why: {
      en: 'Explain why you tested 59 and 60. These neighbouring scores catch the common mistake of using `>` instead of `>=`.',
      hi: 'Interview mein batao ki 59 aur 60 kyun test kiye. Inse pata chalta hai ki galti se `>=` ki jagah `>` toh nahi lagaya.',
    },
    starter: `def solve(input):
    # Check the minimum score
    return "Retry"`,
    solution: `def solve(input):
    if input >= 60:
        return "Eligible"
    return "Retry"`,
    cases: [
      { input: 59, expected: 'Retry' },
      { input: 60, expected: 'Eligible' },
      { input: 87, expected: 'Eligible' },
    ],
  },
  {
    title: 'Add round scores',
    minutes: 5,
    concept: {
      en: 'A `for` loop visits each score. Starting at zero, `total += score` takes the total from 0 to 4 to 11 for `[4, 7]`.',
      hi: '`for` loop har score par chalta hai. Zero se shuru karo. `[4, 7]` ke liye `total += score` se total pehle 4 aur phir 11 hoga.',
    },
    task: {
      en: 'Use a loop to add the scores from all interview rounds. Return the total, or 0 if there are no scores.',
      hi: 'Loop se interview ke sabhi rounds ke marks jodo. Total return karo. Agar list khaali hai toh 0 lautao.',
    },
    hint: {
      en: 'Start with `total = 0`. Add each score inside `for score in input`. Place `return total` after the loop.',
      hi: '`total = 0` se shuru karo. `for score in input` ke andar har score jodo. Loop ke baad `return total` likho.',
    },
    why: {
      en: 'Trace two rounds aloud. If you indent `return` inside the loop, the function stops after just one round.',
      hi: 'Do rounds ka hisaab bolkar samjhao. Agar `return` loop ke andar likh diya toh function pehle round ke baad hi ruk jayega.',
    },
    starter: `def solve(input):
    # Add every round score
    total = 0
    return total`,
    solution: `def solve(input):
    total = 0
    for score in input:
        total += score
    return total`,
    cases: [
      { input: [18, 24, 13], expected: 55 },
      { input: [0, 12], expected: 12 },
      { input: [], expected: 0 },
    ],
  },
  {
    title: 'Remove repeat skills',
    minutes: 6,
    concept: {
      en: 'Use `not in` to check if a skill is missing. If `skills` is `["SQL"]`, then `skills.append("Excel")` adds Excel at the end.',
      hi: '`not in` se dekho ki skill list mein hai ya nahi. Agar `skills` mein `["SQL"]` hai toh `skills.append("Excel")` Excel ko ant mein jodega.',
    },
    task: {
      en: 'Return each skill once, in the order it first appeared. Match the text exactly, so `"SQL"` and `"sql"` stay separate.',
      hi: 'Har skill ko sirf ek baar rakho, jis order mein woh pehli baar aayi thi. `"SQL"` aur `"sql"` ko alag maano.',
    },
    hint: {
      en: 'Build an empty list called `unique`. For each skill, call `unique.append(skill)` only if `skill not in unique`.',
      hi: '`unique` naam ki khaali list banao. Har skill ke liye `unique.append(skill)` tabhi chalao jab `skill not in unique` ho.',
    },
    why: {
      en: 'For large lists, repeated searches can take quadratic time. A separate set of seen skills can speed up checks while the list keeps order.',
      hi: 'Badi list ko baar-baar khojne mein quadratic time lag sakta hai. Dekhi hui skills ka set check tez karta hai aur list order rakhti hai.',
    },
    starter: `def solve(input):
    # Keep each skill on its first appearance
    return input`,
    solution: `def solve(input):
    unique = []
    for skill in input:
        if skill not in unique:
            unique.append(skill)
    return unique`,
    cases: [
      { input: ['SQL', 'Excel', 'SQL', 'Python'], expected: ['SQL', 'Excel', 'Python'] },
      { input: ['sql', 'SQL', 'SQL'], expected: ['sql', 'SQL'] },
      { input: [], expected: [] },
    ],
  },
]
