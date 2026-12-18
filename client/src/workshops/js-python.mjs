export const workshops = {
  '/learn/javascript/variables': {
    title: 'Reconcile a kit return',
    scenario: 'A college lab starts the afternoon with 14 kits on the shelf. A volunteer enters the number returned into a text field. Later, the lab lends out four kits. Report the change in stock since opening, keeping the opening figure available for the audit.',
    code: `const opening = 14
const returnedText = "6"
let onShelf = opening
onShelf += Number(returnedText)
onShelf -= 4
console.log(onShelf - opening)`,
    expected: '2',
    walkthrough: 'The two names initially hold the number 14. Only onShelf needs a new value during the shift, so it uses let. Number converts the text to 6 before addition. The shelf count reaches 20, then falls to 16. Subtracting the unchanged opening count gives 2.',
    pitfall: 'Without Number, addition joins the digits into "146". Subtracting 4 converts that text to a number and gives a shelf count of 142. The program would print 142 − 14 = 128 as the change. Compare that with the actual movement of 6 returns and 4 loans to spot the error.',
    task: 'The volunteer sometimes submits only spaces. How can the form distinguish a missing count from an explicit zero?',
    solution: 'Check whether returnedText.trim() is empty before calling Number. Request a count when it is empty. The text "0" survives that check and converts to zero, so lending four kits gives a change of −4.',
  },
  '/learn/javascript/conditions': {
    title: 'Decide whether to offer standby',
    scenario: 'A campus shuttle booking can show one of three outcomes. An available seat earns a confirmed ticket. With no seats left, riders can join a waiting list of up to five people. A cancelled trip always blocks sales, even when the seat count still shows availability.',
    code: `const cancelled = false
const seats = 0
const waiting = 4
let ticket
if (cancelled) {
  ticket = "closed"
} else if (seats > 0) {
  ticket = "confirmed"
} else if (waiting < 5) {
  ticket = "standby"
} else {
  ticket = "closed"
}
console.log(ticket)`,
    expected: 'standby',
    walkthrough: 'The trip is running, so the first branch is skipped. Zero seats rules out confirmation. Four people are already waiting, leaving one place for the current rider. The program prints standby. Once that branch runs, JavaScript skips the final else.',
    pitfall: 'The waiting count is measured before the new rider joins. Accepting a count of five would issue a sixth standby ticket. Test both four and five to catch this mistake.',
    task: 'A cancellation arrives while the dashboard still shows two seats and one person waiting. What should the clerk see? Could the first two branches trade places?',
    solution: 'The clerk should see closed. The cancellation check wins before the code consults either count. Moving the seat check ahead of cancellation would confirm this rider on a trip that will never depart.',
  },
  '/learn/javascript/strings': {
    title: 'Separate a file extension from its name',
    scenario: 'A portfolio uploader displays the file type beside each attachment. Names may contain several dots and accidental spaces at either end. Show the lowercase text after the final dot. Use unknown for a missing extension or a lone leading dot followed by a name.',
    code: `const raw = "  demo.v2.PDF  "
const name = raw.trim()
const dot = name.lastIndexOf(".")
const hasType = dot > 0 && dot < name.length - 1
const type = hasType ? name.slice(dot + 1).toLowerCase() : "unknown"
console.log(type)`,
    expected: 'pdf',
    walkthrough: 'Trimming gives demo.v2.PDF, a string of 11 characters. Counting from zero puts the dots at 4 and 7. The last dot has text on both sides, so slicing from index 8 extracts PDF. Lowercasing produces pdf. The original raw string still includes the spaces.',
    pitfall: 'A search that misses returns −1. Adding one immediately would start the slice at zero and present the entire filename as its type. The guard also rejects a trailing dot.',
    task: 'Predict the labels for .env and .env.local. Then adapt the rule to display uppercase labels for recognised extensions.',
    solution: 'The dot in .env is at position zero, so its label stays unknown. The last dot in .env.local is at position 4 and yields local. Replace toLowerCase with toUpperCase on the extracted text to display LOCAL while leaving the fallback unchanged.',
  },
  '/learn/javascript/arrays': {
    title: 'Preview a change to the speaking order',
    scenario: 'A placement coordinator needs to move one team to the front of a presentation queue. Preserve the order of the other teams. The coordinator wants to compare the preview with the published schedule before approving any changes.',
    code: `const published = ["Oak", "Pine", "Ash", "Elm"]
const preview = published.slice()
const index = preview.indexOf("Ash")
if (index > 0) {
  const moved = preview.splice(index, 1)
  preview.unshift(moved[0])
}
console.log(preview.join(" / "))`,
    expected: 'Ash / Oak / Pine / Elm',
    walkthrough: 'Calling slice with no bounds copies all four entries. Ash is at index 2. Splice removes one entry there, leaving Oak, Pine and Elm in the preview. Its return value is a one-element array. Unshift places the team name from that array at the front. The published schedule still starts with Oak.',
    pitfall: 'If a team is absent, indexOf returns −1. Passing that directly to splice would remove the last team. The positive index check also skips a team already at the front.',
    task: 'Suppose the organiser requests Pine, but there are two teams named Pine. Which one moves? How would you let the organiser select the second one reliably?',
    solution: 'IndexOf selects the first matching name. Give each team a unique ID and store both ID and name in each entry. Use findIndex to match the chosen ID. Moving whole entries preserves the identities of both teams.',
  },
  '/learn/javascript/functions': {
    title: 'Calculate billable call minutes',
    scenario: 'A practice hotline gives each caller 15 free seconds, then charges for each minute started. A partner plan has no free allowance. Write one function that handles both plans and lets a monthly report add the results from separate calls.',
    code: `function billable(seconds, free = 15) {
  if (seconds <= free) return 0
  return Math.ceil((seconds - free) / 60)
}
const standard = billable(75)
const partner = billable(61, 0)
console.log(standard + partner)`,
    expected: '3',
    walkthrough: 'The first call omits the second argument. Subtracting 15 from 75 leaves exactly 60 seconds, worth one minute. The partner passes zero explicitly, so all 61 seconds count. Math.ceil rounds the partial minute up, producing two. Both calls return numbers and the report prints 3.',
    pitfall: 'Using free || 15 inside the function would turn a valid zero into 15. The partner would then pay for only 46 seconds, dropping the combined bill to two minutes.',
    task: 'Check standard calls lasting 15, 16 and 76 seconds. Why would adding all three durations before calling the function give the wrong total?',
    solution: 'The three calls cost zero, one and two minutes respectively. Combining their durations gives 107 seconds. Applying the allowance only once leaves 92 seconds, which rounds up to two minutes. The plan requires a fresh allowance and rounding for each call.',
  },
  '/learn/javascript/objects': {
    title: 'Update one room in a seating plan',
    scenario: 'An organiser reserves three seats in a room chosen from a menu. The room name arrives as text and may contain spaces. Build a revised plan while keeping the original available for an undo button. Assume the chosen room exists and has enough seats.',
    code: `const plan = { day: "Fri", free: { "Lab A": 8, Hall: 20 } }
const room = "Lab A"
const revised = {
  ...plan,
  free: { ...plan.free, [room]: plan.free[room] - 3 }
}
console.log(plan.free[room] - revised.free[room])`,
    expected: '3',
    walkthrough: 'The outer spread carries Friday into the new plan. The inner spread copies both room counts. Brackets evaluate room to the key "Lab A", so the last property replaces 8 with 5. Hall keeps its 20 seats. The difference between the original and revised counts is 3.',
    pitfall: 'Copying only the outer object leaves both plans pointing at the same free object. Changing a room through either plan then changes both, and the difference becomes zero.',
    task: 'Move the computed room property before the inner spread. What does the program print now, and why does the order of properties matter?',
    solution: 'It prints 0. JavaScript processes these properties from left to right. The new count of 5 is written first, then the spread copies the old count of 8 over it. Put the deliberate change last so it survives the copy.',
  },
  '/learn/javascript/map-filter-reduce': {
    title: 'Total the notebooks that actually shipped',
    scenario: 'A stationery shop records each order as a number of packs, a pack size and a dispatch flag. The storekeeper needs one total for individual notebooks sent today. Orders awaiting dispatch should contribute nothing, even if the customer has already paid.',
    code: `const orders = [
  { packs: 2, size: 6, sent: true },
  { packs: 4, size: 5, sent: false },
  { packs: 3, size: 4, sent: true }
]
const total = orders
  .filter(order => order.sent)
  .map(order => order.packs * order.size)
  .reduce((sum, count) => sum + count, 0)
console.log(total)`,
    expected: '24',
    walkthrough: 'Filter keeps the first and third records. Map converts each surviving record into a notebook count. Two packs of six and three packs of four both yield 12. Reduce starts at zero, reaches 12 and then 24. Equal counts represent separate shipments, so both belong in the total.',
    pitfall: 'An order list can contain rows even when no shipment has left. Filtering would then produce an empty array. Without the initial zero, reduce would throw before the report could display a result.',
    task: 'The courier wants the number of packs instead of individual notebooks. Which step changes, and what number should appear for this batch?',
    solution: 'Keep the dispatch filter and the addition. Change the map callback to return order.packs. The two dispatched orders now contribute 2 and 3. The courier should collect 5 packs. The four pending packs still stay outside the calculation.',
  },
  '/learn/javascript/closures': {
    title: 'Suppress repeated status messages',
    scenario: 'Two build jobs report their status independently. A dashboard should announce the first status from each job and any later change. Repeated messages from one job should stay quiet. Count how many announcements the dashboard makes during a short run.',
    code: `function watchJob() {
  let last
  return function (status) {
    if (status === last) return 0
    last = status
    return 1
  }
}
const web = watchJob()
const api = watchJob()
const count = web("busy") + api("busy") + web("busy") + web("done")
console.log(count)`,
    expected: '3',
    walkthrough: 'Each call to watchJob creates its own last variable. The returned function keeps access to that variable between messages. The web and API jobs each announce busy once. The next web message matches its previous status, contributing zero. The change to done contributes one. The four calls therefore print a total of 3.',
    pitfall: 'Moving last inside the returned function resets it on every message. Moving it outside watchJob shares one status across all jobs. Either change loses information needed to recognise a repeat.',
    task: 'After these calls, the web job reports busy again, then the API job reports busy. How many extra announcements should appear?',
    solution: 'Only one. The web job changed from done back to busy, so it announces the change. The API job has remained busy throughout. Its closure still remembers that value even after several calls to the other function.',
  },
  '/learn/javascript/promises': {
    title: 'Keep a quote when a coupon lookup fails',
    scenario: 'A checkout screen requests a base price and an optional coupon discount. The quote requires a price. A failed coupon lookup should still allow the customer to see the full price. Simulate both responses locally and decide which failure the program can recover from.',
    code: `const price = Promise.resolve(360)
const coupon = Promise.reject(new Error("Coupon unavailable"))
  .catch(() => 0)

Promise.all([price, coupon])
  .then(([amount, discount]) => amount - discount)
  .then(total => console.log(total))
  .catch(() => console.log("Quote unavailable"))`,
    expected: '360',
    walkthrough: 'The coupon request rejects. Its catch handler returns zero, so the new promise stored in coupon fulfils with 0. Promise.all collects the results in input order, even if the coupon finishes first. The next handler subtracts 0 from 360 and passes 360 to the logging handler. The callbacks run after the current synchronous code finishes.',
    pitfall: 'A catch handler with an empty body recovers with undefined. Subtracting undefined would produce NaN and the final catch would stay silent. Arithmetic can produce an unusable value without throwing an exception.',
    task: 'Replace the coupon request with a successful discount of 40. Then try a rejected price request alongside the successful coupon. What appears in each case?',
    solution: 'The successful pair prints 320. A price rejection reaches Promise.all because only the coupon has a local recovery handler. Both success callbacks are skipped and the final catch prints Quote unavailable. A discount alone cannot establish the payable amount.',
  },
  '/learn/javascript/sets': {
    title: 'Count returns still outstanding',
    scenario: 'A robotics club lends out numbered sensors. A scanner can report the same return twice or pick up a sensor from another club. Starting with the IDs on the loan sheet, find how many distinct sensors are still due back.',
    code: `const outstanding = new Set([41, 42, 43, 44])
const scans = [42, 42, 90, 44]
for (const id of scans) {
  outstanding.delete(id)
}
console.log(outstanding.size)`,
    expected: '2',
    walkthrough: 'The set begins with four IDs. The first scan removes 42 and leaves three. Deleting 42 again does nothing because it is already absent. Sensor 90 was never on the loan sheet. Removing 44 leaves 41 and 43, so the program prints 2.',
    pitfall: 'Subtracting the length of the scan list from the original count gives zero here. That shortcut assumes every scan settles a different outstanding loan. A Set can check this as part of deletion.',
    task: 'The desk also wants separate counts for duplicate returns and unknown sensors. How could you distinguish them without searching the entire loan sheet for every scan?',
    solution: 'Keep the original IDs in a second Set. When delete returns false, check whether that ID belongs to the original set. Membership means a repeated return. Absence means an unknown sensor. This batch has one duplicate, 42, and one unknown, 90.',
  },
  '/learn/python/variables': {
    title: 'Rotate three duties between volunteers',
    scenario: 'Three volunteers cover the gate, the help desk and the stage at a college festival. After each shift, the person at the gate goes to the desk, the desk volunteer goes to the stage, and the stage volunteer takes the gate. Print the new roster in gate, desk and stage order.',
    code: `gate, desk, stage = "Asha", "Bo", "Chen"
gate, desk, stage = stage, gate, desk
print(f"{gate} / {desk} / {stage}")`,
    expected: 'Chen / Asha / Bo',
    walkthrough: 'Read the right side of the second assignment using the old roster. Python collects Chen, Asha and Bo before updating any names. It then binds those three values to gate, desk and stage respectively. The first position in the printed roster belongs to Chen.',
    pitfall: 'Three separate assignments in the same order overwrite information. Starting with gate = stage loses Asha. A subsequent desk = gate would copy Chen into a second position.',
    task: 'Apply the rotation twice to the original roster. Who covers each duty now? How many shifts does it take to return to the starting positions?',
    solution: 'The second rotation puts Bo at the gate, Chen at the desk and Asha on stage. Every volunteer moves one position per rotation. After a third rotation all three return to their original duties.',
  },
  '/learn/python/numbers': {
    title: 'Locate a result on a paginated report',
    scenario: 'A recruiter receives a result number from a printed list and needs to find the same entry online. The report shows eight results per page. Both the printed list and the row labels on each page start at one. Find the page and row for result 16.',
    code: `position = 16
page_size = 8
pages_before, offset = divmod(position - 1, page_size)
print(f"Page {pages_before + 1}, row {offset + 1}")`,
    expected: 'Page 2, row 8',
    walkthrough: 'There are 15 entries before result 16. Divmod calculates the quotient and remainder together. One full page accounts for eight earlier entries and another seven precede the target on its page. Add one to each count for the displayed labels, giving page 2, row 8.',
    pitfall: 'Dividing 16 directly by 8 leaves a remainder of zero. A report with rows numbered from one has no row zero. Counting earlier entries handles the last row without a special case.',
    task: 'What labels should result 17 receive? What checks belong before the division if someone can edit both inputs?',
    solution: 'The preceding 16 entries fill two pages exactly. Result 17 belongs on page 3 in row 1. Require positive integers for both fields. A zero page size raises ZeroDivisionError, while position zero would produce a misleading page label.',
  },
  '/learn/python/conditions': {
    title: 'Classify a poster before printing',
    scenario: 'A print shop accepts poster widths from 10 through 60 centimetres. Its standard printer handles widths up to 30 centimetres. Larger accepted posters go to the wide printer. Reject any width outside the shop limits before choosing a machine.',
    code: `width = 30
if not 10 <= width <= 60:
    route = "reject"
elif width <= 30:
    route = "standard"
else:
    route = "wide"
print(route)`,
    expected: 'standard',
    walkthrough: 'At 30 centimetres both comparisons in the range check succeed. The word not reverses that result, so Python skips rejection. The next comparison includes equality at 30. The program prints standard and skips the wide branch. Try 31 to see the transition.',
    pitfall: 'Checking only the standard printer limit first would also accept a width of 9. A condition can be correct for valid data and still misclassify input when an earlier check is missing.',
    task: 'The shop adds a compact printer for widths from 10 through 15. Where should its branch go, and what should happen at 9, 15 and 16?',
    solution: 'Insert a check for widths up to 15 after rejection and before the standard branch. Nine stays rejected, 15 goes to compact and 16 goes to standard. Putting compact after standard would leave it unreachable because every compact width also fits the standard printer.',
  },
  '/learn/python/strings': {
    title: 'Extract a timetable note intact',
    scenario: 'Each timetable line starts with a field name followed by a colon and a value. A value may contain a clock time or another colon. Extract the value, remove spaces around its edges and keep all punctuation and spacing within the note.',
    code: `line = "  Pickup :  Gate 2 at 09:45  "
field, separator, value = line.partition(":")
if separator and field.strip():
    print(value.strip())
else:
    print("Invalid line")`,
    expected: 'Gate 2 at 09:45',
    walkthrough: 'Partition stops at the first colon and returns three strings. The middle string confirms that the separator exists. Stripping the field leaves Pickup, a nonempty name. The value still contains the colon between 09 and 45. Stripping its edges gives Gate 2 at 09:45.',
    pitfall: 'Splitting on every colon and taking just the second piece loses the minutes. A line with no colon also makes that index unavailable. Partition always supplies three parts, with an empty separator when the search misses.',
    task: 'The importer now rejects blank values as well as blank field names. How would you handle a line containing Pickup followed by a colon and three spaces?',
    solution: 'Add and value.strip() to the condition. The three spaces strip down to an empty string, which makes the condition false and prints Invalid line. A value containing the single character 0 still passes because it is nonempty text.',
  },
  '/learn/python/slicing': {
    title: 'Read every other frame backwards',
    scenario: 'A camera saves frame labels from oldest to newest. For a quick review, an editor wants up to three labels, starting with the newest and skipping a frame between selections. Keep the stored sequence available for normal playback.',
    code: `frames = "ABCDEFGH"
preview = frames[-1:-7:-2]
print(preview)`,
    expected: 'HFD',
    walkthrough: 'Index −1 selects H. A step of −2 moves to −3 for F and then −5 for D. The next index would be −7, which is the excluded stop. The preview is HFD. The original sequence still begins with A.',
    pitfall: 'Using a positive step with the same bounds produces an empty string. The start is already to the right of the stop, so moving forward cannot select a frame. Omitting the stop altogether would add B on this input.',
    task: 'The editor uploads just ABCD. What will the same slice show? Then change the original preview to start one frame before the newest while still collecting up to three labels.',
    solution: 'With four frames only D and B are available on that path, so the slice produces DB. For the longer sequence use frames[-2:-8:-2]. The visited indexes are −2, −4 and −6, giving GEC. The stop excludes the next candidate, A.',
  },
  '/learn/python/loops': {
    title: 'Find the first request that exceeds a quota',
    scenario: 'A shared printer has ten pages left in its daily quota. Process jobs in submission order. A cancelled job takes up a position in the queue but uses no pages. Stop at the first job that cannot fit and report its position, or zero if all jobs fit.',
    code: `jobs = [3, None, 7, 2, 1]
remaining = 10
blocked = 0
for position, pages in enumerate(jobs, start=1):
    if pages is None:
        continue
    if pages > remaining:
        blocked = position
        break
    remaining -= pages
print(blocked)`,
    expected: '4',
    walkthrough: 'The first job leaves seven pages. Continue skips the cancelled second job. The third uses exactly seven, bringing the balance to zero. Job four needs two pages, so the loop records 4 and breaks. The last request is never examined.',
    pitfall: 'Removing cancelled entries before numbering the jobs would report position 3. Enumerate counts the original positions even when continue skips the work inside the loop. A strict comparison also lets an exact fit through.',
    task: 'Raise the quota to twelve pages, then thirteen. Which position does the printer report in each run? What happens with an empty queue?',
    solution: 'With twelve pages the fourth job fits exactly and the fifth is blocked, so the result is 5. With thirteen every job fits. The initial zero survives that run and an empty queue because neither reaches the break.',
  },
  '/learn/python/lists': {
    title: 'Undo edits in the correct order',
    scenario: 'A photo editor keeps a history of saved versions. The first entry is the original image and every edit appends a new version label. Undo should remove the newest edit while keeping at least one version. Show the current version after two undo requests.',
    code: `history = ["original", "crop", "brighten", "rotate"]
redo = []
for _ in range(2):
    if len(history) > 1:
        redo.append(history.pop())
print(history[-1])`,
    expected: 'crop',
    walkthrough: 'The first pop removes rotate and returns that label to append. The second pop moves brighten to the end of redo. The history now contains original and crop. Index −1 reads the latest remaining entry, so the editor displays crop.',
    pitfall: 'Removing a label by value may delete an earlier edit when the same operation appears twice. Pop works by position. The length check protects the original and ensures the final lookup always has an entry.',
    task: 'The user clicks redo once, then applies a new edit named sharpen. Which version should redo restore, and what should happen to the remaining redo history?',
    solution: 'Move redo.pop() back into history with append. Brighten returns first because it was undone most recently. Append sharpen and clear the redo list. Rotate belonged to the abandoned sequence of edits and should no longer be offered.',
  },
  '/learn/python/dictionaries': {
    title: 'Measure the longest gap between sightings',
    scenario: 'A test runner records a short error code with each event. Find the largest difference in event positions between two occurrences of the same code. Use zero when every code appears only once. Work through the stream in a single pass.',
    code: `codes = ["X", "Y", "X", "Z", "Y", "X"]
first = {}
longest = 0
for index, code in enumerate(codes):
    if code not in first:
        first[code] = index
    else:
        longest = max(longest, index - first[code])
print(longest)`,
    expected: '5',
    walkthrough: 'The dictionary remembers X at 0 and Y at 1. X at 2 sets the first gap to 2. Z at 3 is new. Y at 4 raises the best gap to 3. The final X at 5 still pairs with position 0, so the program prints 5.',
    pitfall: 'Checking whether first.get(code) is truthy treats position zero as missing. Use membership to ask whether a key exists. Keeping the earliest position gives the largest possible gap ending at each later sighting.',
    task: 'Now measure only gaps between consecutive sightings of each code. What change is needed, and which gap wins for these events?',
    solution: 'After comparing each repeat with its stored position, update that position to the current index. X then has gaps of 2 and 3. Y has a gap of 3. The largest consecutive gap is 3, shared by both codes.',
  },
  '/learn/python/comprehensions': {
    title: 'Build a report of test pass rates',
    scenario: 'A project runs several test suites. Each pair gives the number of passing tests and the number run. Show whole percentages rounded down in the original order. Omit suites with no runs and keep a genuine zero percent when all executed tests failed.',
    code: `suites = [(3, 4), (0, 0), (0, 5), (2, 3)]
rates = [
    100 * passed // total
    for passed, total in suites
    if total > 0
]
print(", ".join(f"{rate}%" for rate in rates))`,
    expected: '75%, 0%, 66%',
    walkthrough: 'Read the comprehension from the for clause. Each pair supplies passed and total. The filter skips the second pair before division. The remaining calculations give 300 divided by 4, zero divided by 5 and 200 divided by 3. Floor division produces 75, 0 and 66.',
    pitfall: 'Filtering on passed would also discard the third suite. Dividing before multiplying loses the fractional part too early. For example, 3 divided by 4 using floor division gives zero, even when you multiply that result by 100.',
    task: 'The dashboard needs one label per suite so each percentage lines up with its heading. How can you display a dash for a suite that never ran?',
    solution: 'Move the condition into the expression before for. Format the percentage when total is positive and choose a dash otherwise. Only the selected expression runs, so division by zero stays impossible. Join the resulting labels directly to display 75%, -, 0%, 66%.',
  },
  '/learn/python/functions': {
    title: 'Keep separate notes for each review',
    scenario: 'A reviewer records short observations during practice interviews. A call with only a note should start a new review. Passing an existing list should add to that review in place. Return the list so the caller can keep it for the next observation.',
    code: `def record(note, notes=None):
    if notes is None:
        notes = []
    notes.append(note)
    return notes

first = record("Clear introduction")
second = record("Show an example")
record("Explain the trade-off", first)
print(len(first) - len(second))`,
    expected: '1',
    walkthrough: 'The first two calls each create a fresh list with one note. The third receives the first list explicitly. Appending there brings its length to two while the second list stays at one. Subtracting those lengths prints 1.',
    pitfall: 'Writing an empty list directly as the default creates it once when Python defines the function. Calls that omit the list would share that object, mixing observations across reviews and producing a length difference of zero.',
    task: 'A caller supplies an existing empty list and ignores the return value. Would replacing the first condition with if not notes still update the supplied list?',
    solution: 'No. An empty list counts as false, so that condition would bind the local name to a different list. The caller would still see an empty list. Checking specifically for None preserves an explicitly supplied list even before it contains any notes.',
  },
}
