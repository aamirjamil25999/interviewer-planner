const pair = (en, hi) => ({ en, hi })
const cases = (...rows) => rows.map(([input, expected]) => ({ input, expected }))
const solve = (...lines) => ['function solve(input) {', ...lines.map(line => '  ' + line), '}'].join('\n')

const ride = [
  'function fare(minutes) {',
  '  const extra = Math.max(0, minutes - 5)',
  '  return 10 + extra * 2',
  '}',
]
const day = [
  'let total = 0',
  'for (const minutes of input) total += fare(minutes)',
]

export const jsBooks = [
  {
    id: 'js-strings', title: 'Strings for parcel labels', language: 'js', section: 'core',
    company: 'DabbaGo · Parcel desk',
    description: 'Clean tracking codes and pick out the local parcel number.',
    story: 'Staff paste parcel codes from messages into a courier dashboard.',
    level: 'Beginner',
    lessons: [
      {
        title: 'Clean a tracking code', minutes: 3,
        concept: pair(
          'String methods return new text. Try `"  nd ".trim().toUpperCase()` to get `"ND"`.',
          'String methods naya text deti hain. `"  nd ".trim().toUpperCase()` se `"ND"` milega.',
        ),
        task: pair(
          'Remove whitespace at both ends of a tracking code and return it in uppercase. Keep internal spaces and dashes.',
          'Tracking code ke dono taraf ki extra spaces hatao aur use capital letters mein lautao. Beech ki spaces aur dash rehne do.',
        ),
        hint: pair(
          'Call `trim()` on `input`, then call `toUpperCase()` on the result.',
          'Pehle `input` par `trim()` lagao. Jo text mile us par `toUpperCase()` lagao.',
        ),
        why: pair(
          'Explain why a global space replacement would change the meaning of a code like `"A B"`.',
          'Interview mein batao ki saari spaces hatane se `"A B"` aur `"AB"` ek jaise kyun dikhne lagenge.',
        ),
        starter: solve('// Clean both ends and change the case', 'return input'),
        solution: solve('return input.trim().toUpperCase()'),
        cases: cases(['  blr-07  ', 'BLR-07'], ['a b-2', 'A B-2'], ['   ', '']),
      },
      {
        title: 'Read the parcel number', minutes: 5,
        concept: pair(
          '`lastIndexOf("-")` finds the final dash. It gives `-1` if missing. `slice(2)` returns the text from index 2 onward.',
          '`lastIndexOf("-")` aakhri dash ka index deta hai. Dash na mile toh `-1`. `slice(2)` index 2 se aage ka text deta hai.',
        ),
        task: pair(
          'Return the text after the last dash. Keep leading zeros. If the code has no dash, return the whole code.',
          'Aakhri dash ke baad ka text return karo. Shuru ke zero rehne do. Dash nahi hai toh poora code lautao.',
        ),
        hint: pair(
          'Start the slice one place after the dash. With no dash, `-1 + 1` starts the slice at zero.',
          'Dash ke ek position baad se slice karo. Dash na mile toh `-1 + 1` se slice zero se shuru hoga.',
        ),
        why: pair(
          'Parcel numbers are identifiers. Turning `"007"` into a number would lose two meaningful zeros.',
          'Parcel number ek pehchaan hai. `"007"` ko number banaoge toh shuru ke dono zero kho jayenge.',
        ),
        starter: solve('const dash = input.lastIndexOf("-")', '// Skip the dash', 'return input.slice(dash)'),
        solution: solve('const dash = input.lastIndexOf("-")', 'return input.slice(dash + 1)'),
        cases: cases(['IN-BLR-007', '007'], ['43', '43'], ['DL-5', '5']),
      },
    ],
  },
  {
    id: 'js-arrays', title: 'Arrays for shift planning', language: 'js', section: 'core',
    company: 'ShiftKaro · Staff planner',
    description: 'Filter open shifts and turn a weekly rota into paid hours.',
    story: 'A campus café needs a quick check of tomorrow’s shifts before assigning staff.',
    level: 'Beginner',
    lessons: [
      {
        title: 'Find open shifts', minutes: 4,
        concept: pair(
          '`filter` keeps items that pass a test. `[1, 4, 2].filter(n => n > 1)` gives `[4, 2]` in the original order.',
          '`filter` se sirf test pass karne wali values milti hain. `[1, 4, 2].filter(n => n > 1)` ka result `[4, 2]` hai.',
        ),
        task: pair(
          'Each shift has a number of free places. Return only the counts of 2 or more so two friends can work together. Keep their order.',
          'Har shift mein khaali jagahon ki ginti di hai. Do dost saath kaam kar sakein, isliye 2 ya zyada wali values usi order mein lautao.',
        ),
        hint: pair(
          'Pass `places => places >= 2` to `filter`. Return the new array.',
          '`filter` ko `places => places >= 2` do. Nayi array return karo.',
        ),
        why: pair(
          'Two shifts with equal capacity are still separate shifts. Removing duplicate counts would hide options.',
          'Do shifts mein barabar jagah ho sakti hai. Duplicate values hata doge toh ek shift ka option bhi hat jayega.',
        ),
        starter: solve('// Keep shifts with room for two', 'return input'),
        solution: solve('return input.filter(places => places >= 2)'),
        cases: cases([[3, 0, 2, 1, 3], [3, 2, 3]], [[1, 0], []], [[2, 1], [2]]),
      },
      {
        title: 'Calculate paid hours', minutes: 5,
        concept: pair(
          '`map` transforms every item. For example, `[3, 5].map(n => n - 1)` returns `[2, 4]`.',
          '`map` har value par ek rule lagata hai. Jaise `[3, 5].map(n => n - 1)` se `[2, 4]` milta hai.',
        ),
        task: pair(
          'Return paid hours for each shift. Deduct a one-hour break from shifts of 6 hours or more. Keep shorter shifts unchanged.',
          'Har shift ke paid hours lautao. 6 ghante ya zyada ki shift mein ek ghante ka break ghatao. Chhoti shift ke hours wahi rakho.',
        ),
        hint: pair(
          'In the callback, use `h >= 6 ? h - 1 : h`. The first result applies when the condition is true.',
          'Callback mein `h >= 6 ? h - 1 : h` use karo. Condition sahi ho toh pehli value milti hai.',
        ),
        why: pair(
          'Use `map` when every input needs a matching output. The result has one entry per shift, even on a day with zero hours.',
          'Har input ka ek output chahiye toh `map` kaam aata hai. Zero hours ke din bhi list mein ek entry rahegi.',
        ),
        starter: solve('// Check the shift length before deducting', 'return input.map(h => h - 1)'),
        solution: solve('return input.map(h => h >= 6 ? h - 1 : h)'),
        cases: cases([[5, 6, 8], [5, 5, 7]], [[0], [0]], [[7, 4, 6], [6, 4, 5]]),
      },
    ],
  },
  {
    id: 'js-objects', title: 'Objects for a canteen', language: 'js', section: 'core',
    company: 'TiffinTap · Campus canteen',
    description: 'Look up menu prices and tally orders with object keys.',
    story: 'The lunch counter needs a price lookup and a count of each item sold.',
    level: 'Beginner',
    lessons: [
      {
        title: 'Look up a menu price', minutes: 4,
        concept: pair(
          'An object pairs keys with values. If `key` holds `"tea"`, then `menu[key]` reads the price for tea.',
          'Object mein har key ke saath ek value hoti hai. Agar `key` mein `"tea"` hai toh `menu[key]` chai ka daam dega.',
        ),
        task: pair(
          'Use the supplied menu to return the price of the requested item. The input is always `"tea"`, `"poha"` or `"idli"`.',
          'Diye gaye menu se maange gaye item ka daam lautao. Input hamesha `"tea"`, `"poha"` ya `"idli"` hoga.',
        ),
        hint: pair(
          'Replace the fixed price with a lookup. Put the variable `input` inside square brackets after `menu`.',
          'Fixed daam ki jagah lookup karo. `menu` ke baad square brackets mein `input` variable rakho.',
        ),
        why: pair(
          'Explain the difference between `menu.input`, which looks for a key named input, and `menu[input]`, which uses the variable.',
          '`menu.input` hamesha input naam ki key dhoondhta hai. `menu[input]` variable ki value se key chunta hai. Ye farq samjhao.',
        ),
        starter: solve('const menu = { tea: 12, poha: 35, idli: 28 }', '// Use the requested item', 'return 0'),
        solution: solve('const menu = { tea: 12, poha: 35, idli: 28 }', 'return menu[input]'),
        cases: cases(['poha', 35], ['idli', 28], ['tea', 12]),
      },
      {
        title: 'Tally lunch orders', minutes: 6,
        concept: pair(
          'Store one counter per item. `counts[item]++` adds one to the counter selected by the current item.',
          'Har item ka alag counter rakho. `counts[item]++` se abhi wale item ka counter ek badhta hai.',
        ),
        task: pair(
          'Orders contain only tea, poha and idli. Return three counts in that exact order, including a zero for any unsold item.',
          'Orders mein sirf tea, poha aur idli hain. Isi order mein teeno ki ginti lautao. Jo item nahi bika uske liye zero rakho.',
        ),
        hint: pair(
          'Loop with `for (const item of input)` and update the matching counter before returning the three values.',
          '`for (const item of input)` se list padho. Har baar usi item ka counter badhao. Aakhir mein teeno values lautao.',
        ),
        why: pair(
          'The fixed menu needs only three counters. Extra storage stays constant even as the number of orders grows.',
          'Menu fixed hai toh teen counters hi chahiye. Orders badhne par bhi extra memory ki zaroorat utni hi rahegi.',
        ),
        starter: solve('const counts = { tea: 0, poha: 0, idli: 0 }', '// Count each item', 'return [counts.tea, counts.poha, counts.idli]'),
        solution: solve('const counts = { tea: 0, poha: 0, idli: 0 }', 'for (const item of input) counts[item]++', 'return [counts.tea, counts.poha, counts.idli]'),
        cases: cases([['idli', 'tea', 'idli'], [1, 0, 2]], [['poha', 'poha'], [0, 2, 0]], [['idli', 'poha', 'tea'], [1, 1, 1]]),
      },
    ],
  },
  {
    id: 'js-functions', title: 'Functions for dispatch', language: 'js', section: 'core',
    company: 'PackPanda · Book warehouse',
    description: 'Write a packing helper and reuse it across separate orders.',
    story: 'The dispatch team ships books in boxes that each hold up to four books.',
    level: 'Beginner',
    lessons: [
      {
        title: 'Write a box calculator', minutes: 5,
        concept: pair(
          'A parameter names a value passed to a function. In `function double(n) { return n * 2 }`, calling `double(3)` gives `6`.',
          'Parameter function ko mili value ka naam hai. `function double(n) { return n * 2 }` mein `double(3)` se `6` milega.',
        ),
        task: pair(
          'Complete the helper to return the fewest boxes needed for a whole number of books. Each box holds four. Zero books need zero boxes.',
          'Helper mein kitaabon ke liye kam se kam kitne dabbe chahiye woh nikalo. Ek dabbe mein chaar kitaabein aati hain. Zero par zero do.',
        ),
        hint: pair(
          'Divide the parameter `books` by 4. Use `Math.ceil` to round a fraction up to the next whole box.',
          'Parameter `books` ko 4 se divide karo. Agar kuch kitaabein bachi hain toh `Math.ceil` agle poore dabbe tak round karega.',
        ),
        why: pair(
          'Test an exact multiple of four and one book above it. A rule that always adds one spare box would overcharge full boxes.',
          'Chaar ka multiple aur usse ek zyada test karo. Har baar ek extra dabba jodne se poore dabbon par bhi zyada charge lagega.',
        ),
        starter: solve('function boxes(books) {', '  // Allow a partly filled last box', '  return books / 4', '}', 'return boxes(input)'),
        solution: solve('function boxes(books) {', '  return Math.ceil(books / 4)', '}', 'return boxes(input)'),
        cases: cases([9, 3], [8, 2], [0, 0]),
      },
      {
        title: 'Pass a helper to map', minutes: 5,
        concept: pair(
          'Pass a function by name to use it as a callback. `orders.map(boxes)` calls `boxes` once for each order.',
          'Callback ke liye function ka naam do. `orders.map(boxes)` har order ke liye `boxes` ko ek baar chalata hai.',
        ),
        task: pair(
          'Use the given helper to return the box count for each order. Each customer gets separate boxes. Keep the original order.',
          'Diye gaye helper se har order ke dabbe gino. Har customer ke dabbe alag hain. Jawab bhi usi order mein do.',
        ),
        hint: pair(
          'Pass `boxes` to `input.map` without parentheses so the array can call it with each book count.',
          '`input.map` ko bina brackets ke `boxes` do, taaki har order ki kitaabon ki ginti par helper chale.',
        ),
        why: pair(
          'Two orders of one book need two boxes. Combining the quantities before packing would give the wrong delivery plan.',
          'Ek-ek kitaab ke do orders ke liye do dabbe chahiye. Pehle kitaabein jod doge toh delivery ka hisaab galat hoga.',
        ),
        starter: solve('function boxes(books) {', '  return Math.ceil(books / 4)', '}', '// Apply the helper to each order', 'return input'),
        solution: solve('function boxes(books) {', '  return Math.ceil(books / 4)', '}', 'return input.map(boxes)'),
        cases: cases([[1, 1, 6], [1, 1, 2]], [[4, 9, 0], [1, 3, 0]], [[], []]),
      },
    ],
  },
  {
    id: 'js-bike-pass', title: 'Build a cycle fare meter', language: 'js', section: 'project',
    company: 'PedalPeep · Campus cycles',
    description: 'Build a fare rule, total a day of rides and apply a daily cap.',
    story: 'A campus cycle desk wants a fair bill for students who take several short rides.',
    level: 'Intermediate',
    lessons: [
      {
        title: 'Price one ride', minutes: 5,
        concept: pair(
          '`Math.max(0, n)` keeps a number at or above zero. Use it to count only the minutes beyond an allowance.',
          '`Math.max(0, n)` se result zero se kam nahi hota. Isse sirf limit ke baad wale extra minute gino.',
        ),
        task: pair(
          'A ride lasts a positive whole number of minutes. Charge ₹10 for the first 5 minutes and ₹2 per extra minute. Return the fare.',
          'Ride ki duration poore minute mein hai aur kam se kam 1 minute hai. Pehle 5 minute tak ₹10 aur har extra minute ke ₹2 jodo.',
        ),
        hint: pair(
          'Subtract 5 from the minutes and clamp at zero. Multiply the extra minutes by 2 before adding the base fare.',
          'Minute mein se 5 ghatao. Agar jawab negative aaye toh zero lo. Extra minute ko 2 se guna karke ₹10 jodo.',
        ),
        why: pair(
          'A one-minute ride still costs ₹10. Test it alongside the five-minute boundary so you catch accidental discounts.',
          'Ek minute ki ride bhi ₹10 ki hai. Paanch minute ke saath ise bhi test karo taaki galti se laga discount pakad sako.',
        ),
        starter: solve('// Bill only minutes beyond the first five', 'return 10 + input * 2'),
        solution: solve(...ride, 'return fare(input)'),
        cases: cases([8, 16], [5, 10], [1, 10]),
      },
      {
        title: 'Total a day of rides', minutes: 6,
        concept: pair(
          'An accumulator keeps a running total. `total += fare(minutes)` adds the price of one ride on each loop.',
          'Accumulator mein ab tak ka total rehta hai. `total += fare(minutes)` har baar ek ride ka kiraya jodta hai.',
        ),
        task: pair(
          'The array gives minutes for each ride today. Use the provided fare helper to return the total before discounts. No rides cost ₹0.',
          'Array mein aaj ki har ride ke minute hain. Diye gaye fare helper se discount se pehle ka total nikalo. Koi ride nahi toh ₹0.',
        ),
        hint: pair(
          'Set `total` to zero. Loop through the array, call `fare` for each duration, and return the total after the loop.',
          '`total` ko zero rakho. Loop mein har duration ke liye `fare` chalao aur kiraya jodo. Loop ke baad total lautao.',
        ),
        why: pair(
          'The five-minute allowance resets on every ride. Adding the minutes before pricing would charge a different fare.',
          'Har ride ke saath paanch minute ki limit dobara milti hai. Kiraya nikalne se pehle minute jod doge toh bill badal jayega.',
        ),
        starter: solve(...ride, 'let total = 0', '// Add a fare for each ride', 'return total'),
        solution: solve(...ride, ...day, 'return total'),
        cases: cases([[2, 8, 5], 36], [[4, 4], 20], [[], 0]),
      },
      {
        title: 'Apply the daily cap', minutes: 4,
        concept: pair(
          '`Math.min` selects the smaller number. For example, `Math.min(74, 60)` limits a charge of ₹74 to ₹60.',
          '`Math.min` chhota number chunta hai. Jaise `Math.min(74, 60)` se ₹74 ka charge ₹60 tak ruk jayega.',
        ),
        task: pair(
          'Finish the daily bill. Keep the existing per-ride rule, then charge at most ₹50 for all the rides combined. Return the final amount.',
          'Din ka bill poora karo. Har ride ka purana rule rakho. Saari rides milaakar ek din mein ₹50 se zyada na lo. Final rakam lautao.',
        ),
        hint: pair(
          'The starter already calculates `total`. Compare the final total with 50 once, after the loop.',
          'Starter mein `total` pehle se nikal raha hai. Loop ke baad ek hi baar final total aur 50 mein se chhoti rakam chuno.',
        ),
        why: pair(
          'Try two rides costing ₹30 each. A per-ride limit would still charge ₹60, while a daily cap correctly charges ₹50.',
          '₹30 ki do rides socho. Har ride par alag limit lagane se ₹60 lagenge. Din ke total par limit lagane se ₹50 lagenge.',
        ),
        starter: solve(...ride, ...day, '// Apply the daily limit', 'return total'),
        solution: solve(...ride, ...day, 'return Math.min(total, 50)'),
        cases: cases([[15, 15], 50], [[1, 8], 26], [[25], 50]),
      },
    ],
  },
  {
    id: 'js-ticket-bugs', title: 'Debug a ticket counter', language: 'js', section: 'bug',
    company: 'SeatJuno · College festivals',
    description: 'Repair a ticket total and fix the order of numbered seats.',
    story: 'Volunteers found implausible totals and mixed-up seat numbers on the booking screen.',
    level: 'Intermediate',
    lessons: [
      {
        title: 'Fix the joined counts', minutes: 4,
        concept: pair(
          'Form values often arrive as text. `"2" + "4"` gives `"24"`. Convert each part with `Number` to add the quantities.',
          'Form ki values aksar text hoti hain. `"2" + "4"` se `"24"` milta hai. Ginti jodne ke liye dono ko `Number` se badlo.',
        ),
        task: pair(
          'The two strings are valid whole numbers for online and counter sales. Fix the code so it returns the total as a number.',
          'Dono strings mein online aur counter par bike tickets ki poori ginti hai. Code theek karo taaki total number mein mile.',
        ),
        hint: pair(
          'Convert both entries before applying `+`. Wrapping the already joined string in `Number` would keep the wrong digits.',
          '`+` lagane se pehle dono entries ko number banao. Pehle text jodkar `Number` lagane se galat digits hi milenge.',
        ),
        why: pair(
          'Always inspect the type as well as the displayed value. A text result can break the next calculation.',
          'Screen par dikhne wali value ke saath uska type bhi check karo. Text mein mila jawab agla hisaab bigaad sakta hai.',
        ),
        starter: solve('// Why does 3 plus 8 become 38?', 'return input[0] + input[1]'),
        solution: solve('return Number(input[0]) + Number(input[1])'),
        cases: cases([['3', '8'], 11], [['10', '05'], 15], [['0', '0'], 0]),
      },
      {
        title: 'Sort numbered seats', minutes: 6,
        concept: pair(
          'Default `sort()` compares text, so 11 can come before 2. A comparator returning a negative number puts its first item earlier.',
          'Default `sort()` text milata hai, isliye 11 pehle aa sakta hai. Comparator ka result negative ho toh pehli value aage aati hai.',
        ),
        task: pair(
          'Return a new array of seat numbers in ascending numeric order. Keep the original booking order untouched.',
          'Seat numbers ko chhote se bade tak nayi array mein lautao. Original booking ka order mat badlo.',
        ),
        hint: pair(
          'Keep `slice()` to copy the array. Pass `(a, b) => a - b` into `sort` to compare numeric values.',
          'Copy banane ke liye `slice()` rehne do. Numbers compare karne ke liye `sort` ko `(a, b) => a - b` do.',
        ),
        why: pair(
          'A list of single-digit seats can hide this bug. Include 2 and 10 in the same test and explain the default order.',
          'Sirf ek digit ki seats se bug chhup sakta hai. Ek hi test mein 2 aur 10 rakho aur default order samjhao.',
        ),
        starter: solve('// The copy is fine. Check the comparison.', 'return input.slice().sort()'),
        solution: solve('return input.slice().sort((a, b) => a - b)'),
        cases: cases([[10, 2, 1], [1, 2, 10]], [[30, 4, 21], [4, 21, 30]], [[9, 17, 8], [8, 9, 17]]),
      },
    ],
  },
]
