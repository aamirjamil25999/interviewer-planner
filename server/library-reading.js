// This guide is part of the library index. Editor entries and community reports
// remain separate so that their publication and withdrawal rules stay intact.
export function libraryReading(hasPosts) {
  return `<h1>Interview preparation library</h1>
    <p class="library-intro">Pick a question and answer it aloud. Compare your reasoning with the worked example, then try the follow-up before opening the explanation. These <a href="/about">AI-assisted exercises</a> use fictional data. Use your own evidence in an interview.</p>
    <nav class="library-topics" aria-label="On this page">
      <a href="#projects">Projects</a>
      <a href="#sql">SQL</a>
      <a href="#excel">Excel</a>
      <a href="#testing">Software testing</a>
      ${hasPosts ? '<a href="#articles">Articles and questions</a>' : ''}
      <a href="#experiences">Interview experiences</a>
    </nav>

    <section class="library-lesson" id="projects">
      <h2>Did your project save water?</h2>
      <p>In the irrigation project from our viva practice, a pump kept switching on and off as the moisture reading hovered around a single threshold. The revised controller switched three times during a replay of the same readings. The original switched eight times. What result can you put on your CV?</p>
      <h3>Make the measurement clear</h3>
      <p>Try “I set separate moisture levels for starting and stopping the pump. When I replayed the sensor readings, the pump switched five fewer times. We still need to measure how much water it used.”</p>
      <p>Calling this a 62.5% water saving is tempting. The calculation, five divided by eight, measures the reduction in switching. A pump can stay on longer each time it starts.</p>
      <details>
        <summary>How would you test the water-saving claim?</summary>
        <p>Start two trials with the same soil, initial moisture and target range. Measure litres delivered over the same period and check the final moisture. A controller that delivers less water but leaves the soil too dry has missed the goal. Repeat with fresh trials before generalising.</p>
      </details>
      <p class="library-next"><a href="/team-credit-interview">Separate your contribution from the team’s work</a>. For a timed answer, open <a href="/project-viva-practice">project viva practice</a> and choose “Irrigation prototype”.</p>
    </section>

    <section class="library-lesson" id="sql">
      <h2>How many interviews has each applicant booked?</h2>
      <p>The SQL lab has five applicants. Asha booked HR and Tech, Farah booked Tech and Neel booked HR. Riya and Vikram have no bookings. Predict how many rows you should see if the report includes everyone.</p>
      <h3>Keep the applicants with zero bookings</h3>
      <pre><code>SELECT a.name, COUNT(i.applicant_id) AS bookings
FROM applicants AS a
LEFT JOIN interviews AS i
  ON i.applicant_id = a.id
GROUP BY a.id, a.name
ORDER BY a.id</code></pre>
      <p>The five rows in ID order are Asha 2, Riya 0, Farah 1, Vikram 0 and Neel 1. The four bookings add up even though Asha appears twice before grouping.</p>
      <p>With <code>COUNT(*)</code>, Riya and Vikram would each get 1. The left join keeps a row for each of them, with empty interview fields. Counting the matched ID skips those <code>NULL</code> values. Grouping by ID also keeps two applicants with the same name separate.</p>
      <details>
        <summary>How would you count only Tech bookings and still show everyone?</summary>
        <p>Add <code>AND i.round = 'Tech'</code> to the join condition. Asha and Farah each get 1. Everyone else gets 0. Putting that condition in <code>WHERE</code> drops the applicants without a matching Tech row, including Neel, who booked only HR.</p>
      </details>
      <p class="library-next"><a href="/sql-lab?exercise=7">Run exercise 7 in the SQL lab</a>, then <a href="/sql-latest-status">decide when to filter an applicant’s status history</a>. For a refresher, <a href="/sql-interview-questions-for-freshers">trace a join by hand</a>.</p>
    </section>

    <section class="library-lesson" id="excel">
      <h2>Why do two Excel reports disagree by ₹6,250?</h2>
      <p>In the practice invoice sheet, Pune has three open invoices. ₹9,750 is three days late, ₹6,250 is zero days late and ₹13,000 is eight days late. One report shows ₹22,750 outstanding. The other shows ₹29,000. Which number should go to the collections team?</p>
      <h3>Ask what the team needs to do</h3>
      <p>For overdue reminders, add ₹9,750 and ₹13,000 to get ₹22,750. For the full unpaid balance, include the ₹6,250 invoice as well. Zero days late tells you nothing about whether that invoice has been paid.</p>
      <p>In the sample sheet, B holds the city, C the payment status, D the amount and E the days late. The formula for the full Pune balance is <code>=SUMIFS(D2:D7,B2:B7,"Pune",C2:C7,"Open")</code>. Check the filtered invoice IDs before changing either report.</p>
      <details>
        <summary>How would you check a formula for overdue reminders?</summary>
        <p>Add <code>E2:E7,"&gt;0"</code> as the last criteria pair inside <code>SUMIFS</code>. Change only the open ₹6,250 invoice from zero to one day late in a copy of the sheet. The reminder total should rise to ₹29,000 while the unpaid total stays fixed.</p>
      </details>
      <p class="library-next"><a href="/excel-interview-practice?case=2">Try the Pune receivables worksheet</a> or <a href="/reconcile-invoice-totals">find the mismatch when two totals agree</a>.</p>
    </section>

    <section class="library-lesson" id="testing">
      <h2>Is a late confirmation a bug?</h2>
      <p>An application must reach the server before 5 pm IST. The server accepts it at 4:59:59 pm. The student sees a receipt at 5:00:02 pm. Would you file a defect?</p>
      <h3>Test the event that decides eligibility</h3>
      <p>The application arrived in time. The receipt alone cannot tell you when the server received the form. A test that checks only the time on the student’s screen could flag a correct acceptance as a failure.</p>
      <p>Use a controlled clock and a fresh test application for each run. At 4:59:59 pm expect one saved application and a receipt. Exactly at 5 pm and one second later, expect a closed message and no new record. The middle test catches a rule that accidentally includes the cutoff.</p>
      <details>
        <summary>What if the student refreshes after the deadline?</summary>
        <p>Reopen the accepted application and compare its reference with the original receipt. The student should still see the same record. If the screen says “closed”, check the saved record before reporting data loss. The page may be hiding an existing receipt.</p>
      </details>
      <p class="library-next"><a href="/test-date-boundaries">Test a delayed submission</a> and <a href="/manual-testing-bug-report-example">write a reproducible bug report</a>.</p>
    </section>

    <h2>Review your answer</h2>
    <p>Underline the sentence that proves your claim. Ask a friend to change one detail in the question and try again. If your answer stays the same, explain why. Use the <a href="/mock-interview-review">mock interview review</a> to compare two attempts, <a href="/self-introduction-for-interview">prepare your introduction</a> or <a href="/interview-readiness">check what to practise next</a>.</p>`
}
