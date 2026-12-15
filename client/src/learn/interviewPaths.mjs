// Original fictional practice. A company name groups exercises, not exam provenance.
export const practiceGuides = {
  'amazon-interview-preparation': [
    'Amazon interview preparation for freshers with a cache design case',
    'Walk through a flash sale, calculate database load and decide which product data can safely stay in a cache.',
    'sd-cache',
    [
      [
        'A popular product goes on sale',
        'Your shop serves 600 product lookups per second. A database can handle 90 of these reads per second alongside its other work. A teammate proposes putting everything in a cache. Ask whether the screen is showing a product description, a price quote or a confirmed order. Each has a different cost when it is stale.',
      ],
      [
        'Show the arithmetic',
        'If the cache serves 90% of the reads, 60 per second still reach the database. That leaves room for 30 more. At an 80% hit rate the database sees 120, exceeding the budget. State the assumptions behind that estimate. Each miss causes one read and the traffic is spread evenly over the second. An average can hide a burst.',
      ],
      [
        'Where can this design break?',
        'Imagine 40 visitors requesting the same uncached item in a few milliseconds. They could all trigger the same lookup. Let one request fetch the description and share that result with other waiting readers of the same public item. Bound the waiting time and decide what to display when the lookup fails.',
      ],
      [
        'Explain your decision aloud',
        '“I would cache product descriptions by item and language. At checkout I would confirm the current price and availability with the source of truth. During a promotion I would measure misses per second, the slowest requests and the number of failed checkouts.” If the cache is cold after a release, how would you protect the remaining database capacity?',
      ],
    ],
  ],
  'google-interview-preparation': [
    'Google interview preparation with a two-pointer coding exercise',
    'Find two different items that use an exact budget. Trace each pointer move and explain the proof before discussing time complexity.',
    'dsa-complexity',
    [
      [
        'Agree on the contract',
        'A sorted list of workshop durations contains 10, 15, 20, 35 and 50 minutes. Find two distinct workshops that fit exactly 45 minutes. Ask whether the caller wants indices, values or every possible pair. For this exercise return the first valid pair of indices that you find, counting from zero.',
      ],
      [
        'Trace the decisions',
        'Start with the first and last workshops. Their total is 60. The 50-minute workshop is too long even with the shortest option. Drop it. Now 10 plus 35 is exactly 45, so return indices 0 and 3. If the first sum were too small, move the left pointer instead.',
      ],
      [
        'Defend each discarded value',
        '“When the sum is too small, even the largest available partner cannot rescue the smallest duration. I can discard the smallest safely. When it is too large, even the smallest partner makes the largest too long.” This argument relies on the input order. Moving either pointer discards at least one candidate per comparison.',
      ],
      [
        'Catch a self-pairing bug',
        'Stop when the pointers meet. One workshop of 20 minutes cannot fill a 40-minute slot by itself. Two separate 20-minute workshops can. Test both examples and an empty schedule. The scan takes linear time and constant extra space on an already sorted list. If you need to sort first, account for that cost and retain original indices when required.',
      ],
    ],
  ],
  'microsoft-interview-preparation': [
    'Microsoft interview preparation with a link service design exercise',
    'Design editable short links for a campus event. Explain a redirect decision, a failure case and a release check.',
    'sd-shortener',
    [
      [
        'Begin with the person scanning the code',
        'A poster on campus links to a timetable. Organisers often change the venue after posters are printed. A student scanning an old poster must reach the newest schedule. Ask how long a change may take to appear and what students should see if an event is cancelled.',
      ],
      [
        'Model the simplest useful record',
        'Store a unique short code, the timetable address, the owning event and an active flag. Editing the timetable changes the destination while the printed code remains stable. On a lookup, distinguish an unknown code from a cancelled event. A cancelled page can offer the organiser’s next update time.',
      ],
      [
        'Talk through an editable redirect',
        '“I would use a temporary redirect and control caching so a previously visited link can pick up venue changes. I would scan the poster before and after an edit on the same phone. A fresh browser alone would miss an old cached destination.” Make separate checks for a working destination and a destination that is temporarily unavailable.',
      ],
      [
        'Plan the rehearsal',
        'Try a small event first. Record how many scans reach a working timetable and how long edits take to become visible. If an edit points to the wrong venue, restore the previous known destination and repeat the scan. A successful redirect alone does not tell you whether the user arrived at the right event.',
      ],
    ],
  ],
  'flipkart-interview-preparation': [
    'Flipkart interview preparation with a delayed checkout case',
    'Trace stock, order and screen states when a student store receives two requests for one notebook.',
    'sql-tx',
    [
      [
        'Draw the timeline',
        'At 10:00 Mira and Ali see one notebook available. Mira clicks first, but her request reaches the server after Ali’s. Ask which event establishes ownership. For this exercise the first successful reservation wins. Avoid promising an item simply because the browser displayed it.',
      ],
      [
        'State the invariant',
        '“At most one active order can own that unit. I would create the order and reserve the unit together. If the reservation fails, I must not leave a confirmed order behind.” Sketch what happens when the database accepts the reservation but creating the order fails. Both changes should be rolled back together.',
      ],
      [
        'Handle a delayed result',
        'Ali’s order commits but the phone loses its connection. Show a checking state while the app retrieves that order using the same request reference. If a customer retries with that reference, the service should be able to return the existing outcome. Mira needs a clear unavailable message and a way back to the basket.',
      ],
      [
        'Test what each shopper sees',
        'Start two test sessions with separate accounts. Confirm a single reservation, one confirmed order and no negative inventory. Delay the winning response and repeat the same request. Count the stored orders again. Explain how you would extend this design if reservations could expire before an order is complete.',
      ],
    ],
  ],
  'razorpay-interview-preparation': [
    'Razorpay interview preparation with a payment status API case',
    'Reason about a fictional campus fee receipt, duplicate requests and delayed status messages using a three-event timeline.',
    'ex-rest',
    [
      [
        'Start from the student’s question',
        'A student submits a library fee. The page shows a spinner and then times out. The interviewer asks whether to label the attempt failed. A timeout tells you that the browser lacks a timely response. You still need to discover what the service recorded.',
      ],
      [
        'Choose what a retry means',
        'Define a stable reference for one intended payment and associate it with the student, amount and fee request. Repeating that exact request with the same reference should recover the original outcome. If the amount changes under the same reference, ask the caller to resolve the conflict before continuing.',
      ],
      [
        'Trace three events',
        'Attempt A begins at 09:10. A completion message arrives at 09:11. At 09:12 an older processing message arrives late. Compare the event version for this attempt before changing the screen. In this exercise the older message cannot undo completion. If events do not carry ordering information, check the authoritative status.',
      ],
      [
        'Describe your verification',
        '“I would replay the completion message and confirm one receipt. I would delay the processing message and check that the receipt stays visible. I would then make a genuinely new fee request and ensure it gets a different reference.” Keep test values fictional. Real processors define their own event types and retry rules.',
      ],
    ],
  ],
  'swiggy-interview-preparation': [
    'Swiggy interview preparation with a live delivery tracking case',
    'Practise a React interview by diagnosing a stale delivery screen and testing reconnects, repeated events and order changes.',
    'react-effect',
    [
      [
        'Reproduce the symptom',
        'A student opens order A, switches to order B and briefly sees the courier position for A. Make an event log with the active order, event order and sequence number. Delay a response for A until the switch is complete. You now have a repeatable test rather than a report that the screen sometimes looks wrong.',
      ],
      [
        'Explain the handover',
        '“My subscription depends on the selected order. When it changes I clean up the old listener, clear the position and subscribe to the new order. I also check that any response still belongs to the active request before rendering it.” Cleanup helps prevent future updates but an old response may already be in flight.',
      ],
      [
        'Handle an event arriving twice',
        'Order B receives versions 7, 9, 9 and 8. If each event contains a complete snapshot with increasing versions, keep version 9. Ignore the duplicate and the older position. If each event contains only a change, skipping version 8 could lose information. Ask how to fetch a fresh snapshot when a gap appears.',
      ],
      [
        'Make a stale screen honest',
        'Show the time of the last confirmed update while reconnecting. Test a device going offline, then reconnect it after the delivery finishes. The first fresh snapshot should replace the old moving marker with the completed state. Explain when the subscription can stop and how you would check that no extra listeners remain.',
      ],
    ],
  ],
  'btech-interview-questions': [
    'BTech interview questions for freshers with a project viva example',
    'Explain a duplicate attendance bug, compare two data structures and answer a follow-up about memory in English or Hindi.',
    'dsa-hash',
    [
      [
        'What problem did your project solve?',
        'Suppose your department counts attendance by scanning a badge. The same badge can be scanned twice. The list reads 12, 34, 12, 56 and 34. A correct summary gives three attendees and two extra scans. Start by asking whether leaving the room and returning should count as a new visit.',
      ],
      [
        'Which structure would you choose?',
        '“For a distinct attendance total I could store the badge IDs in a set for each session. If the organiser needs the duplicate count per student, I would keep a map from badge ID to number of scans.” On the sample, badge 12 has two scans, 34 has two and 56 has one.',
      ],
      [
        'What happens when the input grows?',
        'For n events and k unique IDs, a well-behaved hash table takes expected linear time overall and space proportional to k. If the input is already sorted by badge and the task only needs totals, compare consecutive IDs while scanning. A single previous ID and running counters are enough. Sorting unsorted data adds work and may disturb the original timeline.',
      ],
      [
        'हिंदी में अपना जवाब समझाएँ',
        '“मैंने पहले तय किया कि एक सेशन में एक छात्र की हाज़िरी एक बार ही गिनी जाएगी। पाँच बार स्कैन होने पर भी तीन अलग छात्र थे। केवल संख्या चाहिए तो सेट काफ़ी है। हर छात्र के स्कैन का हिसाब चाहिए तो मैं मैप में उसकी गिनती रखूँगा।” अब बताइए कि अगले सेशन में पुराने रिकॉर्ड कैसे अलग रखेंगे।',
      ],
      [
        'What would you test?',
        'Repeat a badge in a different session and expect a second attendance entry across the two sessions. Try an unreadable badge and an empty session. Name one limitation you actually encountered in your project before using this example in a real interview.',
      ],
    ],
  ],
  'interview-answers-in-hindi': [
    'Interview questions in Hindi with English sample answers',
    'हिंदी में अपने अनुभव को समझें और अंग्रेज़ी में छोटे जवाब बोलकर देखें। Practise three common fresher interview questions with a campus example.',
    'self-introduction',
    [
      [
        'अपना परिचय कैसे दें?',
        '“मेरा नाम ईशा है। मैंने बीकॉम किया है। कॉलेज के मेले में मैंने रजिस्ट्रेशन की सूची संभाली। जब एक ही नाम दो बार दिखा, तो मैंने रसीदों के नंबर मिलाए और दोनों छात्रों की एंट्री सही रखी।” अपने नाम और असली काम के हिसाब से इसे बदलें।',
      ],
      [
        'Tell me about yourself',
        '“I’m Isha, a commerce graduate. I managed registrations for our college fair. Two students had the same name, so I matched their receipt numbers before finalising the list.” The English version keeps the decision and the evidence. You can shorten it further by naming one task instead of listing your subjects.',
      ],
      [
        'आपकी सबसे बड़ी गलती क्या थी?',
        '“मैंने पहले नाम के आधार पर दो एंट्री को एक मान लिया था। सूची भेजने से पहले मेरी साथी ने अलग-अलग रसीदों की ओर ध्यान दिलाया। मैंने दोनों एंट्री फिर से जाँचीं और आगे से हर रिकॉर्ड के साथ उसका रसीद नंबर भी मिलाया।” गलती के बाद जो तरीका बदला, उसे ज़रूर बताएं।',
      ],
      [
        'What did you learn from the mistake?',
        '“I nearly merged two different students because their names matched. A teammate noticed two receipt numbers. I checked both records and added a receipt check to our review.” Say who spotted the issue. That detail shows how you responded to feedback and keeps the credit accurate.',
      ],
      [
        'अगर सवाल समझ न आए तो क्या करें?',
        'पूरे सवाल को अंदाज़े से हल करने के बजाय जो हिस्सा साफ़ नहीं है, उस पर छोटा सवाल पूछें। उदाहरण के लिए, अगर कोई भीड़ के बारे में पूछ रहा है तो पहले तय करें कि उन्हें कुल पंजीकरण चाहिए या सच में आए हुए लोगों की संख्या।',
      ],
      [
        'Ask for clarification in English',
        '“Do you mean everyone who registered, or only the people who checked in?” Explain why it matters. A person who booked a ticket might never arrive. Now practise answering without reading. Keep the numbers and actions true to your own experience.',
      ],
    ],
  ],
}

export const practiceDrills = {
  'amazon-interview-preparation': [
    'Estimate database headroom',
    'A cache serves 85% of 600 reads each second. Each miss makes one database read. The budget is 90 reads per second.',
    'How much of that budget remains?',
    ['15 reads', 'None', '30 reads'],
    1,
    '15% of 600 is 90. The average already uses the whole budget. A burst of misses can exceed it.',
  ],
  'google-interview-preparation': [
    'Trace a discarded pointer',
    'Durations are 5, 12, 16 and 29. The target is 41. You compare 5 and 29 first.',
    'Which move preserves a possible solution?',
    ['Move the left pointer to 12', 'Discard 29', 'Return the pair'],
    0,
    'Even the largest duration cannot reach 41 with 5. Dropping 5 keeps the 12 and 29 solution available.',
  ],
  'microsoft-interview-preparation': [
    'Check a venue change',
    'A visitor scanned the same poster yesterday. Today the venue is different.',
    'Which test reveals whether a previously saved response is stale?',
    [
      'Only check the database',
      'Only open a new browser profile',
      'Scan again using yesterday’s browser',
    ],
    2,
    'Reusing the browser lets you observe its cached response. Compare that result with the newly stored destination.',
  ],
  'flipkart-interview-preparation': [
    'Confirm the winner',
    'A shopper times out after the server confirms their reservation. Another customer sees the item as sold.',
    'What should a retry do?',
    [
      'Use a fresh order each time',
      'Look up the existing outcome with the same request reference',
      'Release both orders',
    ],
    1,
    'The first request may already own the item. An idempotent retry recovers the outcome without allocating a second unit.',
  ],
  'razorpay-interview-preparation': [
    'Identify a repeated event',
    'A fee service sends completion event 17 twice for one attempt.',
    'What should the student see?',
    ['One receipt', 'Two receipts', 'A new pending attempt'],
    0,
    'Both messages describe one outcome. Check the stored event reference before writing or sending another receipt.',
  ],
  'swiggy-interview-preparation': [
    'Switch between orders',
    'An update for order A arrives while the screen is showing order B. A has the higher version.',
    'Which check should come first?',
    ['Compare the marker colour', 'Choose the higher version', 'Confirm the event belongs to B'],
    2,
    'Versions belong to individual orders. A high number on an unrelated order says nothing about the active order.',
  ],
  'btech-interview-questions': [
    'Choose an attendance key',
    'Badge 42 appears twice in session A and once in session B. Each student counts once per session.',
    'What key represents one attendance entry?',
    ['Badge alone', 'Session plus badge', 'Timestamp alone'],
    1,
    'One badge can attend two sessions. Combining the session and badge keeps the second valid attendance while collapsing the repeated scan in A.',
  ],
  'interview-answers-in-hindi': [
    'Choose the right denominator',
    'A fair has 85 registrations but 64 check-ins. The coordinator asks how many people attended.',
    'Which answer uses the right evidence?',
    ['64 check-ins', '85 registrations', '149 combined records'],
    0,
    'Check-ins provide attendance evidence. Registration measures intent. Mention any known gaps in the check-in process when presenting the count.',
  ],
}

export const practiceSources = {
  'amazon-interview-preparation': [
    ['Amazon students and graduates', 'https://www.amazon.jobs/content/en/career-programs/university'],
  ],
  'google-interview-preparation': [
    ['Google Careers for students', 'https://www.google.com/about/careers/applications/students/'],
  ],
  'microsoft-interview-preparation': [
    ['Microsoft Careers for students', 'https://careers.microsoft.com/v2/global/en/students'],
  ],
  'flipkart-interview-preparation': [['Flipkart Careers', 'https://www.flipkartcareers.com/']],
  'razorpay-interview-preparation': [['Razorpay Careers', 'https://razorpay.com/careers/']],
  'swiggy-interview-preparation': [['Swiggy Careers', 'https://careers.swiggy.in/']],
}

export const traces = {
  'amazon-interview-preparation': [
    '600 reads per second',
    '540 served from cache',
    '60 reach the database',
  ],
  'google-interview-preparation': ['10 + 50 = 60', 'Discard 50', '10 + 35 = 45'],
  'microsoft-interview-preparation': ['Poster QR', 'Stable short code', 'Current timetable'],
  'flipkart-interview-preparation': [
    'One notebook',
    'Ali reserves it',
    'Mira gets an unavailable message',
  ],
  'razorpay-interview-preparation': [
    '09:10 · Started',
    '09:11 · Completed',
    '09:12 · Stale event ignored',
  ],
  'swiggy-interview-preparation': ['Order B · v7', 'v9 replaces v7', 'v9 repeated and v8 ignored'],
  'btech-interview-questions': ['5 badge scans', '3 distinct badges', '2 extra scans'],
  'interview-answers-in-hindi': ['स्थिति · Context', 'मेरा काम · Action', 'नतीजा · Outcome'],
  'bca-interview-questions': ['Form fields', 'Server validation', 'Database record'],
  'bcom-excel-interview-questions': ['₹2,950 exported', '₹650 repeated', '₹2,300 after verification'],
  'mba-interview-questions': ['Confirm the baseline', 'Compare segments', 'Test one change'],
  'tcs-interview-questions': ['Check capacity', 'Reserve atomically', 'Verify one winning booking'],
  'infosys-interview-questions': ['Book title', 'Physical copy', 'Loan record'],
  'wipro-interview-preparation': ['Reproduce issue', 'Check saved record', 'Verify fix'],
  'accenture-interview-preparation': ['Invalid field', 'Explain the error', 'Offer a correction'],
  'cognizant-interview-preparation': ['Form input', 'Server checks', 'Saved application'],
  'capgemini-interview-preparation': [
    'Inspect both changes',
    'Agree on behaviour',
    'Run combined tests',
  ],
}
