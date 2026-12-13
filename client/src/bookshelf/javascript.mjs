const pair = (en, hi) => ({en,hi})
const cases = (...list) => list.map(([input, expected]) => ({input, expected}))
export const js = [
  {
    title:'Add two scores', minutes:3,
    concept:pair('In JavaScript, `+` adds two numbers. For example, `12 + 8` gives `20`. The first item in a list is at index `0`.','JavaScript mein `+` do numbers ko jodta hai. Jaise `12 + 8` ka result `20` hai. List ka pehla index `0` hota hai.'),
    task:pair('You get two round scores in the array `input`. Return their total from `solve`.','`input` mein do rounds ke scores hain. Dono ka total `solve` se return karo.'),
    hint:pair('Replace the zero after `return`. Add the first score, `input[0]`, to the second, `input[1]`.','`return` ke baad wala zero hatao. Pehla score `input[0]` aur doosra `input[1]` jodo.'),
    why:pair('Why return the value? The caller can reuse it, while `console.log` only displays it.','Value return kyun karte hain? Caller usko dobara use kar sakta hai. `console.log` sirf dikhata hai.'),
    starter:'function solve(input) {\n  // Add both scores\n  return 0\n}',
    solution:'function solve(input) {\n  return input[0] + input[1]\n}',
    cases:cases([[12,8],20], [[0,17],17], [[34,59],93])
  },
  {
    title:'Check the cutoff', minutes:4,
    concept:pair('An `if` block runs when its condition is true. The operator `>=` includes equality, so `50 >= 50` is true.','`if` ka block tab chalta hai jab condition true ho. `>=` mein barabar wala case bhi aata hai, isliye `50 >= 50` true hai.'),
    task:pair('The score is a number called `input`. Return `"Pass"` for a score of 60 or higher. Otherwise return `"Retry"`.','`input` ek score hai. Agar score 60 ya usse zyada hai toh `"Pass"` return karo. Baaki scores ke liye `"Retry"` do.'),
    hint:pair('Add an `if` before the last return. A return inside that block ends the function immediately.','Last return ke pehle `if` lagao. Uske andar return karte hi function ka kaam khatam ho jaata hai.'),
    why:pair('Which cases catch the wrong operator? Try values just below, at, and above the cutoff.','Galat operator kaise pakdoge? Cutoff se ek kam, bilkul barabar aur ek zyada score check karo.'),
    starter:'function solve(input) {\n  // Check the cutoff first\n  return "Retry"\n}',
    solution:'function solve(input) {\n  if (input >= 60) return "Pass"\n  return "Retry"\n}',
    cases:cases([80,'Pass'],[59,'Retry'],[60,'Pass'])
  },
  {
    title:'Count solved problems', minutes:6,
    concept:pair('A `for...of` loop reads one item at a time. Use `let count = 0` to start a counter, then `count++` to add one.','`for...of` loop list ki har value ko ek baar padhta hai. `let count = 0` se shuru karo aur `count++` se ek badhao.'),
    task:pair('Each status in `input` is `"solved"` or `"skip"`. Count only solved problems. An empty list should give zero.','`input` mein har status `"solved"` ya `"skip"` hai. Sirf solved problems gino. Khali list par zero return karo.'),
    hint:pair('Inside `for (const status of input)`, check `status === "solved"` before increasing the count.','`for (const status of input)` mein `status === "solved"` check karo. Match milne par hi count badhao.'),
    why:pair('One pass takes O(n) time. The counter needs O(1) extra space even when the list gets longer.','Ek pass mein O(n) time lagta hai. List kitni bhi lambi ho, ek counter ke liye O(1) extra space chahiye.'),
    starter:'function solve(input) {\n  let count = 0\n  // Check each status\n  return count\n}',
    solution:'function solve(input) {\n  let count = 0\n  for (const status of input) {\n    if (status === "solved") count++\n  }\n  return count\n}',
    cases:cases([['solved','skip','solved'],2],[[],0],[['skip','solved'],1])
  },
  {
    title:'Find the best score', minutes:7,
    concept:pair('Keep the best value seen so far in a variable. For example, after seeing `[4, 7, 3]`, the running best is `4 → 7 → 7`.','Ab tak ka sabse bada score ek variable mein rakho. Jaise `[4, 7, 3]` ke liye best score `4 → 7 → 7` hoga.'),
    task:pair('Return the highest score in a non-empty array `input`. Negative scores are possible. Aim for one pass.','`input` mein kam se kam ek score hai. Sabse bada score return karo. Negative scores bhi ho sakte hain. Ek pass mein try karo.'),
    hint:pair('Start with `input[0]` instead of zero. Replace `best` whenever the next score is larger.','Shuru mein `best` ko `input[0]` rakho. Agla score agar bada hai tabhi `best` badlo.'),
    why:pair('With all negative scores, starting at zero would give a number that was never in the array.','Agar sab scores negative hain aur zero se shuru karoge, toh aisa answer milega jo list mein tha hi nahi.'),
    starter:'function solve(input) {\n  let best = input[0]\n  // Compare each score with best\n  return best\n}',
    solution:'function solve(input) {\n  let best = input[0]\n  for (const score of input) {\n    if (score > best) best = score\n  }\n  return best\n}',
    cases:cases([[16,92,24],92],[[-8,-2,-9],-2],[[7],7])
  }
]
