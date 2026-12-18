// Each exercise stands on its own, including when a student prints a page.
export const workshops = {
  '/coding-practice': {
    title: 'Find the first repeated ticket at the gate',
    scenario: 'A scanner sends ticket IDs in arrival order. Report the first ID scanned for a second time. The interviewer asks what “first” means. Use the stream C, B, A, B, C to settle that question before writing code.',
    code: `function repeated(ids) {
  const seen = new Set()
  for (const id of ids) {
    if (seen.has(id)) return id
    seen.add(id)
  }
  return null
}
console.log(repeated(['C', 'B', 'A', 'B', 'C']))`,
    expected: 'B',
    walkthrough: 'Before reading an ID, the set holds exactly the distinct IDs in the earlier part of the stream. B is already present when the fourth scan arrives. We can return immediately, even if more scans are coming. A full pass takes linear time on average and stores at most one entry for each distinct ticket.',
    pitfall: 'Counting every ID and then scanning from the start for a count greater than one would return C. That solves a different problem about the earliest original appearance.',
    task: 'The gate manager now wants both scan positions, starting at one. How would you change the data structure? What should an empty stream return?',
    solution: 'Keep a map from each ID to its first position. Check for an existing key before inserting. At position 4 the map gives position 2 for B, so return [2, 4]. Return null for an empty stream or for all distinct IDs. A pair of adjacent duplicates should give [1, 2] when they open the stream.',
  },
  '/aptitude': {
    title: 'Which batch improved more?',
    scenario: 'In a practice round, 24 out of 40 students in group A passed. In group B, 15 out of 20 passed. The coordinator says the combined pass rate is halfway between the two rates. Explain how to verify the claim in under a minute.',
    walkthrough: 'First calculate the two rates, 60% and 75%. Now imagine one combined attendance register. It contains 40 + 20 = 60 entries and 24 + 15 = 39 passes. Dividing 39 by 60 gives 65%. Group A contributes twice as many entries, so the combined rate should sit closer to 60%. That is a useful check even before you divide.',
    pitfall: 'The simple average, 67.5%, gives each group equal weight. It works for two groups of equal size, or when both have the same pass rate.',
    task: 'At the next round all 60 students attend. Group A records 28 passes and group B records 16. Which improved more, and by how many percentage points did the overall rate change?',
    solution: 'Group A reaches 70%, a gain of 10 percentage points. Group B reaches 80%, a gain of 5 points. Group A improves more even though B still has the higher pass rate. Together they have 44 passes, or about 73.33%, up 8.33 percentage points from 65%.',
  },
  '/daily-coding-challenge': {
    title: 'Count uninterrupted practice days',
    scenario: 'A student completes challenges on days 2, 3, 3, 5, 6 and 7 of a course. Records arrive sorted, and two completions can occur on the same day. Find the longest run of consecutive days with at least one completion.',
    code: `def longest(days):
    previous = None
    run = best = 0
    for day in days:
        if day == previous:
            continue
        run = run + 1 if previous is not None and day == previous + 1 else 1
        best = max(best, run)
        previous = day
    return best

print(longest([2, 3, 3, 5, 6, 7]))`,
    expected: '3',
    walkthrough: 'Days 2 and 3 produce a run of two. The second 3 leaves both counters unchanged. Day 5 starts a fresh run because day 4 is absent. Days 6 and 7 extend it to three. Only the previous distinct day and two counters survive each iteration, so auxiliary space is constant.',
    pitfall: 'Returning the final run loses a longer streak that ended earlier. Try [1, 2, 3, 8] and compare the final run with the maximum.',
    task: 'What must change for a shuffled export such as [7, 3, 2, 6, 3, 5]? Include a test that catches an incorrect starting count.',
    solution: 'Sort the export before passing it to longest. The duplicate guard still works and returns 3. The sort brings the general time bound to O(n log n). Test an empty list as well. A solution that assumes every user has practised at least once would incorrectly return 1 instead of 0.',
  },
  '/weekly-coding-contest': {
    title: 'Trace the first missing seat number',
    scenario: 'A row of seats is numbered from one. You receive the positive seat numbers that have already been reserved, in any order. During a contest you have five minutes left and need a reliable way to find the lowest available number.',
    code: `function available(seats) {
  const used = new Set(seats)
  let candidate = 1
  while (used.has(candidate)) candidate++
  return candidate
}
console.log(available([4, 2, 1, 4]))`,
    expected: '3',
    walkthrough: 'In this row the set contains 1, 2 and 4. Candidates 1 and 2 are occupied. The first failed membership check is 3. With n reservations there can be at most n distinct occupied seats, so one of the first n + 1 positive numbers must be free. A large outlier such as 9000000 will never force a long scan on its own.',
    pitfall: 'Taking the largest reservation and adding one would skip any earlier gap. Summing seat numbers is unreliable when multiple gaps or duplicate records are possible.',
    task: 'The contest adds a row capacity of four. Specify the result for [2, 3, 4, 1], [1, 1, 2] and an empty list.',
    solution: 'After finding the candidate, return null if it exceeds capacity. A full row produces 5 and therefore null. A repeated reservation consumes only one seat, so the second example gives 3. An empty row gives 1. With zero capacity, even the empty row would return null.',
  },
  '/interview-preparation-pdf': {
    title: 'Turn one printed answer into a recall exercise',
    scenario: 'You have printed a workbook and have twelve minutes before a study group. Pick a question such as “How did you check the result of your project?” Fold the page over the answer. Draw three columns on a blank sheet for the claim, the check and the remaining doubt.',
    walkthrough: 'Spend two minutes writing a first attempt from memory. For a timetable importer the claim might be that every row is accounted for. In four minutes sketch a file with seven rows, including one blank date and one duplicate. Write the expected totals before revealing the reference. Use the next three minutes to compare reasoning. Spend the last three speaking the corrected explanation.',
    pitfall: 'A highlighted answer can feel familiar without being easy to explain. Give yourself credit only for checks you could name before uncovering the page.',
    task: 'Your importer reports five accepted and one rejected row. Is that enough evidence that the import succeeded? Write a two-sentence interview response.',
    solution: '“Five accepted and one rejected explain only six of the seven input rows. I would look for a separate duplicate count and reconcile every row with a result before marking the import complete.” If the duplicate is already grouped with rejections, it cannot also be added as a separate total. Write that qualification in the margin for the next recall round.',
  },
  '/resume-builder': {
    title: 'Write a project bullet that survives a follow-up',
    scenario: 'A team built an attendance tool for a college club. Your part was a CSV importer. Your current resume says “Built a powerful attendance platform.” The only evidence you have is a test file with 48 rows, three malformed dates and two duplicate records.',
    walkthrough: 'Start with the action you owned. Add the kind of data and the behaviour you checked. A defensible bullet could read “Implemented CSV validation for a club attendance tool and tested date errors and duplicate records using a 48-row fixture.” The count describes test coverage. It says nothing about the size of a production deployment.',
    pitfall: 'A claim such as “improved accuracy by 90%” requires a baseline, a measurement method and a comparable second run. An invented percentage invites a follow-up you cannot answer.',
    task: 'Assume the five bad rows are distinct. The importer now accepts 43 rows and shows row numbers for every rejection. How would you express the result and prepare for a question about duplicates?',
    solution: '“Added row-level feedback to a CSV importer and verified that all five invalid rows in a 48-row test file were flagged.” Be ready to name the duplicate key you actually used, such as club member ID plus session date. If a member can attend twice in a day, add the session identifier and rerun the test.',
  },
  '/dsa-sheet': {
    title: 'Choose the right window for a reading log',
    scenario: 'A reading log contains the pages completed each day, [4, 2, 7, 1, 6]. Find the highest total for any three consecutive days. Before choosing a technique, identify what stays fixed as the candidate range moves.',
    code: `def peak(values, k):
    if k < 1 or k > len(values):
        return None
    total = best = sum(values[:k])
    for right in range(k, len(values)):
        total += values[right] - values[right - k]
        best = max(best, total)
    return best

print(peak([4, 2, 7, 1, 6], 3))`,
    expected: '14',
    walkthrough: 'The first window totals 13. To shift one day, subtract 4 and add 1 to get 10. The final shift removes 2 and adds 6 to get 14. Every shift takes constant time. The initial Python slice copies k entries, so sum the first k items by index if extra space matters.',
    pitfall: 'Sorting would place the largest numbers together but lose the original dates. The three biggest entries need not describe an actual three-day period.',
    task: 'Reuse the function for daily net changes in a queue. What should peak([-5, -3, -2], 2) return, and why is zero a dangerous initial best?',
    solution: 'The two windows total −8 and −5, so −5 is the maximum. Zero would win without representing any real window. Initialising best from the first valid window also handles a window as long as the whole list. Return None when no complete window exists.',
  },
  '/tcs-nqt-mock-test': {
    title: 'Read a shift schedule under time pressure',
    scenario: 'Try this independent aptitude exercise with a 75-second timer. A help desk processes 18 tickets every 12 minutes at a constant rate. It runs from 10 am to 11 am with one 12-minute break. How many tickets can it complete if the queue is always full?',
    walkthrough: 'Write down the unit before calculating. One batch of 18 takes 12 minutes. The desk is open for 60 minutes and active for 48. That makes exactly four batches, or 72 tickets. Another check is to use the rate of 1.5 tickets per active minute. Multiplying by 48 gives the same result.',
    pitfall: 'Subtracting 12 from the full-hour output of 90 mixes minutes with tickets. The missed output equals one batch, which is 18 tickets.',
    task: 'After the break the desk works twice as fast. It has already spent 24 minutes processing tickets before the break. What is the new total? State what you are assuming about the available work.',
    solution: 'The first 24 minutes produce two ordinary batches, or 36 tickets. The remaining 24 working minutes produce four ordinary batches at the faster rate, or 72 more. Together that is 108 tickets, assuming enough requests are waiting. Treat this as a reasoning exercise. Check the instructions on your own assessment for its actual timing and format.',
  },
  '/placement-test': {
    title: 'Use a second pass to recover marks',
    scenario: 'For this practice set alone, use a score of two points per correct answer, minus one for an incorrect answer and zero for a blank. You finish a 12-question paper with seven correct, three wrong and two blank. Decide what to revise before taking another test.',
    walkthrough: 'Seven correct answers earn 14 points. Three incorrect answers cost 3, leaving 11 out of 24. Tag each error. Suppose two mistakes involved reading a chart axis in hundreds and one involved confusing a ratio with a percentage. Both blanks came from a long seating puzzle. The repeated chart mistake is a good place to begin because one specific change addresses two errors.',
    pitfall: 'Increasing the number of attempts alone can reduce the score. A fast guess may also take time away from checking a calculation that was almost right.',
    task: 'On a retry you fix both chart mistakes and answer one blank incorrectly. The rest stay the same. Predict your score before counting from scratch.',
    solution: 'Each correction replaces −1 with +2 and adds three points. Two corrections give six more, while the newly wrong response costs one. The revised score is 16. Check with nine correct, two wrong and one blank. Use the marking rules shown by your actual assessment when applying this method elsewhere.',
  },
  '/placement-papers': {
    title: 'Build a useful error log from a solved paper',
    scenario: 'You finish a short quantitative paper in 20 minutes. On one question a machine completes 180 parts in three hours. The question asks for its output in 20 minutes, and your answer is 60. You want a revision note that will prevent the same mistake on a different paper.',
    walkthrough: 'Copy the condition you missed into your notebook. Three hours contain 180 minutes, so the production rate is one part per minute. The requested interval gives 20 parts. The number 60 is the hourly output, which explains how the wrong answer arose. Mark this as a units error and write a small rule to convert every time interval to the same unit before dividing.',
    pitfall: 'Filing this under “speed” alone gives no clue about which step to practise. Copying the complete question and its key can also turn the next attempt into a memory check.',
    task: 'Write a fresh test of the same skill. A machine fills 240 bottles in 90 minutes at a steady rate. How many bottles will it fill in a quarter of an hour?',
    solution: 'A quarter hour is 15 minutes. That is one sixth of the given interval, so the machine fills 240 ÷ 6 = 40 bottles. Solve it again tomorrow using the rate method and compare your reasoning. Keep the source and year of the original paper beside your own example.',
  },
  '/system-design-lab': {
    title: 'Plan for a timetable release',
    scenario: 'When a college publishes its timetable, students refresh the same public page 600 times per second. The database can sustain 150 reads per second for this page. Each cache miss makes one database read. How much traffic must the cache absorb?',
    walkthrough: 'Start with a read path from browser to service, then to cache. On a miss, the service reads the database and stores the result. At most 150 of 600 requests can miss, so at least 450 must hit. That gives a minimum hit rate of 75%. At 80% the database sees 120 reads per second. This leaves a margin of 30 for unexpected demand under the stated assumptions.',
    pitfall: 'An average hit rate can hide the moment a popular entry expires. Hundreds of requests may all see a miss before the first response is stored. Caching personal schedules under the same public key would also expose the wrong data.',
    task: 'A correction goes live at noon. How could you keep the old schedule from remaining visible for an hour while avoiding a burst of identical queries?',
    solution: 'Write the corrected public timetable under a new version key, warm that entry, then switch the published version. Keep one in-flight fetch per key for a cold start. Test by issuing simultaneous reads around the switch and measuring both the version served and the number of database reads.',
  },
  '/machine-coding': {
    title: 'Model a shared equipment locker',
    scenario: 'Build the checkout logic for a shared camera dashboard. Two students can request the same camera. Start with one in-memory locker. The Take button succeeds only for an available camera, and only the borrower can release it. The interviewer wants small operations that can be tested separately.',
    code: `const loans = new Map()
function take(camera, member) {
  if (loans.has(camera)) return false
  loans.set(camera, member)
  return true
}
function release(camera, member) {
  if (!loans.has(camera) || loans.get(camera) !== member) return false
  return loans.delete(camera)
}
console.log([take('C1', 'A'), take('C1', 'B'),
  release('C1', 'B'), release('C1', 'A')].join(','))`,
    expected: 'true,false,false,true',
    walkthrough: 'Assume valid camera and member IDs. The camera ID is the key because each camera has at most one borrower. After A takes C1, the dashboard should show “Borrowed by A”. Both attempts by B return false, so the label stays put. When A releases C1, the dashboard can show “Available” again.',
    pitfall: 'A list of occupied cameras loses the identity of the borrower. A separate check followed by an asynchronous write can also admit two borrowers if another request runs between the two operations.',
    task: 'Add a test for a repeated release and explain what must change if two server processes share the locker.',
    solution: 'Release C1 as A a second time and expect false, then check that B can take it. For multiple processes, store active loans in a shared database with a unique camera ID. Use the signed-in member’s identity on the server. Attempt the insert directly and handle a conflict. Delete using both camera and borrower as conditions and check the affected row count.',
  },
  '/dsa-patterns': {
    title: 'When should a queue become a heap?',
    scenario: 'An interview panel calls candidates in arrival order. A new rule asks for the candidate with the earliest train home, using arrival order to break ties. Arrivals continue while interviews are running. Explain how that one rule changes the data structure.',
    walkthrough: 'Suppose A arrives first with a train at 18:30, B arrives second with one at 17:15, and C arrives third with one at 17:15. A FIFO queue serves A, B, C. For the new rule insert pairs of departure time and arrival sequence into a min-heap, carrying the candidate ID. B leaves first because 17:15 is earlier, followed by C because the time ties and B had the smaller sequence.',
    pitfall: 'Using the candidate name as the second key quietly changes the tie-break rule. A heap also guarantees only the minimum at its root. Iterating its backing array will not produce a fully ordered result.',
    task: 'After B is called, D arrives with a departure at 17:05. Who goes next? Would you still use a heap if the complete list were known before the first call?',
    solution: 'D goes next, then C and A. Each insertion and removal costs O(log n). For a fixed list, sort once by the same pair and walk from the start. Sorting takes O(n log n) overall and makes printing the complete schedule straightforward.',
  },
  '/live-contest': {
    title: 'Budget five minutes across a mixed round',
    scenario: 'Practise with a five-question set containing two direct checks, a table, a code trace and an estimate. You have 300 seconds. Before the clock starts, decide how to use the time if one item takes longer than expected.',
    walkthrough: 'Allow 35 seconds for each direct check, 60 seconds for the table, 75 seconds for the trace and 65 seconds for the estimate. That uses 270 seconds and leaves 30 seconds for checking work. On a trace, write the state after each change. For example, start with a queue containing A and B, remove one item, append C and remove one more. Only C remains.',
    pitfall: 'A plan that spends exactly 300 seconds on solving assumes every question is understood on the first read. It also leaves no time to confirm the submitted answer. Check the round rules before relying on a return to a previous question.',
    task: 'Both direct checks take 50 seconds each. You still want 20 seconds to check your work. How much can you spend on the other three items, and what would you change?',
    solution: 'Subtract 100 seconds and the 20-second reserve from 300. You have 180 seconds for the rest. One option is 55 for the table, 70 for the trace and 55 for the estimate. After practice, compare the planned split with your actual time on the item you missed.',
  },
  '/cgpa-calculator': {
    title: 'Can one semester lift an average to 8.0?',
    scenario: 'You have a cumulative average of 7.6 over 60 credits. The final semester adds 20 credits. Assume the institution weights every credit equally on a ten-point scale, counts every listed course once and uses exact scores here. Find the semester average needed to reach 8.0.',
    walkthrough: 'Turn the current average back into grade points. Multiplying 7.6 by 60 gives 456. The target is 8.0 × 80 = 640 points. That leaves 184 points for the final 20 credits. Dividing 184 by 20 gives a required semester average of 9.2. Enter 7.6 with 60 credits and 9.2 with 20 to check the combined result.',
    pitfall: 'Averaging 7.6 and 9.2 directly gives 8.4 because it treats the final semester as half of the course. The semester contributes only one quarter of the credits in this example.',
    task: 'Could a final semester average of 10 bring the cumulative result to 8.3? Find the best possible result first.',
    solution: 'The most the semester can add is 200 points. The resulting 656 points over 80 credits give 8.2. A target of 8.3 would require 664 points, eight beyond that limit. Check your college rules for repeat courses and rounding before applying the example to an official transcript.',
  },
  '/salary-calculator': {
    title: 'Compare fixed monthly cash across two offers',
    scenario: 'Consider two fictional offer sheets. A lists ₹7,20,000 annual CTC including a ₹90,000 performance bonus and ₹30,000 of employer-only costs. B lists ₹6,90,000 including a ₹30,000 performance bonus and ₹24,000 of employer-only costs. Both examples assume monthly employee deductions of ₹2,500 and no other components.',
    walkthrough: 'Separate cash paid each month from the other annual items. A has ₹6,00,000 in annual fixed cash, which becomes ₹50,000 per month. Subtracting the assumed deductions leaves ₹47,500. B has ₹6,36,000 fixed, or ₹53,000 monthly, leaving ₹50,500. Under these assumptions B provides ₹3,000 more in a regular month even though A has the larger headline figure.',
    pitfall: 'A bonus that depends on performance may arrive once a year or may never be paid. Spreading it across twelve months in a budget can hide the difference between regular and conditional cash.',
    task: 'Suppose both bonuses are paid in full. Which offer has the higher annual cash amount before employee deductions, and what would you ask payroll?',
    solution: 'A totals ₹6,90,000 and B totals ₹6,66,000, so A leads by ₹24,000 under full payout. Ask when bonuses are paid, whether the first year is prorated and which deductions actually apply. The example compares supplied figures only. It does not calculate tax or predict a payslip.',
  },
  '/quiz-battle': {
    title: 'Settle a tie with a counterexample',
    scenario: 'Two friends disagree about the statement “Every list with four numbers has two that add to ten.” One has tested [1, 9, 4, 6] and believes it is always true. Give each player 30 seconds to defend or challenge the claim.',
    walkthrough: 'One successful list shows that such a pair is possible. It cannot establish a rule about every list. Try [1, 2, 3, 4]. Its largest possible pair sums to seven, so all other pairs also fall short. This is enough to disprove the statement without listing the six possible sums.',
    pitfall: 'Using the same position twice changes the problem. A single 5 in [5, 1, 2, 3] cannot supply both numbers. Agree before starting whether matching values at two different positions are allowed.',
    task: 'Decide whether this revised claim always holds. If six distinct numbers are chosen from 1 through 9, must two add to ten?',
    solution: 'Yes. Group the numbers into (1, 9), (2, 8), (3, 7), (4, 6) and the singleton 5. Avoiding a pair allows at most one choice from each group, so at most five numbers. The sixth forces a complete pair. Swap roles and ask your partner to show why five choices would be insufficient.',
  },
}
