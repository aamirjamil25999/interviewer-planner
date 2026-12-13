// Lessons use the same solve(input) contract as the standalone Python lab.
const pair = ([en, hi]) => ({ en, hi })
const code = (lines) => ['def solve(input):', ...lines.map((line) => '    ' + line)].join('\n')
function lesson(title, minutes, concept, task, hint, why, starter, solution, cases) {
  return {
    title,
    minutes,
    concept: pair(concept),
    task: pair(task),
    hint: pair(hint),
    why: pair(why),
    starter: code(starter),
    solution: code(solution),
    cases: cases.map(([input, expected]) => ({ input, expected })),
  }
}

export const pyBooks = [
  {
    id: 'py-strings',
    title: 'Python strings',
    language: 'py',
    section: 'core',
    company: 'InkRaft · Campus print shop',
    description: 'Prepare clean workshop titles and short labels for a badge printer.',
    story: 'Organisers copy event names from spreadsheets, and the badges have little room.',
    level: 'Beginner',
    lessons: [
      lesson(
        'Fix uneven spacing',
        4,
        [
          'Calling `split()` without a separator collects words and skips runs of whitespace. Use `" ".join(words)` to put one space between them.',
          'Bina separator ke `split()` words nikaalta hai aur extra spaces hata deta hai. `" ".join(words)` har do words ke beech ek space lagata hai.',
        ],
        [
          'Return the title with a single space between words and no whitespace at either end. Keep the original case.',
          'Title mein har do words ke beech sirf ek space rakho. Shuru aur aakhir ki spaces hatao. Capital aur small letters waise hi rakho.',
        ],
        [
          'Save the words in a list. Joining an empty list gives an empty string.',
          'Words ko ek list mein rakho. Khaali list ko join karne par khaali string milti hai.',
        ],
        [
          'Trimming only the ends leaves extra spaces in the middle. Test a title with three spaces between two words.',
          'Sirf kinaaron ki spaces hataane se beech ki extra spaces reh jaati hain. Do words ke beech teen spaces daal kar test karo.',
        ],
        ['return input.strip()'],
        ['words = input.split()', 'return " ".join(words)'],
        [
          ['  Art   and  Code ', 'Art and Code'],
          ['SQL lab', 'SQL lab'],
          ['    ', ''],
        ],
      ),
      lesson(
        'Make an event code',
        5,
        [
          'For a non-empty word, `word[0]` gives its first character. Add characters to a string with `+=`.',
          'Jab word khaali na ho toh `word[0]` uska pehla character deta hai. String mein characters jodne ke liye `+=` lagao.',
        ],
        [
          'Return the uppercase initials of every word in the English event title. Include short words such as “of”.',
          'English event title ke har word ka pehla letter lekar uppercase mein jodo. “of” jaise chhote words bhi lena.',
        ],
        [
          'Loop through `input.split()`. Append the first character of each word, then convert the result to uppercase.',
          '`input.split()` ke har word par loop chalao. Har pehla character jodo aur result ko uppercase karo.',
        ],
        [
          'The code can repeat across events. “Design Sprint” and “Data Science” both produce DS, so it cannot be a unique booking ID.',
          'Do events ka code ek ho sakta hai. “Design Sprint” aur “Data Science” dono ka DS hai. Isse unique booking ID mat banao.',
        ],
        ['initials = ""', 'return initials'],
        [
          'initials = ""',
          'for word in input.split():',
          '    initials += word[0]',
          'return initials.upper()',
        ],
        [
          ['school of design', 'SOD'],
          ['  data  Science ', 'DS'],
          [' ', ''],
        ],
      ),
    ],
  },
  {
    id: 'py-lists',
    title: 'Python lists',
    language: 'py',
    section: 'core',
    company: 'TurnLeaf · Library desk',
    description: 'Use list slices to organise readers waiting for a book.',
    story:
      'A librarian needs a short call list and a way to defer one reader without losing anyone.',
    level: 'Beginner',
    lessons: [
      lesson(
        'Call the next three readers',
        3,
        [
          'A slice stops before its end index. `items[:2]` copies the first two elements if they exist.',
          'Slice apne end index se pehle rukta hai. `items[:2]` pehle do elements ki copy deta hai, agar woh list mein hain.',
        ],
        [
          'Return a list of the first three names in queue order. If fewer than three readers are waiting, return all of them.',
          'Queue ke pehle teen naam usi order mein list bana kar do. Teen se kam naam hain toh sabhi return karo.',
        ],
        [
          'Leave the start blank and set the stop index to 3.',
          'Start khaali chhodo aur stop index 3 rakho.',
        ],
        [
          'A slice works for a short queue. Accessing the third element directly can fail when only one reader is waiting.',
          'Chhoti queue par bhi slice chalega. Agar ek hi reader hai toh seedha teesra element lene par error aa sakta hai.',
        ],
        ['return input'],
        ['return input[:3]'],
        [
          [
            ['Uma', 'Ali', 'Dev', 'Kim'],
            ['Uma', 'Ali', 'Dev'],
          ],
          [['Ria'], ['Ria']],
          [[], []],
        ],
      ),
      lesson(
        'Move one reader to the back',
        4,
        [
          '`items[1:]` keeps everything after the first entry. The `+` operator joins two lists in order.',
          '`items[1:]` pehli entry ke baad ke saare naam deta hai. `+` do lists ko order mein jodta hai.',
        ],
        [
          'Move only the first name to the back. Preserve duplicates. Return an empty list if nobody is waiting.',
          'Sirf pehla naam utha kar ant mein rakho. Repeat hone wale naam rehne do. Koi na ho toh khaali list do.',
        ],
        [
          'Use `input[:1]` for the first name as a list. Add it after the rest of the queue.',
          'Pehle naam ko list ke roop mein lene ke liye `input[:1]` lagao. Use bachi hui queue ke baad jodo.',
        ],
        [
          'Two readers can share a name. Moving by position prevents you from moving both by mistake.',
          'Do readers ka naam ek ho sakta hai. Position se kaam karoge toh galti se dono ko peeche nahi bhejoge.',
        ],
        ['return input[1:]'],
        ['return input[1:] + input[:1]'],
        [
          [
            ['Asha', 'Lee', 'Asha', 'Om'],
            ['Lee', 'Asha', 'Om', 'Asha'],
          ],
          [['Ben'], ['Ben']],
          [[], []],
        ],
      ),
    ],
  },
  {
    id: 'py-loops',
    title: 'Python loops',
    language: 'py',
    section: 'core',
    company: 'DabbaNest · Campus canteen',
    description: 'Count busy days and find when the kitchen reaches its daily target.',
    story: 'The kitchen tracks meal orders in small batches so it can adjust the next shift.',
    level: 'Beginner',
    lessons: [
      lesson(
        'Count busy days',
        4,
        [
          'A counter increases by one each time a condition holds. For `[4, 9, 6]`, two values are at least 6.',
          'Condition sach hone par counter ek se badhta hai. `[4, 9, 6]` mein do values 6 ya usse zyada hain.',
        ],
        [
          'Each number is the meal count for one day. Return how many days had at least 80 meals.',
          'Har number ek din ke meals ki ginti hai. Kitne din 80 ya usse zyada meals bane, woh ginti return karo.',
        ],
        [
          'Inside the loop check `meals >= 80`. Add one to the counter, regardless of how far above 80 the value is.',
          'Loop mein `meals >= 80` check karo. Value 80 se kitni bhi zyada ho, counter mein sirf ek jodo.',
        ],
        [
          'A day with exactly 80 meals counts. Put 79 and 80 next to each other to catch the wrong comparison.',
          'Poore 80 meals wala din bhi gino. Comparison check karne ke liye 79 aur 80 ko saath rakho.',
        ],
        ['busy = 0', 'return busy'],
        [
          'busy = 0',
          'for meals in input:',
          '    if meals >= 80:',
          '        busy += 1',
          'return busy',
        ],
        [
          [[79, 80, 81, 30], 2],
          [[80, 80, 80], 3],
          [[], 0],
        ],
      ),
      lesson(
        'Find the first full batch',
        6,
        [
          '`enumerate(input, 1)` gives a batch number starting at 1 and the value in that batch. A running total includes all batches seen so far.',
          '`enumerate(input, 1)` se batch number 1 se shuru hota hai aur us batch ki value bhi milti hai. Running total ab tak ke sabhi batches ka jod hai.',
        ],
        [
          'Each nonnegative number is a new batch of orders. Return the first batch number where the total reaches or exceeds 100. Return 0 if this never happens.',
          'Har nonnegative number naye batch ke orders hain. Jis batch mein pehli baar total 100 ya usse zyada ho uska number do. Kabhi na ho toh 0 do.',
        ],
        [
          'Add the batch to the total before comparing. Return the batch number immediately when the target is reached.',
          'Pehle batch ko total mein jodo, phir compare karo. Target milte hi batch number return karo.',
        ],
        [
          'For 45, 55 and 20 orders, the second batch is the answer. Waiting until the last batch loses the first crossing.',
          '45, 55 aur 20 orders ke liye jawab doosra batch hai. Aakhri batch tak rukne se pata nahi chalega ki pehle kab 100 hua tha.',
        ],
        ['total = 0', 'return 0'],
        [
          'total = 0',
          'for number, orders in enumerate(input, 1):',
          '    total += orders',
          '    if total >= 100:',
          '        return number',
          'return 0',
        ],
        [
          [[45, 55, 20], 2],
          [[120, 0], 1],
          [[0, 45, 54], 0],
        ],
      ),
    ],
  },
  {
    id: 'py-dictionaries',
    title: 'Python dictionaries',
    language: 'py',
    section: 'core',
    company: 'ParcelPond · Campus mail room',
    description: 'Look up delivery zones and count labels as parcels arrive.',
    story: 'The dispatch desk sorts envelopes by hostel block before each delivery run.',
    level: 'Beginner',
    lessons: [
      lesson(
        'Route a block code',
        4,
        [
          'A dictionary pairs a key with a value. `zones.get(code, "Desk")` supplies a fallback when the key is missing.',
          'Dictionary mein har key ki ek value hoti hai. Agar key na mile toh `zones.get(code, "Desk")` se default "Desk" milega.',
        ],
        [
          'Map A to "North", B to "East" and C to "West". Return "Desk" for any other code. Codes are case-sensitive.',
          'A ke liye "North", B ke liye "East" aur C ke liye "West" do. Baaki codes ke liye "Desk" do. Capital aur small letters alag hain.',
        ],
        [
          'Build a dictionary with the three exact codes. Pass the input and the fallback to `get`.',
          'Teen exact codes ki dictionary banao. `get` ko input aur default value do.',
        ],
        [
          'An unknown code goes to a human for review. Direct access with brackets would raise an error for a missing code.',
          'Unknown code ko desk par koi check karega. Seedhe brackets se missing key maangoge toh error aayega.',
        ],
        ['return "Desk"'],
        ['zones = {"A": "North", "B": "East", "C": "West"}', 'return zones.get(input, "Desk")'],
        [
          ['B', 'East'],
          ['C', 'West'],
          ['a', 'Desk'],
        ],
      ),
      lesson(
        'Number repeat deliveries',
        6,
        [
          'A dictionary can store a separate running count for each code. `counts.get(code, 0) + 1` starts a new code at one.',
          'Dictionary mein har code ka alag running count rakh sakte ho. `counts.get(code, 0) + 1` se naye code ki ginti ek se shuru hoti hai.',
        ],
        [
          'For each block in arrival order, return how many times that block has appeared so far, including this arrival.',
          'Har block aate hi batao ki woh ab tak kitni baar aaya hai. Is baar ko bhi gino aur answers usi order mein list mein do.',
        ],
        [
          'Update one dictionary entry, then append that entry’s new value to a result list.',
          'Pehle us block ki dictionary entry update karo, phir nayi ginti result list mein jodo.',
        ],
        [
          'In A, B, A the last parcel is A’s second parcel but the third parcel overall. A single total cannot answer both questions.',
          'A, B, A mein aakhri parcel A ka doosra aur kul mila kar teesra hai. Ek hi counter dono sawaalon ke liye kaafi nahi hai.',
        ],
        ['counts = {}', 'return []'],
        [
          'counts = {}',
          'result = []',
          'for block in input:',
          '    counts[block] = counts.get(block, 0) + 1',
          '    result.append(counts[block])',
          'return result',
        ],
        [
          [
            ['A', 'B', 'A', 'A', 'B'],
            [1, 1, 2, 3, 2],
          ],
          [
            ['Z', 'Z'],
            [1, 2],
          ],
          [[], []],
        ],
      ),
    ],
  },
  {
    id: 'py-workshop-votes',
    title: 'Workshop vote counter',
    language: 'py',
    section: 'project',
    company: 'SkillPetal · Student events',
    description: 'Clean survey responses, track topic votes and choose the next workshop.',
    story:
      'Students vote for one topic per response, and the organising club needs a predictable rule for ties.',
    level: 'Intermediate',
    lessons: [
      lesson(
        'Clean the ballot list',
        5,
        [
          'A string containing spaces is truthy until you remove the spaces. After `strip()`, an empty string is false in an `if`.',
          'Spaces wali string `if` mein true hoti hai. `strip()` ke baad agar string khaali hai toh woh false hogi.',
        ],
        [
          'Trim both ends of each vote and convert it to lowercase. Skip blank votes and keep all others in order, including repeats.',
          'Har vote ke dono kinaaron ki spaces hata kar lowercase mein badlo. Khaali votes chhodo. Doosre votes ko repeats ke saath usi order mein rakho.',
        ],
        [
          'Clean one vote at a time. Append the cleaned word only if it still contains text.',
          'Ek baar mein ek vote saaf karo. Bacha hua text khaali na ho tabhi list mein jodo.',
        ],
        [
          'Two students can vote for the same workshop. Removing duplicate choices here would erase valid votes.',
          'Do students ek hi workshop chun sakte hain. Yahan duplicates hataane se sahi votes bhi hat jayenge.',
        ],
        ['return input'],
        [
          'clean = []',
          'for vote in input:',
          '    topic = vote.strip().lower()',
          '    if topic:',
          '        clean.append(topic)',
          'return clean',
        ],
        [
          [
            [' SQL ', 'sql', '  ', 'PyThon'],
            ['sql', 'sql', 'python'],
          ],
          [['  ', ''], []],
          [['Web Design'], ['web design']],
        ],
      ),
      lesson(
        'Count full groups',
        6,
        [
          'The `//` operator counts complete groups. With seven votes and three seats per group, `7 // 3` gives two full groups.',
          '`//` se poore groups ki ginti milti hai. Saat votes aur har group mein teen seats hon toh `7 // 3` se do poore groups milte hain.',
        ],
        [
          'Given already cleaned topic names, return the number of complete three-person groups. A group must have the same topic.',
          'Pehle se saaf topic names diye hain. Teen logon ke kitne poore groups banenge? Har group mein ek hi topic ke votes hone chahiye.',
        ],
        [
          'Count votes per topic. For each count in `counts.values()`, add `count // 3` to your total.',
          'Har topic ke votes gino. `counts.values()` mein har count ke liye total mein `count // 3` jodo.',
        ],
        [
          'Two votes for one topic and one for another cannot form a group. Divide each count before adding.',
          'Ek topic ke do aur doosre ka ek vote mila kar group nahi banega. Har topic ko alag divide karke jodo.',
        ],
        ['return len(input) // 3'],
        [
          'counts = {}',
          'for topic in input:',
          '    counts[topic] = counts.get(topic, 0) + 1',
          'groups = 0',
          'for count in counts.values():',
          '    groups += count // 3',
          'return groups',
        ],
        [
          [['sql', 'sql', 'python'], 0],
          [['a', 'b', 'a', 'b', 'a', 'b', 'a'], 2],
          [[], 0],
        ],
      ),
      lesson(
        'Pick a winning topic',
        8,
        [
          'In two passes you can count votes first and then compare the final counts in arrival order. A strict `>` keeps the earlier winner on ties.',
          'Do passes mein pehle votes gino aur phir unki final ginti ko arrival order mein compare karo. Sirf `>` lagaane se tie par pehla winner hi rahega.',
        ],
        [
          'Start with raw votes. Trim and lowercase them, skip blanks and return the most frequent cleaned topic. On a tie choose the topic that appeared first. Return "" for no valid votes.',
          'Raw votes se shuru karo. Spaces hatao, lowercase karo aur blank votes chhodo. Sabse zyada votes wala topic do. Tie par jo pehle aaya woh do. Valid vote na ho toh "" do.',
        ],
        [
          'Save the cleaned list and counts. Start the best count at zero and scan the cleaned list once more.',
          'Saaf list aur har topic ki ginti bachao. Best count zero rakho aur saaf list ko phir se dekho.',
        ],
        [
          'With A, B, B, A the final result is a. B reached two votes first, but a appeared earlier in the original list.',
          'A, B, B, A ka final result a hai. B ko pehle do votes mile, lekin original list mein a pehle aaya tha.',
        ],
        ['winner = ""', 'return winner'],
        [
          'topics = []',
          'counts = {}',
          'for vote in input:',
          '    topic = vote.strip().lower()',
          '    if topic:',
          '        topics.append(topic)',
          '        counts[topic] = counts.get(topic, 0) + 1',
          'winner = ""',
          'best = 0',
          'for topic in topics:',
          '    if counts[topic] > best:',
          '        winner = topic',
          '        best = counts[topic]',
          'return winner',
        ],
        [
          [['A', ' B', 'b', 'a '], 'a'],
          [[' ', 'Web', 'PY', 'py '], 'py'],
          [['', '  '], ''],
        ],
      ),
    ],
  },
  {
    id: 'py-debug-streaks',
    title: 'Debug a reading streak',
    language: 'py',
    section: 'bug',
    company: 'PagePebble · Reading club',
    description: 'Repair three counting bugs in a daily reading tracker.',
    story:
      'A member reports that the tracker ignores short sessions and loses a streak at the end of the week.',
    level: 'Intermediate',
    lessons: [
      lesson(
        'Include the exact target',
        3,
        [
          '`>` excludes the boundary. `>=` includes it. Test values just below, at and just above the threshold.',
          '`>` mein boundary shaamil nahi hoti. `>=` mein hoti hai. Target se thoda kam, barabar aur thoda zyada test karo.',
        ],
        [
          'A day counts when a reader finishes at least ten pages. Fix the function to return 1 for a qualifying day and 0 otherwise.',
          'Kam se kam das pages padhne par din count hota hai. Function theek karo taaki aise din ke liye 1 aur baaki ke liye 0 mile.',
        ],
        [
          'Compare the result for 10 and 11. Both should be 1.',
          '10 aur 11 ka result compare karo. Dono ka jawab 1 hona chahiye.',
        ],
        [
          'Testing only 0 and 20 misses the bug. A single boundary case exposes it.',
          'Sirf 0 aur 20 test karne se bug nahi dikhega. Boundary par ek test hi kaafi hai.',
        ],
        ['if input > 10:', '    return 1', 'return 0'],
        ['if input >= 10:', '    return 1', 'return 0'],
        [
          [9, 0],
          [10, 1],
          [11, 1],
        ],
      ),
      lesson(
        'Reset after a missed day',
        5,
        [
          'A current streak measures consecutive qualifying days ending today. Missing a day sets that counter back to zero.',
          'Current streak aaj tak ke lagataar qualifying din ginti hai. Target miss ho toh counter phir zero ho jaata hai.',
        ],
        [
          'The input lists daily page counts from oldest to newest. Fix the function so it returns the current streak of days with at least ten pages. Return 0 for an empty list.',
          'List mein page counts sabse purane din se aaj tak hain. Function theek karke aaj tak ki streak do. Har din kam se kam das pages chahiye. Khaali list par 0 do.',
        ],
        [
          'The counter already increases correctly. Add an `else` for the day that breaks the run.',
          'Counter sahi badh raha hai. Streak todne wale din ke liye `else` jodo.',
        ],
        [
          'A reader with 12, 8 and 15 pages has two qualifying days but a current streak of only one.',
          '12, 8 aur 15 pages mein do din target poora hua lekin current streak sirf ek din ki hai.',
        ],
        ['run = 0', 'for pages in input:', '    if pages >= 10:', '        run += 1', 'return run'],
        [
          'run = 0',
          'for pages in input:',
          '    if pages >= 10:',
          '        run += 1',
          '    else:',
          '        run = 0',
          'return run',
        ],
        [
          [[12, 8, 15], 1],
          [[10, 20, 9], 0],
          [[], 0],
        ],
      ),
      lesson(
        'Keep the longest streak',
        6,
        [
          'The best streak and the current streak are different counters. A new best can occur on any qualifying day, including the final day.',
          'Best streak aur current streak alag counters hain. Nayi best streak kisi bhi qualifying din par aa sakti hai, aakhri din bhi.',
        ],
        [
          'The code records a best streak only when a reader misses the target. Fix it to return the longest run of days with at least ten pages, including a run that ends today.',
          'Code best streak tabhi likhta hai jab target miss hota hai. Ise theek karo taaki kam se kam das pages wale lagataar dinon ki sabse lambi streak mile, chahe woh aaj tak chal rahi ho.',
        ],
        [
          'Update `best` whenever `run` grows. Reset only `run` on a missed day.',
          'Jab bhi `run` badhe, `best` update karo. Target miss hone par sirf `run` zero karo.',
        ],
        [
          'Try an input where every day qualifies. There is no missed day to trigger the old update.',
          'Aisi list try karo jismein roz target poora ho. Purane code mein update karne ke liye ek bhi missed day nahi milega.',
        ],
        [
          'run = best = 0',
          'for pages in input:',
          '    if pages >= 10:',
          '        run += 1',
          '    else:',
          '        best = max(best, run)',
          '        run = 0',
          'return best',
        ],
        [
          'run = best = 0',
          'for pages in input:',
          '    if pages >= 10:',
          '        run += 1',
          '        best = max(best, run)',
          '    else:',
          '        run = 0',
          'return best',
        ],
        [
          [[10, 10, 12], 3],
          [[12, 11, 8, 10], 2],
          [[0, 3, 9], 0],
        ],
      ),
    ],
  },
]
