// Worked interview answers pair the decision with an example and a boundary.
export const responses = {
  'html-css/landmarks':
    'I would give each major area a semantic role because a screen reader can jump between landmarks. For example, I would place the story in main and its menu in nav. If there are two menus, I would give them distinct accessible names.',
  'html-css/forms':
    'A visible label can still describe a field whose value is missing because a form needs a name for each submitted key. For example, a city field with only an id can focus correctly but send nothing. I would check its name and disabled state.',
  'html-css/box-model':
    'With content-box, a 200px width and 10px padding on both sides take 220px because padding sits outside that width. A border adds more. I would use border-box if the outer width must stay at 200px and budget margins separately.',
  'html-css/cascade':
    'I inspect matching rules in the browser because origin, importance and layers can settle the result before specificity. For example, an ID normally beats a class in one layer, but an important class declaration can win. Source order settles equal weights.',
  'html-css/flexbox':
    'In horizontal writing, a column changes the main axis to vertical because direction controls the flow. For example, justify-content now centers items vertically and align-items handles the cross axis. If the column has no spare height, vertical centering has no visible effect.',
  'html-css/grid':
    'I would use two equal fractional tracks because they share the remaining width after the gap. For example, 320px with a 20px gap gives 150px each. If a long word forces overflow, I would allow wrapping and set a zero track minimum.',
  'react/components':
    'I would pass the current value and an update callback as props because the parent owns this state. For example, a row can call onSelect(4). The parent can reject that request if item 4 is unavailable, keeping the displayed value consistent.',
  'react/hooks':
    'A conditional return can skip a hook slot because React tracks these hooks by call order. For example, returning before the second state call changes the sequence on the next render. I would move hooks above the return or mount a separate child if needed.',
  'react/state':
    'Two replacements can both read 4 because the event handler sees one snapshot. Both queue 5. If both increments must count, I use two queued updater functions, each adding one to its input, so the result is 6.',
  'react/effects':
    'I subscribe in an effect keyed by room ID because that ID selects the external resource. For example, switching from A to B runs cleanup for A before opening B. If the component unmounts, the active connection also needs cleanup.',
  'react/lists':
    'The input can move to the wrong record because an index key represents position. For example, deleting row 0 lets the next item inherit its state. I would use a stable record ID if the order can change.',
  'react/forms':
    'A controlled input looks frozen if the change handler never updates state because each render restores its value. For example, typing B after A should store AB. I would update from the event immediately and validate the text separately.',
  'react/context':
    'A provider can explicitly supply undefined because the default value applies only when there is no matching ancestor. For example, I would check whether a nested locale provider is still loading. If so, I would supply a deliberate fallback there.',
  'react/memoization':
    'A filtered list can stay stale because the calculation depends on both rows and the query. For example, changing tea to coffee should invalidate the cached list. I would include both inputs in the dependencies, but only cache the work if measurement justifies it.',
  'java/numbers':
    'Assigning an integer quotient to double loses the fraction because division happens first. For example, 7 divided by 2 yields 3, then 3.0. Casting one operand before division gives 3.5. I would handle zero separately if the divisor comes from input.',
  'java/strings':
    'I use equals because it compares content while == compares reference identity. For example, two freshly allocated strings containing Go can be equal with distinct references. If either value may be null, Objects.equals handles that comparison.',
  'java/arrays':
    'I check for a null or empty array before computing the index because subtracting one from a zero length gives -1. For example, an array of length 3 ends at index 2. If no last element exists, I return an explicitly empty result.',
  'java/methods':
    'Java passes the reference by value, so two variables can reach the same object. For example, changing element 0 is visible because both references reach that array. But assigning a new array to the local variable cannot replace the caller’s reference.',
  'java/classes':
    'I would keep one static counter for the class and copy each issued number into a final instance field because each ticket needs a stable ID. For example, tickets 1 and 2 retain distinct values. If issuance happens concurrently, the increment must be atomic.',
  'java/polymorphism':
    'The declared type must expose the method because the compiler checks that contract before runtime dispatch. For example, a Pet reference holding a Dog object can call an overridden speak method, but a Dog-only fetch method is unavailable through Pet.',
  'java/lists':
    'I call remove(Integer.valueOf(1)) because passing the object selects value removal. For example, on [1, 7, 1] this leaves [7, 1]. Passing a primitive 1 removes index 1 instead. If the value is absent, object removal returns false.',
  'java/maps':
    'I would merge 1 into a map for each word because each key tracks one count. For example, tea, milk, tea gives tea a count of 2. If I only need to detect duplicates, a set is simpler since a repeated add returns false.',
  'java/exceptions':
    'I use try-with-resources because it will close an acquired reader on both success and exception. For example, a malformed row can stop parsing but the file is still released. I would handle the parse error separately from an open failure.',
  'java/streams':
    'A filter alone can appear idle because the stream builds a lazy pipeline. For example, count requests a terminal result after filtering. If I need another pass, I obtain a fresh stream from the collection because the first one is consumed.',
  'cpp/c-expressions':
    'The integer operands select integer division because the expression is evaluated before storing its result. For example, 5 divided by 2 becomes 2.0 in a double. I convert an operand before dividing and check for zero if the denominator varies.',
  'cpp/c-control-flow':
    'Two actions can run because a switch falls through after a matching case. For example, choosing 1 can print both Tea and Coffee. I would add a break after the first action unless that fallthrough is intentional.',
  'cpp/c-pointers':
    'I pass the integer’s address because a copied pointer can still refer to the original object. For example, writing 8 through that pointer changes the caller’s integer to 8. I check the pointer if null is allowed and require the integer to remain alive.',
  'cpp/c-arrays':
    'The results differ because sizeof counts array storage and strlen counts characters before the first zero byte. For example, an eight-byte array holding cat reports 8 and 3. If the array is passed as a pointer, sizeof measures the pointer instead.',
  'cpp/c-structures':
    'I pass a pointer to the structure because I want to change the original field. For example, p->n++ changes 4 to 5. If the parameter is a structure value instead, the function updates a copy.',
  'cpp/references':
    'The first object changes because a reference remains bound to it after assignment. For example, if r aliases a and b is 7, assigning b to r writes 7 into a. A later change to b has no effect on a.',
  'cpp/vectors':
    'I cannot read the first element because reserve provides capacity without increasing size. For example, reserving 8 slots on an empty vector leaves size zero, so at(0) throws. I would construct an element with push_back before reading it.',
  'cpp/iteration':
    'A range loop using auto can change a copy because each local integer receives a separate value. For example, incrementing the copy of 2 leaves the vector holding 2. I would use an auto& reference if the loop must modify the elements.',
  'cpp/ownership':
    'I would move the unique_ptr into its new owner because copying exclusive ownership is forbidden. For example, after moving a pointer into a queue the original is empty. I would avoid dereferencing the source and let the new owner clean up automatically.',
  'cpp/algorithms':
    'A binary search needs a compatible ordering because it discards part of the range at each step. For example, [8, 4, 1] needs a descending comparison to search for 4. If the range is unsorted, I would use a linear search or sort first.',
  'typescript/inference':
    'An annotation cannot convert a value because type declarations disappear at runtime. For example, a text input containing 42 can concatenate with 1 to produce 421. I would reject empty text, explicitly parse the number and check that the result is finite.',
  'typescript/unions':
    'I use a typeof guard because each member of the union supports different operations. For example, if the type is number I can format 3 as 3.0. For a string I can preserve the original text instead of assuming it is numeric.',
  'typescript/objects':
    'Two object types can both work because TypeScript compares required properties structurally. For example, a user and a team can each have a string name. But a fresh literal may trigger extra property checks, so I still review the actual contract.',
  'typescript/generics':
    'I choose a generic type T with a constraint requiring numeric length because I need that property while preserving the input type. For example, a string stays a string and an array stays an array. If I pass a number, it fails the length constraint.',
  'typescript/null-safety':
    'I use score ?? 10 because it supplies the default for null or undefined. For example, zero remains zero, but a missing score becomes 10. Logical OR would replace both cases.',
  'typescript/utility-types':
    'A type cannot remove runtime properties because typing is erased during compilation. For example, assigning a row to a narrower type still leaves internal fields on that object. If the JSON must contain only an ID, I construct a fresh object containing just that ID.',
  'nodejs/event-loop':
    'A timer can run late because the current synchronous task and queued promise reactions can delay it. For example, a two-second calculation can delay a zero-millisecond callback. If CPU work is substantial, I would offload it to a worker.',
  'nodejs/modules':
    'I check the module format because a named export and a default export use different import forms. For example, a named start needs braces. If a CommonJS author reassigns exports alone, the consumer can still receive the original empty object.',
  'nodejs/files':
    'I await a promise-based read with UTF-8 encoding because the caller expects text. For example, if the error code is ENOENT I can show a file-missing message. I would surface other errors separately so a permission failure is not mistaken for missing data.',
  'nodejs/http':
    'I return after ending each response because calling end alone does not stop later code. For example, if an item is missing, set status 404 and return res.end("Missing"). Set headers before writing the success body.',
  'nodejs/streams':
    'I respect backpressure because endlessly buffering chunks can consume memory. For example, if write returns false, pause the producer until drain. I prefer pipeline for connected streams so a transfer error can also trigger cleanup.',
  'nodejs/events':
    'I register a once listener before the event because it detaches before the first invocation. For example, two ready events call start once. If registration happens after the first event, the listener cannot replay that earlier notification.',
  'git/staging':
    'The commit records the staged version because it snapshots the index. For example, if I stage version A and edit it to B, the ordinary commit contains A. I check git diff --cached and stage again to include B.',
  'git/branches':
    'I verify the current branch because a merge targets that branch. For example, I switch to main before merging feature into main. If I start on feature instead, I would integrate in the opposite direction.',
  'git/remotes':
    'I fetch first because it refreshes the remote-tracking branch independently of my working branch. For example, git log HEAD..origin/main lists incoming commits. If I only need to inspect the changes, I avoid pulling them into my work.',
  'git/pull-requests':
    'I recheck the head commit and base branch because the diff may have changed. For example, a passing run for commit A does not verify commit B. If the head changed, I reread the new edits and verify that the latest checks pass before approval.',
  'debugging/minimal-reproduction':
    'I would keep a copy of the original input and reduce it to two lines, tea and milk. I would add a final newline to one copy only. If the counts are two and three, I would shrink both copies again to a single item with and without that newline. I would inspect the pieces after splitting because the final separator can leave an empty string. Before ignoring it, I would check the rule for blank lines in the middle of a file.',
  'debugging/tracing-errors':
    'I would start at the failing line in format and check which value is undefined. Then I would move to the caller, render, and inspect the ID and the result of the lookup. For example, a numeric 7 and the string “7” can look identical on screen but fail a strict comparison because their types differ. If the ID really is absent, I would show an unavailable item and test that path separately from a successful match.',
  'debugging/regression-tests':
    'I would first make the old code fail with exactly 12 seats booked and a request for one more. It should reject the request and leave the count at 12. I would also start from 11 and request one because a fix that rejects every booking would pass the first test. If group bookings are allowed, I would request two from 11 and check that the whole request fails without reserving a partial group.',
}
