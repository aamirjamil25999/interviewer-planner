// Independent practice written around each pack's theme. The order matches the three aptitude rounds.
// Each item is [question, options, zero-based answer, explanation].
export const companyDrills = {
  tcs: [
    [
      'A campus database has 840 student records. Three eighths belong to final-year students. How many belong to other years?',
      ['315', '420', '525'],
      2,
      'Five eighths remain. One eighth is 105, so five eighths is 525.',
    ],
    [
      'Only registered teams can present a project. Team Blue registered. Must it have presented?',
      ['Yes', 'Cannot tell', 'No, it could not present'],
      1,
      'Registration is a requirement for presenting. A registered team could still miss its slot.',
    ],
    [
      '“Submit the abstract no later than Friday.” Which is the last permitted day?',
      ['Friday', 'Thursday', 'Saturday'],
      0,
      'No later than includes the named day. Before Friday would exclude it.',
    ],
  ],
  infosys: [
    [
      'A library records 45 loans in three hours. At this rate, how long will 120 loans take?',
      ['6 hours', '8 hours', '9 hours'],
      1,
      'The rate is 15 loans per hour. Divide 120 by 15.',
    ],
    [
      'A copy can have only one active loan. Dev has it until he returns it at noon. Which new loan is possible that day?',
      ['Starts at 10 am', 'Starts at 11 am', 'Starts at 1 pm'],
      2,
      'Only the afternoon loan begins after the previous loan has ended.',
    ],
    [
      'Choose the missing verb. “Each of the borrowed books ___ a separate return date.”',
      ['has', 'have', 'are having'],
      0,
      'Each is the singular subject. The plural noun books sits inside a modifying phrase.',
    ],
  ],
  wipro: [
    [
      'A tester runs 160 cases. Twelve fail and eight are blocked. What percentage passed if every remaining case passed?',
      ['87.5%', '92.5%', '95%'],
      0,
      'There are 140 passes out of 160. Multiply 140/160 by 100.',
    ],
    [
      'A failure occurs only on mobile. A test failed, but its device was not logged. What follows from the rule?',
      ['Every mobile test fails', 'The device was mobile', 'The device was a desktop'],
      1,
      'A failure implies mobile. Being on mobile alone does not imply failure.',
    ],
    [
      'Which report separates observation from an unverified cause?',
      [
        'The server is certainly broken.',
        'The developer forgot the fix.',
        'After I tap Sign in, the page stays blank.',
      ],
      2,
      'The last option identifies an action and the visible result without guessing at the cause.',
    ],
  ],
  accenture: [
    [
      'A 60-hour client project reserves 20% for review. The remaining hours are split equally among four forms. How many hours per form?',
      ['10', '12', '15'],
      1,
      'Review takes 12 hours. Divide the remaining 48 hours by four forms.',
    ],
    [
      'A form can ship only after both translation and accessibility review. Translation finished today. Review starts tomorrow. Can it ship today?',
      ['No', 'Yes', 'Only if translation took one day'],
      0,
      'Both approvals are necessary. Accessibility review has not yet happened.',
    ],
    [
      'A client asks for a “fast” form. Which revision makes that requirement measurable?',
      [
        'A very quick form',
        'A form that feels modern',
        'A form that opens within two seconds on the agreed test device',
      ],
      2,
      'A time limit and a specified device give the team a repeatable check.',
    ],
  ],
  cognizant: [
    [
      'A form receives 500 submissions. Ten percent fail validation. Of those that pass, one fifth need manual review. How many need review?',
      ['100', '90', '50'],
      1,
      'After validation, 450 remain. The review fraction applies to those 450.',
    ],
    [
      'An application accepts ages from 18 through 25 inclusive. Which pair tests the largest valid age and the first invalid age above it?',
      ['24 and 25', '17 and 18', '25 and 26'],
      2,
      'The upper boundary is 25. The next whole number, 26, falls outside the range.',
    ],
    [
      'Which message tells a user exactly how to fix a date entry?',
      ['Enter the date as DD/MM/YYYY.', 'The value is invalid.', 'Submission was unsuccessful.'],
      0,
      'The first message specifies the required input format. The others only announce failure.',
    ],
  ],
  capgemini: [
    [
      'A team reviews 18 changes in 90 minutes at a constant rate. How many more minutes will six further changes need?',
      ['30', '45', '60'],
      0,
      'Each change takes five minutes on average. Six changes need 30 minutes.',
    ],
    [
      'A review follows the draft. A revision follows the review. Approval follows the revision. Which step comes immediately before approval in this four-step sequence?',
      ['Draft', 'Review', 'Revision'],
      2,
      'The order is draft, review, revision, approval.',
    ],
    [
      'Choose the sentence with parallel verb forms.',
      [
        'We plan, testing and release.',
        'We plan, test and release.',
        'We planned, test and releasing.',
      ],
      1,
      'All three verbs in the second sentence have the same form and agree with we.',
    ],
  ],
  amazon: [
    [
      'A catalogue serves 2,400 lookups per minute. A cache answers 85%. How many lookups per second reach the database if every miss needs one lookup?',
      ['360', '34', '6'],
      2,
      'The remaining 15% is 360 lookups per minute. Divide by 60 for the per-second rate.',
    ],
    [
      'A two-slot cache starts empty and keeps the two most recently used distinct items. Requests arrive for A, B, A, C. Which item is evicted when C arrives?',
      ['B', 'A', 'C'],
      0,
      'The second access to A makes it more recent than B, so B is removed.',
    ],
    [
      'Which update names both the owner and the next checkpoint?',
      [
        'Recovery work is underway.',
        'Mira will report recovery progress at noon.',
        'The team expects a quick fix.',
      ],
      1,
      'The second sentence specifies who will report and when to expect the update.',
    ],
  ],
  google: [
    [
      'A search starts with 128 possible values and halves the candidate count at each step. How many halvings leave one candidate?',
      ['6', '7', '8'],
      1,
      'The successive sizes are 64, 32, 16, 8, 4, 2 and 1.',
    ],
    [
      'A pointer moves only to the right, starting at index 3. Which sequence is impossible?',
      ['3, 4, 7', '3, 5, 6', '3, 6, 5'],
      2,
      'Moving from 6 to 5 breaks the rule that the pointer can only move right.',
    ],
    [
      '“The loop runs at most eight times.” Which statement has the same meaning?',
      [
        'It never runs more than eight times.',
        'It always runs exactly eight times.',
        'It runs at least eight times.',
      ],
      0,
      'At most gives an upper bound. The loop can also run fewer times.',
    ],
  ],
  microsoft: [
    [
      'A feature is enabled for 5% of 8,000 users, then expanded to 20% of the same population. How many additional users receive it?',
      ['1,200', '1,600', '400'],
      0,
      'Coverage rises by 15 percentage points. Multiply 8,000 by 0.15.',
    ],
    [
      'A link service uses two-character codes. The first character is A or B and the second is 1, 2 or 3. If A2 is reserved, how many codes remain?',
      ['4', '5', '6'],
      1,
      'The two sets yield six possible pairs. Remove the reserved pair.',
    ],
    [
      'A release note says “The update may require a restart.” What can the reader infer?',
      ['A restart is mandatory.', 'A restart is impossible.', 'A restart is possible.'],
      2,
      'May expresses possibility. The note leaves open whether a specific user needs to restart.',
    ],
  ],
  flipkart: [
    [
      'A cart worth ₹1,500 gets a 10% discount, followed by a ₹100 voucher. What is the final amount before fees?',
      ['₹1,260', '₹1,350', '₹1,250'],
      2,
      'Deduct ₹150 first, then subtract the ₹100 voucher from ₹1,350.',
    ],
    [
      'One item is left. Orders P and Q both request it. The rule awards it to the first confirmed reservation. Q confirms before P. Who gets it?',
      ['P', 'Q', 'Both'],
      1,
      'Confirmation order controls allocation. Only Q has the first confirmed reservation.',
    ],
    [
      '“Your order is pending confirmation.” Which rewrite preserves the meaning?',
      [
        'We are waiting for your order to be confirmed.',
        'Your order has been cancelled.',
        'Your order has been dispatched.',
      ],
      0,
      'Pending means that confirmation has yet to be received. It does not establish cancellation or dispatch.',
    ],
  ],
  razorpay: [
    [
      'A sample ledger shows five receipts of ₹240 each and one refund of ₹160. What is the net amount?',
      ['₹1,200', '₹1,040', '₹1,360'],
      1,
      'Five receipts total ₹1,200. Subtract the refund once.',
    ],
    [
      'A system counts only the first message for each payment ID. The sequence is X, Y, X, Z, Y. How many messages are counted?',
      ['3', '4', '5'],
      0,
      'There are three distinct IDs. The second X and the second Y repeat IDs already counted.',
    ],
    [
      'A payment has no final status yet. Which message accurately reflects that uncertainty?',
      ['Payment failed.', 'Payment completed.', 'We are checking the payment status.'],
      2,
      'Checking describes an ongoing step while the outcome remains unknown.',
    ],
  ],
  swiggy: [
    [
      'An order leaves at 7:42 pm. The route takes 23 minutes and a stop adds eight minutes. When does it arrive?',
      ['8:05 pm', '8:10 pm', '8:13 pm'],
      2,
      'Add 31 minutes to 7:42 pm. Eighteen minutes reach 8 pm and 13 remain.',
    ],
    [
      'A tracker keeps the update with the highest sequence number. Updates arrive in order 10, 12, 11. Which number stays visible?',
      ['12', '11', '10'],
      0,
      'The update numbered 11 arrived last, but 12 is the highest sequence number.',
    ],
    [
      '“The rider is approaching the pickup point.” Which phrase means the same thing?',
      [
        'Leaving the pickup point',
        'Getting closer to the pickup point',
        'Waiting at the delivery address',
      ],
      1,
      'Approaching describes movement towards a place. It does not imply arrival.',
    ],
  ],
}

export function placementItems(shared, companyId, round) {
  const common = shared[round]
  if (!common) return undefined
  const extra = companyDrills[companyId]?.[round]
  return extra ? [...common, extra] : common
}
