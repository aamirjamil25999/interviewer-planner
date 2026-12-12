// Fictional student stories. Keep the same facts in the short and long versions.
export const rehearsalExamples = {
  'self-introduction-practice': [
    [
      'BCom · Accounts trainee',
      'Introduce yourself to the accounts team. Connect a college responsibility to a skill the role needs.',
      'I’m Riya, a final-year BCom student. I kept the expense sheet for our college festival. When two receipts looked identical, I checked the invoice numbers and found a duplicate entry. I enjoy tracing differences like that, and I’d like to start in accounts payable.',
      'I’m Riya, a final-year BCom student applying for the accounts trainee role. Last term I maintained our festival expense sheet. The closing balance looked wrong, so I compared the entries with the receipts. Two entries had the same amount and vendor. I checked the invoice numbers with the treasurer before removing the duplicate. That brought the total back in line with the receipts. I then added a column for invoice numbers so we could catch repeats during entry. I enjoy careful reconciliation and would like to learn how your accounts payable team checks invoices before a payment run.',
    ],
    [
      'BCA · Web developer',
      'Give the web team an introduction that shows how you build and test something for a user.',
      'I’m Aman, a BCA student who enjoys frontend work. I built the registration form for our coding club. A classmate showed me how easy it was to miss an error on a phone. I moved the message next to the field and want to build clearer interfaces as a junior developer.',
      'I’m Aman, a final-year BCA student interested in frontend development. I built the registration form for our coding club using HTML, CSS and JavaScript. During a trial, a classmate kept tapping Submit because the error appeared above the visible part of the screen. I placed the message beside the missing field and moved focus there. I asked her to try again on the same phone. This time she corrected the entry without help. That was one informal test, so I’d like to try more devices. I’m looking for a junior role where I can learn accessible design through regular user feedback.',
    ],
    [
      'Final-year engineering · Graduate trainee',
      'Introduce yourself through a practical engineering task. Point out one thing you personally verified.',
      'I’m Isha, a final-year mechanical engineering student. On our assembly project I designed a small jig to hold a bracket during drilling. I checked the hole spacing on scrap pieces before we used it on the final part. I’m applying for a manufacturing trainee role to learn more about process quality.',
      'I’m Isha, a final-year mechanical engineering student with an interest in manufacturing. Our team had trouble keeping the holes on a bracket evenly spaced. My responsibility was to design a jig that held the part in the same position each time. I sketched two layouts, picked the one we could make in the workshop and checked the spacing on five scrap pieces against the drawing. One piece fell outside tolerance, so I adjusted the stop and ran another trial. I enjoyed connecting a drawing to something we could measure. I’d like to develop that skill in a manufacturing trainee role.',
    ],
  ],
  'project-viva-practice': [
    [
      'BCom · Inventory study',
      'Defend the method you used to investigate missing stock at a student shop. What did the evidence establish?',
      'Our campus shop had a gap between recorded and actual stock. I compared receipts, sales and closing counts for ten fast-selling items. We had one week, so I sampled those items instead of the entire shop. I found two returns recorded as sales and checked them against the return slips.',
      'The campus shop wanted to understand why its closing stock differed from its records. We had one week and paper receipts, so I chose ten frequently sold items instead of attempting a full audit. I calculated expected stock from the opening count, purchases, sales and returns. Then I compared it with a physical count taken at closing. Two entries looked unusual. Checking the signed slips showed that returns had been entered as sales. Correcting them explained part of the difference. Since I sampled only popular items, I could not estimate the error rate for the whole shop. I would sample slower items next.',
    ],
    [
      'BCA · Lab booking app',
      'Explain your part in a team project. Why did you choose that design, and how did you test a failure case?',
      'Our lab booking app sometimes assigned one slot to two students. I added a database rule that allows one booking per computer and time slot. We used fixed periods, so I chose a simple rule. In a test with two simultaneous requests, one succeeded and the other received a conflict message.',
      'Students could submit two bookings for the same lab computer before the timetable refreshed. I owned the booking endpoint. Disabling the button would help one user, but two devices could still send requests. Since the lab uses fixed periods, I made the computer, date and period a unique combination in the database. When a second request hit that rule, the endpoint suggested a different slot. I sent two requests together and checked both responses and the saved rows. Only one row remained. This test covered a fixed slot. If the lab allowed arbitrary start and end times, I would need a separate overlap check.',
    ],
    [
      'Final-year engineering · Irrigation prototype',
      'Defend a design decision in your prototype. Explain a constraint, a measurement and what remains uncertain.',
      'Our irrigation prototype kept switching the pump on and off near one moisture threshold. I used separate start and stop thresholds because we already had a sensor and no budget for another one. During a bench trial I counted fewer switches, but we still need to test other soil types.',
      'Our team built an irrigation controller for a campus garden. I handled the pump control logic. Small changes in the sensor reading made the pump switch repeatedly near the threshold. We had no budget for another sensor. I compared a fixed delay with separate start and stop thresholds. I chose the thresholds because a fixed delay could hide a sudden change in moisture. I replayed the same sensor readings through both the original and revised logic. The switch count fell from eight to three in that trace. That tells us about switching, not water savings. I would measure actual water use across different soils before claiming efficiency.',
    ],
  ],
}

export const rehearsalCues = {
  'self-introduction-practice': [
    [
      'Background',
      'Did I introduce my course and current stage in one sentence?',
      'Try “I’m a final-year student in …” and move straight to relevant experience.',
    ],
    [
      'Contribution',
      'Did I name something I personally did?',
      'Replace “We worked on a project” with one task you owned.',
    ],
    [
      'Evidence',
      'Did I give a result I can explain?',
      'Describe a check you performed or what a user did next. A number is optional.',
    ],
    [
      'Role fit',
      'Did I connect the experience to this role?',
      'End with one responsibility you want to take on in this job.',
    ],
  ],
  'project-viva-practice': [
    [
      'Problem',
      'Did I say who faced the problem and what went wrong?',
      'Start with a user and a specific failure or unmet need.',
    ],
    [
      'Decision',
      'Did I explain my own choice and an alternative?',
      'Name the option you rejected and the reason for your choice.',
    ],
    [
      'Constraint',
      'Did I state a limit that affected the design?',
      'Name a real limit such as available time, data, equipment or budget.',
    ],
    [
      'Evidence',
      'Did I describe how I checked the result?',
      'Give the test input, the expected result and what you observed.',
    ],
    [
      'Limitation',
      'Did I say what my result cannot establish?',
      'Name one case you have not tried and how you would test it next.',
    ],
  ],
}

export const followUps = {
  'self-introduction-practice': [
    ['Experience', 'Which specific task would a teammate say you handled?'],
    ['Evidence', 'How could you show a reviewer the difference your work made?'],
    [
      'Role fit',
      'Which task in this job builds on that experience, and what would you still need to learn?',
    ],
  ],
  'project-viva-practice': [
    [
      'Decision',
      'Which alternative did you reject, and what trade-off made you choose your approach?',
    ],
    [
      'Constraint',
      'If the tightest limit on your project disappeared, what would you change first?',
    ],
    [
      'Evidence',
      'Walk me through one trial. What did you expect, what happened and what is still uncertain?',
    ],
  ],
}

export function remainingSeconds(deadline, now) {
  return Math.max(0, Math.ceil((deadline - now) / 1000))
}

export function wordCount(text) {
  return text.trim().split(/\s+/).filter(Boolean).length
}

export function compareCues(cues, before, after) {
  return {
    added: cues
      .filter(([label]) => !before.includes(label) && after.includes(label))
      .map(([label]) => label),
    revisit: cues
      .filter(([label]) => before.includes(label) && !after.includes(label))
      .map(([label]) => label),
    next:
      cues.find(([label]) => !after.includes(label))?.[2] ||
      'Try the same answer without your notes. Keep only details you can defend.',
  }
}
