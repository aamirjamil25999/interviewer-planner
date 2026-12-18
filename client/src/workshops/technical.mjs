export const workshops = {
  '/learn/html-css/landmarks': {
    title: 'Give a timetable two useful menus',
    scenario: 'A visitor to a college site wants to jump straight to the evening timetable. The page has campus links at the top and links to individual sessions further down. How can someone using a screen reader tell the menus apart?',
    code: `<nav aria-label="Campus">
  <a href="/map">Map</a>
  <a href="/library">Library</a>
</nav>
<main>
  <h1>Open day timetable</h1>
  <nav aria-labelledby="sessions">
    <h2 id="sessions">Sessions</h2>
    <a href="#morning">Morning</a>
    <a href="#evening">Evening</a>
  </nav>
  <h2 id="morning">Morning tour</h2>
  <h2 id="evening">Evening talk</h2>
</main>`,
    walkthrough: 'Look through the page by landmark. You should find navigation named Campus, the main region and navigation named Sessions. The first menu gets its name directly from a string. The second borrows the visible heading through its ID. Activating Evening targets the heading whose ID is evening. These two ID references serve different jobs.',
    pitfall: 'Putting a hash before sessions in aria-labelledby breaks the reference. The attribute takes an ID, while the link uses a URL fragment beginning with a hash.',
    task: 'Rename the second menu to Talks and tours. Keep existing bookmarks to the evening talk working.',
    solution: 'Edit just the text inside the Sessions heading. Its ID still connects it to the menu, so the accessible name follows the edit. Leaving the evening ID intact preserves the bookmark.',
  },
  '/learn/react/components': {
    title: 'Let two train buttons share one choice',
    scenario: 'A booking screen offers two departures. Selecting one should release the other. Decide where the selected time belongs before you design the button that passengers will press.',
    code: `import { useState } from 'react'

function Departure({ time, selected, choose }) {
  return (
    <button aria-pressed={selected}
      onClick={() => choose(time)}>
      {time} {selected ? 'Selected' : ''}
    </button>
  )
}

export default function Departures() {
  const [time, setTime] = useState('08:00')
  return <>
    <Departure time="08:00" selected={time === '08:00'} choose={setTime} />
    <Departure time="09:30" selected={time === '09:30'} choose={setTime} />
  </>
}`,
    walkthrough: 'The parent starts with 08:00. It gives the first button true and the second false for selected. Clicking the second button calls choose with 09:30. That function is the setter from the parent. On the next render both comparisons use the new time, so the selected label moves to the second button. Pressing it again leaves the choice unchanged.',
    pitfall: 'If each button keeps its own selected flag, choosing 09:30 can leave 08:00 selected too. One stored time rules out that combination for these distinct departures.',
    task: 'Allow a passenger to clear the choice with a separate button. What should each departure receive after that click?',
    solution: 'Add a Clear button in Departures whose click handler calls setTime(null). Neither scheduled time equals null. Both children receive false and remove the label. The existing choose callback still works when the passenger starts again.',
  },
  '/learn/react/lists': {
    title: 'Keep a packing checklist intact when sorting',
    scenario: 'A trekkers’ checklist shows Tent before Lamp. Someone checks Tent and then switches to alphabetical order. Try to predict which checkbox stays checked when the browser moves the rows.',
    code: `import { useState } from 'react'

const gear = [
  { id: 18, name: 'Tent' },
  { id: 25, name: 'Lamp' }
]

export default function Packing() {
  const [sorted, setSorted] = useState(false)
  const rows = sorted
    ? [...gear].sort((a, b) => a.name.localeCompare(b.name))
    : gear
  return <>
    <button onClick={() => setSorted(!sorted)}>Toggle order</button>
    <ul>{rows.map(item =>
      <li key={item.id}>
        <label><input type="checkbox" />{item.name}</label>
      </li>
    )}</ul>
  </>
}`,
    walkthrough: 'Before sorting, the checked input sits in row 18. Sorting a copy puts 25 first and 18 second. React matches each list item with its earlier key and can reuse the corresponding input. The browser keeps Tent checked in second place. Toggle again and the original gear array still starts with Tent.',
    pitfall: 'Use the array position as the key and the first list item keeps its identity even when its text changes to Lamp. The checkmark can appear beside the wrong item.',
    task: 'Add a second tent for another group. Give both tents the same display name. How can you verify that each has an independent checkbox?',
    solution: 'Give the new tent a fresh ID such as 31. Check only the first tent and switch order twice. Only that tent should stay checked. Using the name as a key would give both sibling rows the same identity.',
  },
  '/learn/react/forms': {
    title: 'Preserve the blank state in a quantity field',
    scenario: 'A print shop quotes two credits per sheet. During an edit, a customer can erase the entire quantity before typing again. The preview should distinguish a blank field from an explicit request for zero sheets.',
    code: `import { useState } from 'react'

export default function Quote() {
  const [raw, setRaw] = useState('')
  const valid = /^[0-9]{1,3}$/.test(raw)
  return <>
    <label>Sheets
      <input inputMode="numeric" value={raw}
        onChange={e => setRaw(e.target.value)} />
    </label>
    <output>{valid ? Number(raw) * 2 + ' credits'
                   : 'Enter 1 to 3 digits'}</output>
  </>
}`,
    walkthrough: 'Type 07. The control shows both digits because state holds the exact text. The pattern accepts two digits and Number converts them to 7 for a quote of 14 credits. Remove the 7 and the remaining 0 gives zero credits. Delete the last character and the pattern fails, so the output asks for digits.',
    pitfall: 'Converting every change immediately turns an empty string into zero. That also removes leading zeroes before the customer has finished editing. A numeric keyboard hint alone cannot block pasted letters.',
    task: 'The shop now accepts quantities from 1 through 250. Keep leading zeroes possible within the three character limit.',
    solution: 'Keep the text check and require Number(raw) >= 1 and Number(raw) <= 250 as well. The text 001 qualifies, 000 fails the lower bound and 251 fails the upper bound. Keep sending the original string to the input.',
  },
  '/learn/react/memoization': {
    title: 'Reuse a sorted list of race times',
    scenario: 'Profiling a race dashboard shows that sorting thousands of finish times slows down a display toggle. The toggle only changes the unit label. Use four runners to examine which work can be reused.',
    code: `import { useMemo } from 'react'

export default function Podium({ seconds, compact }) {
  const fastest = useMemo(() => {
    const sorted = [...seconds].sort((a, b) => a - b)
    return sorted.slice(0, 3)
  }, [seconds])
  const unit = compact ? 's' : ' seconds'
  return <p>{fastest.map(t => t + unit).join(', ')}</p>
}`,
    walkthrough: 'Pass [72, 65, 80, 69] and set compact to true. Sorting the copy yields 65, 69, 72, 80. The slice keeps the first three. When compact becomes false and the parent passes the same array reference, React can reuse that slice. The formatting still runs, producing 65 seconds, 69 seconds, 72 seconds.',
    pitfall: 'Pushing a new time into the same array can leave the memoized result stale. Supply a new array for a changed race. The calculation should also remain correct whenever React recomputes it.',
    task: 'Let the parent choose how many places to display. What changes if the number drops from three to two for the same race?',
    solution: 'Accept a places prop, use slice(0, places) and list both seconds and places as dependencies. The new limit requests a fresh slice containing 65 and 69. Formatting still depends on compact outside the calculation.',
  },
  '/learn/java/numbers': {
    title: 'Estimate storage before a camera shoot',
    scenario: 'A studio plans to save 50,000 preview frames. Each frame takes 45,000 bytes. The editor needs the total in bytes and in decimal gigabytes, where a gigabyte holds one billion bytes.',
    code: `int frames = 50_000;
int bytesPerFrame = 45_000;
long bytes = (long) frames * bytesPerFrame;
double gigabytes = bytes / 1_000_000_000.0;

System.out.println(bytes);
System.out.println(gigabytes);`,
    walkthrough: 'Work through the multiplication first. Converting frames to long makes Java perform the product using long arithmetic. The result is 2,250,000,000 bytes, which exceeds the largest signed int. The decimal point in the divisor makes the second calculation use floating point. The two lines print 2250000000 and 2.25.',
    pitfall: 'Moving the cast around the entire product allows the two int values to multiply first. That operation overflows to a negative value. Widening the result preserves the damage.',
    task: 'Reserve space for 5,000 extra frames at the same size. Predict both outputs. What would happen if you removed the decimal point and trailing zero from the divisor?',
    solution: 'Set frames to 55,000. The product grows by 225,000,000 bytes, giving 2475000000 and 2.475. With an integer divisor the long quotient would be 2. Assigning that quotient to double would print 2.0.',
  },
  '/learn/java/strings': {
    title: 'Read a locker code from a scanner',
    scenario: 'A scanner sends a building code and locker number separated by a dash. The building code ignores case. The locker label must keep every digit because 007 and 7 identify different doors.',
    code: `String scan = "  west-007  ";
String token = scan.trim();
int dash = token.indexOf('-');

if (dash > 0 && dash < token.length() - 1) {
    String wing = token.substring(0, dash);
    String locker = token.substring(dash + 1);
    if ("WEST".equalsIgnoreCase(wing)) {
        System.out.println(locker);
    }
}`,
    walkthrough: 'After trimming the outside spaces, the token has eight characters. The dash sits at index 4. The first substring stops just before that position and produces west. The second starts at index 5 and runs to the end. The comparison accepts west, so the program prints 007. The original scan still contains its spaces.',
    pitfall: 'A separator in the right position says little about the suffix. A scan of WEST-7-X also passes the current guard and prints 7-X. Converting the suffix to a number would lose meaningful leading zeroes.',
    task: 'Accept only three ASCII digits after the dash. Predict the results for WEST-7, WEST-042 and WEST-042-1.',
    solution: 'Add locker.matches("[0-9]{3}") to the wing condition using &&. Java checks the entire suffix with matches. Only the middle scan prints anything, and its output keeps the leading zero in 042.',
  },
  '/learn/java/lists': {
    title: 'Replace two stops on a shuttle route',
    scenario: 'A shuttle skips two adjacent stops during road repairs. Drivers need a temporary route with one replacement stop. Keep the published timetable available so the dispatcher can compare the two routes.',
    code: `import java.util.ArrayList;
import java.util.List;

class Shuttle {
    public static void main(String[] args) {
        List<String> usual = List.of("Gate", "Mill", "Park", "Lake");
        List<String> today = new ArrayList<>(usual);
        today.subList(1, 3).clear();
        today.add(1, "Bridge");
        System.out.println(today);
        System.out.println(usual);
    }
}`,
    walkthrough: 'The new ArrayList starts with four stops in timetable order. The sublist includes index 1 and ends before index 3. Clearing that view removes Mill and Park from today, moving Lake to index 1. Inserting Bridge there shifts Lake right. The first line shows [Gate, Bridge, Lake]. The published list still prints [Gate, Mill, Park, Lake].',
    pitfall: 'Removing index 1 and then index 2 would remove Mill followed by Lake. Every successful removal shifts the later stops, so the original positions expire as you edit.',
    task: 'Keep Mill open and replace only Park with Bridge. Can you make the edit without changing the size of the temporary list at any point?',
    solution: 'Replace the clear and add calls with today.set(2, "Bridge"). Index 2 originally holds Park. The resulting four stops are Gate, Mill, Bridge and Lake. The separate list still protects the published timetable.',
  },
  '/learn/java/streams': {
    title: 'Choose the first two distinct volunteers',
    scenario: 'A workshop offers two places to volunteers in signup order. Some people enter their names twice with extra spaces. For this small exercise, treat identical trimmed names as the same person and ignore blank entries.',
    code: `import java.util.List;

class Volunteers {
    public static void main(String[] args) {
        var entries = List.of(" ", " Isha", "Isha ", "Dev", "Noor");
        var chosen = entries.stream()
            .map(String::trim)
            .filter(name -> !name.isEmpty())
            .distinct()
            .limit(2)
            .toList();
        System.out.println(chosen);
    }
}`,
    walkthrough: 'In Java 17, the final toList call requests results from this ordered stream. The first entry becomes empty and the filter drops it. The next two become Isha. Only the first survives distinct. Dev fills the second place, allowing the pipeline to stop before Noor. The result prints as [Isha, Dev].',
    pitfall: 'Putting limit before distinct lets both copies of Isha use up the allowance. Removing duplicates afterwards leaves just one volunteer despite another eligible person waiting.',
    task: 'Produce a waiting list of all remaining distinct volunteers, in signup order. Check your approach by adding another entry for Dev after Noor.',
    solution: 'Replace limit(2) with skip(2) after distinct. The stream now skips Isha and Dev, then collects Noor. The extra Dev disappears during deduplication because Dev already appeared earlier. Running skip before distinct would lose that history.',
  },
  '/learn/cpp/c-expressions': {
    title: 'Split a recording into upload chunks',
    scenario: 'A recorder has 29 megabytes to send in chunks of at most 8 megabytes. The transfer screen needs a whole number of uploads and a percentage showing how full the final chunk will be.',
    code: `#include <stdio.h>

int main(void) {
    int size = 29, capacity = 8;
    int full = size / capacity;
    int tail = size % capacity;
    int uploads = full + (tail != 0);
    int last = tail ? tail : capacity;
    double percent = 100.0 * last / capacity;
    printf("%d uploads, %.1f%% full\\n", uploads, percent);
    return 0;
}`,
    walkthrough: 'Assume both inputs are positive integers. Three complete uploads account for 24 megabytes. The remainder is 5, so the comparison adds one upload. The conditional selects 5 for the last chunk. Starting with 100.0 gives floating point arithmetic throughout the percentage calculation. The display reads 4 uploads, 62.5% full.',
    pitfall: 'Writing last / capacity * 100.0 divides two integers first. Five divided by eight truncates to zero there. Multiplying that zero by a floating point value still produces zero.',
    task: 'Change the size to 32. Then decide what the display should do if the recording is empty.',
    solution: 'At 32 the remainder is zero, so there are four uploads and the last one holds all 8 megabytes. The result is 100.0% full. For size zero, print a separate message such as No uploads and return early. There is no final chunk to measure.',
  },
  '/learn/typescript/null-safety': {
    title: 'Distinguish a muted alert from a missing preference',
    scenario: 'A study timer reads a saved alert volume. Zero means the learner muted the sound. A missing settings object or a saved null means the timer should use the classroom default of 40.',
    code: `type Settings = {
  alerts?: { volume: number | null }
}

function volumeFor(settings?: Settings): number {
  return settings?.alerts?.volume ?? 40
}

console.log(volumeFor())
console.log(volumeFor({ alerts: { volume: null } }))
console.log(volumeFor({ alerts: { volume: 0 } }))`,
    walkthrough: 'The first call stops at the missing settings object. Optional chaining produces undefined and the fallback supplies 40. The second call reaches the volume field and reads null, which also selects 40. The last call reaches a real number. Zero survives the nullish check, so the final line prints 0.',
    pitfall: 'Using logical OR for this fallback would turn sound back on for a muted learner. A non-null assertion on alerts could also hide a compile time warning while leaving the property access unsafe.',
    task: 'Allow the classroom default to be supplied as a second argument. Keep 40 when the caller omits it and allow a silent classroom default.',
    solution: 'Add a parameter named fallback with the initializer 40 and use it after the nullish operator. Calling volumeFor({}, 0) now returns 0. An explicit saved volume of 15 still wins over a classroom default of zero.',
  },
  '/learn/nodejs/event-loop': {
    title: 'Trace a receipt through an I/O callback',
    scenario: 'A command line tool reads its own script as a stand-in for a receipt file. After reading, it queues a summary and two progress messages. Save this example as receipt.cjs to see which message reaches the terminal first.',
    code: `const { readFile } = require('node:fs')

readFile(__filename, (error, data) => {
  if (error) throw error
  setImmediate(() => console.log('summary'))
  Promise.resolve().then(() => console.log('indexed'))
  process.nextTick(() => console.log('loaded'))
  console.log(data.length > 0 ? 'bytes received' : 'empty')
})

console.log('waiting')`,
    walkthrough: 'The initial script prints waiting while the file read is pending. On a successful read of this nonempty file the callback schedules three operations, then prints bytes received. Once that callback returns, Node processes the next tick queue and prints loaded. The promise reaction prints indexed. The immediate callback runs in the check phase and prints summary.',
    pitfall: 'The name setImmediate can suggest the summary will interrupt the callback. Even an expensive synchronous calculation inserted at the end of the callback would have to finish first.',
    task: 'Replace the next tick call with queueMicrotask, keeping the same callback and line order. Which two messages change places?',
    solution: 'Indexed now precedes loaded. The resolved promise reaction and the explicit microtask join the same queue in registration order. Both still finish before the immediate callback prints summary. The file read and the two synchronous messages stay in their original order.',
  },
  '/learn/nodejs/http': {
    title: 'Answer a size check without sending the document',
    scenario: 'A reading app checks a document’s size with HEAD before downloading it with GET. Build a Node request handler for one document. The client needs the size in bytes, including any accented characters.',
    code: `function documentHandler(req, res) {
  const body = 'Café'
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' })
    return res.end()
  }
  res.writeHead(200, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': Buffer.byteLength(body, 'utf8')
  })
  if (req.method === 'HEAD') return res.end()
  res.end(body)
}`,
    walkthrough: 'Assume a router has already matched the document path. A GET passes the method check and returns 200 with five bytes of text. The first three letters use one byte each and the accented letter uses two. A HEAD request gets the same length header and finishes with an empty body. A POST gets 405 and the allowed methods.',
    pitfall: 'The JavaScript string length here is four. Advertising that as the byte count could leave a client with an incomplete final character. Compute the length using the same encoding used to send the text.',
    task: 'Change the document to two copies of Café separated by one space. Predict the length header and the number of body bytes for each supported method.',
    solution: 'Each copy contributes five bytes and the space adds one. Both responses advertise 11. GET sends all 11 bytes. HEAD sends zero body bytes because the early return finishes the response before the body write.',
  },
  '/learn/nodejs/events': {
    title: 'Unsubscribe a live parcel counter',
    scenario: 'A warehouse screen keeps a total of scanned parcels. A temporary display also announces the first scan and shows each batch until an operator closes it. Closing that display should leave the warehouse total working.',
    code: `const { EventEmitter } = require('node:events')
const scanner = new EventEmitter()
let total = 0

function display(n) {
  console.log('batch', n, 'total', total)
}

scanner.on('scan', n => { total += n })
scanner.once('scan', () => console.log('started'))
scanner.on('scan', display)

scanner.emit('scan', 4)
scanner.emit('scan', 3)
scanner.off('scan', display)
scanner.emit('scan', 2)
console.log('final', total)`,
    walkthrough: 'During the first emission the counter adds 4 before the other listeners run. The announcement prints started, followed by batch 4 total 4. The next emission prints only batch 3 total 7. Removing display leaves the counter subscribed. It adds 2 without a batch message, so the final line reads final 9.',
    pitfall: 'Calling removeAllListeners for scan would also disconnect the counter. The last two parcels would disappear from the running total. A named function gives the display an exact reference to remove.',
    task: 'Move the display registration above the counter registration. Leave the announcement after the counter. Predict the first two batch lines and the final total.',
    solution: 'The display now reads the running total before the current batch has been added. It prints batch 4 total 0 and batch 3 total 4. The counter still sees all three emissions, so the final total remains 9.',
  },
  '/javascript-event-loop': {
    title: 'Find the missing step in a preview log',
    scenario: 'An editor logs when it accepts an edit, saves a draft, refreshes the preview and checks for inactivity. The preview is requested first, yet its message appears after the save. Recreate the four actions in the visualizer. The first action includes both a promise and a microtask.',
    code: `Promise.resolve().then(() =>
  queueMicrotask(() => console.log('preview'))
)
queueMicrotask(() => console.log('saved'))
setTimeout(() => console.log('idle'), 0)
console.log('accepted')`,
    walkthrough: 'Choose Promise → microtask for preview, Microtask for saved, Timer for idle and Log now for accepted. The script prints accepted. At the first checkpoint two jobs are waiting. The first runs silently and appends a new preview job behind saved. The next two jobs print saved and preview in that order. Finally the timer prints idle.',
    pitfall: 'Counting console calls alone hides the promise callback that schedules preview. Pause when that callback leaves the stack and read both waiting labels before stepping again.',
    task: 'Change only the first action to Resolved promise and replay. Where does preview appear now and why does accepted keep its place?',
    solution: 'The first queued callback now logs preview directly, so the output becomes accepted, preview, saved, idle. The initial script still runs to completion before either queued callback starts. Removing a scheduling step changes the order within the checkpoint.',
  },
  '/python-visualizer': {
    title: 'Carry spare beads into the next batch',
    scenario: 'A club makes bracelets with six beads each. Three deliveries bring 8, 5 and 11 beads. After each delivery the club makes as many complete bracelets as possible and keeps the loose beads for later.',
    code: `spare = 0
made = 0
for delivery in [8, 5, 11]:
    available = spare + delivery
    made += available // 6
    spare = available % 6
    print(spare)
print(made)`,
    walkthrough: 'Step through the first delivery. Eight beads make one bracelet and leave two. The second delivery brings the available count to seven, so made reaches two and spare drops to one. The final eleven join that one to make twelve. Two more bracelets use every bead. The output shows 2, 1, 0 and then the final total of 4.',
    pitfall: 'Dividing each delivery separately ignores the leftovers. That version counts just one bracelet from the first delivery, none from the second and one from the last. The missing two are hiding in unused remainders.',
    task: 'Move the last delivery to the front, giving [11, 8, 5]. Predict every printed value before running the trace.',
    solution: 'The spare counts become 5, 1 and 0. The middle delivery combines with five beads to make thirteen, enough for two bracelets. The final total stays at four because all 24 beads remain available across deliveries.',
  },
  '/sql-visualizer': {
    title: 'Find students who still need a Git invitation',
    scenario: 'The workshop organiser wants to invite everyone who has never attended Git. A student may have attended other topics or visited Git twice. Start with the sample register and add a second Git visit for Rishi.',
    code: `SELECT s.id, s.name
FROM students AS s
LEFT JOIN attendance AS a
  ON a.student = s.id AND a.topic = 'Git'
WHERE a.id IS NULL
ORDER BY s.id;`,
    walkthrough: 'Select LEFT JOIN, Git and ON in the visualizer. This shows the intermediate rows before the extra WHERE test in the example. Asha has no Git match, Rishi has two and Tara has none. That gives four rows, two with a NULL visit ID. The last test keeps those two unmatched rows. The invitation list is Asha and Tara.',
    pitfall: 'Searching for a topic unequal to Git would miss Tara because she has no visits. It could also include someone who took both Git and SQL.',
    task: 'Add a Git visit for Asha. Predict the number of joined rows, the count of nonempty visit IDs and the final invitation list.',
    solution: 'Asha’s one unmatched row becomes one matched row. The join still has four rows, but three now carry a visit ID. Only Tara passes the final NULL test. Rishi’s second visit has no effect on who receives an invitation.',
  },
  '/git-simulator': {
    title: 'Merge two independent edits to a campus page',
    scenario: 'A designer changes the page title while a coordinator updates the subtitle on main. Both start from the same saved page. The simulator treats title and subtitle as separate files. Use its controls to combine the edits and inspect which commits each branch remembers.',
    code: `git switch -c design
# Edit the title to "Project fair"
git add .
git commit -m "Name the fair"
git switch main
# Edit the subtitle to "Doors open at ten"
git add .
git commit -m "Add opening time"
git merge design`,
    walkthrough: 'After a reset, both files belong to C0. Creating design takes you onto that branch. Its first commit C1 changes the title. Switching back to main restores the original title. Commit C2 changes the subtitle there. Merging design while on main creates C3 with parents C2 and C1. The page now reads Project fair and Doors open at ten.',
    pitfall: 'Check the selected branch before pressing Merge. It receives the combined result. In a real project, edits to adjacent lines of one file can trigger a conflict even when one person edits only the title and the other edits only the subtitle.',
    task: 'Stay on main and merge design again. Then switch to design and merge main. Predict whether either action creates C4.',
    solution: 'The first merge finds C1 already in the history of C3. The second moves design forward from C1 to C3 because that commit already includes C1. Both branches finish at C3 without another commit.',
  },
  '/regex-playground': {
    title: 'Catch a repeated word in a caption',
    scenario: 'An editor often duplicates a short word when joining two lines of a caption. Look for adjacent words made of English letters A to Z, separated by spaces or tabs. Ignore differences in capitalisation and show the original spelling so a reviewer can decide how to fix each phrase.',
    code: String.raw`const text = 'Go go now and AND stop'
const repeated = /\b([A-Za-z]+)[ \t]+\1\b/gi
for (const match of text.matchAll(repeated)) {
  console.log(match.index, match[0], match[1])
}`,
    walkthrough: 'Enter the pattern between the slashes and select g and i. The first capture takes Go. After the space, the backreference asks for the same letters again. Case insensitive matching accepts go. The full match begins at index 0 and the capture keeps Go. The next full match is and AND at index 10, with and in group one.',
    pitfall: 'Replacing the backreference with another letter class would allow unrelated pairs such as now and. The boundaries also prevent the second copy from ending halfway through a longer word.',
    task: 'Try the text Go go go. How many full matches appear? Then test Go followed by a line break and go.',
    solution: 'The global search consumes the first pair and resumes after it, leaving only one word. You get one match. The line break example gives none because the separator accepts spaces and tabs only. Use a whitespace class such as \\s+ if line breaks should count too.',
  },
  '/review-code': {
    title: 'Review a leaderboard that rearranges the sign-in sheet',
    scenario: 'A club stores finish times in arrival order. A new leaderboard helper must return the two fastest times while leaving the original sign-in order available to another screen. Review the proposed change using a three-runner example.',
    code: `function fastestTwo(times) {
  return times.sort((a, b) => a - b).slice(0, 2)
}

const arrivals = [48, 42, 45]
const winners = fastestTwo(arrivals)
console.log(winners)
console.log(arrivals)`,
    walkthrough: 'The comparator puts smaller times first. Sorting rewrites the array passed by the caller to [42, 45, 48]. The slice then returns [42, 45]. The first log looks correct, but the second shows that the runner with time 48 has moved from first arrival to last.',
    pitfall: 'A test that checks only winners would pass. Even a check of the input can miss the bug if its expected value points to the same mutable array.',
    task: 'Write a review comment that names the visible failure, suggests a small edit and specifies a test that would have caught it.',
    solution: 'Try this wording. “Opening the leaderboard changes the sign-in order for [48, 42, 45]. Could we sort a copy using [...times].sort(...) before slicing? Please assert that the result equals [42, 45] and that the original still equals [48, 42, 45].” Use separate expected arrays for both checks.',
  },
}
