// The interview uses the first lab input. The cost explanation also stands
// alone as feedback on the running-time question.
export const explanations = {
  'linear-search': {
    interview: 'In [4, 7], which zero-based index would you return for the first 7? Why can you stop there even if the array has more entries?',
    walkthrough:
      'I check index 0 and find 4. At index 1 I find 7, so I return 1. This is the first match because I have already checked every earlier position. In [7, 7, 2] I would return 0 immediately. If the array is empty, the loop never starts and I return -1.',
    cost:
      'A missing target requires all n comparisons, giving O(n) worst-case time. The index takes O(1) extra space.',
  },
  'binary-search': {
    interview: 'Find 9 in the sorted array [1, 5, 9, 12]. Which indices do you rule out on the first comparison, and why test a range of one?',
    walkthrough:
      'With inclusive bounds 0 and 3, the middle index rounds down to 1. Its value is 5. Since the array is sorted, the whole left half through index 1 is too small. That leaves indices 2 and 3. I check index 2, find 9 and return 2. If the input is [9], both bounds start at 0. Skipping that comparison would miss the only match. I return -1 only when the bounds cross.',
    cost:
      'Each miss at least halves the remaining range, giving O(log n) worst-case time. Iterative search needs O(1) extra space for the bounds and midpoint.',
  },
  'lower-bound': {
    interview: 'Where is the first value at least 5 in [1, 5, 8]? Explain why a match changes the right boundary instead of ending the search.',
    walkthrough:
      'I start with the half-open range [0, 3). Index 1 holds 5, so I keep 1 as the best answer and search [0, 1) for an earlier one. Index 0 holds 1, so both bounds meet at 1 and I return 1. This finds the first duplicate because equality moves the right boundary left. On [5, 5, 5] it moves from 3 to 1 to 0. If all values are smaller than 5, I return the array length.',
    cost:
      'Halving the range takes O(log n) time in the worst case. The two bounds and midpoint use O(1) extra space.',
  },
  'two-pointers': {
    interview: 'Can two distinct positions in sorted [1, 3, 7, 11] make 10? Justify each pointer move and explain when you must stop.',
    walkthrough:
      'The first sum is 1 + 11 = 12. I discard 11 because even the smallest partner makes the sum too large. Now 1 + 7 = 8. In this sorted range, 7 is the largest remaining partner, so I can discard 1. The next sum is 3 + 7 = 10 and I return true. If the input is [5], the pointers already meet and I return false. Two positions are required.',
    cost:
      'Every unsuccessful comparison removes one position. That gives O(n) worst-case time and O(1) extra space on sorted input.',
  },
  'running-sum': {
    interview: 'Build the running totals for [3, 8, 1] in one pass. What does each output entry represent, and can a later entry be smaller?',
    walkthrough:
      'I start at zero and append 3 after the first addition. Then 3 + 8 gives 11 and 11 + 1 gives 12, producing [3, 11, 12]. Each entry includes everything through that position because I add to the previous total. If a value is negative, the prefix can shrink. For [4, -7, 2] the result is [4, -3, -1].',
    cost:
      'One addition and one append per item take O(n) time with amortized constant-time appends. The accumulator needs O(1) extra space beyond the O(n) output.',
  },
  'sliding-window': {
    interview: 'For [1, 2, 3, 6], find the largest sum of three consecutive values. How do you move the window, and what goes wrong if the initial best is zero?',
    walkthrough:
      'The first window sums to 1 + 2 + 3 = 6. I keep the middle two values in the sum by subtracting the outgoing 1 and adding 6. That gives 6 - 1 + 6 = 11, so I return 11. I start with a real window because zero may be impossible. If the input is [-9, -1, -3, -2], the sums are -13 and -6, and -6 wins. For [1, 2] I return null.',
    cost:
      'Each slide takes constant work, so the scan uses O(n) time and O(1) extra space for the index and two sums.',
  },
  'frequency-map': {
    interview: 'Which value appears exactly once and comes first in [2, 2, 7]? Why wait until all counts are known before choosing an answer?',
    walkthrough:
      'After the first 2 its count is 1, but the next 2 raises it to 2. The count for 7 ends at 1. I scan again in input order, skip both copies of 2 and return 7. The order matters because several values may qualify. In [3, 1, 3, 4] both 1 and 4 qualify, so I take 1. If all values repeat, as in [6, 6], I return null.',
    cost:
      'Two scans take O(n) time assuming constant-time map operations. The map needs O(k) extra space for k distinct values, up to O(n).',
  },
  stack: {
    interview: 'Trace the stack for "(())". Why can a string with equal numbers of opening and closing parentheses still fail?',
    walkthrough:
      'Each opening parenthesis puts one unmatched symbol on the stack. For "(())" the depths after each character are 1, 2, 1 and 0. I return true because every close found an opener and the stack ends empty. For ")(" the first close has no partner, so I return false immediately. If the input is "(()", one opener remains and the final check also fails.',
    cost:
      'Each character causes at most one push or pop, giving O(n) time. A run of n openers takes O(n) extra space in this implementation. A depth counter would suffice for one bracket type.',
  },
  queue: {
    interview: 'A positive ID joins a queue and zero serves the oldest waiting ID. What does [1, 2, 0] return, and why advance a head index?',
    walkthrough:
      'I append 1 and 2, leaving the head at index 0. On the zero I serve ID 1 and advance the head to index 1. The result is [1] because ID 2 is still waiting. The next service can read ID 2 without moving any entries. If the input is [12, 0, 0], the second zero finds the queue empty and the output stays [12].',
    cost:
      'Scanning n events takes O(n) time with amortized constant-time appends. The array retains served IDs, so it can use O(n) extra space besides the O(s) output for s services.',
  },
  'linked-list': {
    interview: 'Each entry of [2, -1, 1] points to the next node. Starting at node 0, which indices do you visit before -1? Assume an acyclic chain.',
    walkthrough:
      'I record node 0, then follow its next pointer to 2. The entry at 2 sends me to 1, where I read -1 and stop. The result is [0, 2, 1] because I record the current node before following its link. If the input is [-1], the starting node still exists, so I return [0]. A cycle would require a separate stopping rule.',
    cost:
      'For k reachable nodes the traversal takes O(k) time, at most O(n) for n slots. The current index takes O(1) extra space beyond the O(k) output.',
  },
  'bubble-sort': {
    interview: 'Sort [5, 2, 1] by swapping neighbours. Which part is final after the first pass, and would this implementation finish early on sorted data?',
    walkthrough:
      'I swap 5 with 2 to get [2, 5, 1], then 5 with 1 to get [2, 1, 5]. The last slot is final because each comparison leaves the maximum seen so far on its right. The second pass compares only 2 and 1 and returns [1, 2, 5]. If I sort that result again, I still make all three comparisons. A single item such as [2] needs no pass.',
    cost:
      'The pass lengths add up to n(n - 1)/2 comparisons, so even the best case takes O(n²) time. Swaps use O(1) extra space and the function returns the same array.',
  },
  'insertion-sort': {
    interview: 'Insert each value of [9, 5, 8] into its sorted prefix. What must you save before shifting, and how do equal keys keep their order?',
    walkthrough:
      'I save 5 as the key, shift 9 right and put 5 in the gap at index 0, giving [5, 9, 8]. I then save 8, move 9 right and stop at 5 because it is already smaller. Inserting 8 gives [5, 8, 9]. If two keys are equal, the second never crosses the first. In [4, 4, 1] both fours shift to make room for 1, keeping their original order.',
    cost:
      'Reverse order costs O(n²) time because each key crosses the entire prefix. Sorted input takes O(n) time. The key and indices use O(1) extra space and the input array holds the result.',
  },
  merge: {
    interview: 'Merge [[1, 8], [2, 3]] into one sorted array. When can you copy the remaining tail, and how do you retain duplicate values?',
    walkthrough:
      'I take the smaller front each time, choosing 1 over 2, then 2 over 8, then 3 over 8. I can copy the remaining 8 because the second list is exhausted and the first tail is already sorted. The result is [1, 2, 3, 8]. If the fronts tie, I advance only the left pointer. The right copy remains available, so [[2, 2], [2]] becomes [2, 2, 2].',
    cost:
      'For n total items, comparisons and copies take O(n) time. The slices and intermediate array use O(n) extra space besides the O(n) result created by concat.',
  },
  matrix: {
    interview: 'Sum the main diagonal of [[1, 2], [4, 5]]. How many cells of an n by n matrix do you actually need to read?',
    walkthrough:
      'At index 0 I read row 0, column 0 and add 1. At index 1 I read row 1, column 1 and add 5, so I return 6. I skip 2 and 4 because the row and column must match on the main diagonal. If the matrix is empty, the loop makes no reads and the sum stays 0.',
    cost:
      'Direct access to one cell in each of n rows gives O(n) time, even though the matrix contains n² cells. The index and total use O(1) extra space.',
  },
  recursion: {
    interview: 'Use recursion to add the integers from 1 through 4. What happens at zero, and what work remains on each return?',
    walkthrough:
      'The calls descend from 4 to 3, 2, 1 and 0. My base case returns zero because the empty sum has no terms. On the way back, I get 1 + 0 = 1, then 2 + 1 = 3, then 3 + 3 = 6 and finally 4 + 6 = 10. If the base case returned 1, even the sum through 1 would be wrong.',
    cost:
      'For n there are n + 1 calls, giving O(n) time. Each pending addition needs a stack frame, so extra space is O(n). Large inputs can exhaust the call stack.',
  },
  'dynamic-programming': {
    interview: 'How many ordered routes climb 4 stairs using moves of one or two steps? Explain the starting counts and why two totals suffice.',
    walkthrough:
      'There is one empty route to step 0 and one route to step 1. Each route to step 2, 3 or 4 ends in a single or double move. Since those groups cannot overlap, I add the last two totals. They change from (1, 1) to (1, 2), then (2, 3) and (3, 5). I return 5. If I counted zero routes to step 0, I would lose the direct double step to 2.',
    cost:
      'One update per stair takes O(n) time. Keeping only the previous two counts uses O(1) extra space with the given limit of 40 stairs.',
  },
  greedy: {
    interview: 'Choose as many events as possible from [[0, 5], [0, 2], [2, 3]]. Touching endpoints are allowed. Why does earliest finish work?',
    walkthrough:
      'Sorting by finish puts [0, 2] first. I take it, then [2, 3] because its start equals the previous finish. I skip [0, 5], which overlaps both, and return 2. If an optimal schedule starts with another event, I can replace it with the earliest finisher without blocking any later event. The same argument applies to the remaining choices. For an empty schedule I return 0.',
    cost:
      'For n events, assume a comparison sort taking O(n log n) time and O(n) temporary space. It reorders the input. The scan adds O(n) time and O(1) extra space. Total extra space depends on the sort implementation.',
  },
  'binary-tree': {
    interview: 'A complete binary tree is stored in level order as [1, 2, 3, 4]. Why does preorder visit 4 before 3? Trace the child indices.',
    walkthrough:
      'I record 1 at index 0 and follow its left child to index 1, recording 2. Its left child is at 2 × 1 + 1 = 3, so I record 4. This leaf has no children, and its sibling at index 4 is out of bounds. I return to the root and visit 3 at index 2. The output is [1, 2, 4, 3] because the entire left subtree precedes the right. If the tree is empty, index 0 fails the bounds check and I return [].',
    cost:
      'Each of n nodes is visited once in O(n) total time. A complete tree has logarithmic height, so recursion takes O(log n) extra space beyond the O(n) output.',
  },
  'breadth-first-search': {
    interview: 'For adjacency lists [[1], [2], []], find the shortest edge distances from node 0. Why mark a node when it enters the queue?',
    walkthrough:
      'I start with distances [0, -1, -1] and queue node 0. Visiting 0 sets the distance to 1 at node 1. Visiting 1 then assigns 2 to node 2. It has no neighbours, so I return [0, 1, 2]. First discovery is shortest because the queue processes nodes in increasing distance layers. Marking immediately prevents repeat visits. If the lists are [[], [0]], node 0 has no outgoing edge and the result is [0, -1].',
    cost:
      'For V vertices and E adjacency entries, initialization and traversal take O(V + E) worst-case time. The queue needs O(V) extra space besides the O(V) distance array returned.',
  },
  bitwise: {
    interview: 'Count the set bits of 13 by repeatedly taking n AND (n - 1). Which bit disappears each time, and how many iterations does zero need?',
    walkthrough:
      'I write 13 as 1101. AND with 1100 leaves 1100, then AND with 1011 leaves 1000, and AND with 0111 gives 0000. I return 3. Each operation clears the lowest set bit because subtraction flips it and the trailing zeros while keeping all higher bits. If the input is 0, the loop never runs and I return 0.',
    cost:
      'The loop runs once per set bit, at most O(log n) iterations as positive n grows. For the stated range below 2³¹ that is at most 31 iterations. The number and counter use O(1) extra space.',
  },
}
