// [prompt, SQLite SELECT, teaching note, optional list of relevant tables].
const students = ['students']
const attempts = ['attempts']
const orders = ['orders']
const offers = ['offers']
const shop = ['orders', 'customers', 'lines', 'products']
const campus = ['students', 'attempts', 'offers']

export const sqlGroups = [
  [
    'Text and NULLs',
    students,
    [
      [
        'Print each student ID and first name in ID order. Every name contains a space.',
        "SELECT id, substr(name,1,instr(name,' ')-1) AS first_name FROM students ORDER BY id",
        'SQLite positions begin at 1. Stop one character before the first space.',
      ],
      [
        'Return full names and initials such as AR for Asha Rai, in alphabetical order by full name.',
        "SELECT name, substr(name,1,1)||substr(name,instr(name,' ')+1,1) AS initials FROM students ORDER BY name",
        'Concatenate the first character and the character immediately after the space.',
      ],
      [
        'Build a mailing list of non-null addresses in lowercase, sorted by the lowercase address.',
        'SELECT lower(email) AS address FROM students WHERE email IS NOT NULL ORDER BY address',
        'Normalise case before ordering so an uppercase address gets its proper place.',
      ],
      [
        'Show names of students missing either an email or a city, but not both. Order by ID.',
        'SELECT name FROM students WHERE (email IS NULL) <> (city IS NULL) ORDER BY id',
        'The two missing-value tests must have different truth values.',
      ],
      [
        'Count addresses per email domain. Skip missing emails and show domain then count, largest count first.',
        "SELECT substr(email,instr(email,'@')+1) AS domain, count(*) AS addresses FROM students WHERE email IS NOT NULL GROUP BY domain ORDER BY addresses DESC, domain",
        'Extract the part after @ before grouping. A missing address should not create an extra group.',
      ],
      [
        'Show ID and city in ID order. Use Unknown when the city is missing.',
        "SELECT id, coalesce(city,'Unknown') AS location FROM students ORDER BY id",
        'COALESCE uses the first non-null argument, leaving real city names unchanged.',
      ],
      [
        'Find students with exactly four letters in their first name. Return their full names in ID order.',
        "SELECT name FROM students WHERE name LIKE '____ %' ORDER BY id",
        'One underscore matches one character. The space separates the first name from the surname.',
      ],
      [
        'Return each known city and its number of missing email addresses, including zero counts. Sort by city.',
        'SELECT city, count(*)-count(email) AS missing FROM students WHERE city IS NOT NULL GROUP BY city ORDER BY city',
        'COUNT(*) includes every row, while COUNT(email) skips NULL values.',
      ],
      [
        'Return the full names of students whose surname begins with R, sorted by surname.',
        "SELECT name FROM students WHERE name LIKE '% R%' ORDER BY substr(name,instr(name,' ')+1)",
        'Match the space before the surname and sort on the extracted surname instead of the full name.',
      ],
      [
        'Show each student ID and a contact method. Prefer Email when available, then Mentor when mentor_id exists, otherwise Desk. Order by ID.',
        "SELECT id, CASE WHEN email IS NOT NULL THEN 'Email' WHEN mentor_id IS NOT NULL THEN 'Mentor' ELSE 'Desk' END AS contact FROM students ORDER BY id",
        'CASE stops at the first true condition, so put the preferred channel first.',
      ],
    ],
  ],
  [
    'Dates and activity',
    attempts,
    [
      [
        'Return attempt ID and date for January 2026 attempts, earliest first and then lowest ID.',
        "SELECT id, taken FROM attempts WHERE taken >= '2026-01-01' AND taken < '2026-02-01' ORDER BY taken,id",
        'ISO dates sort chronologically. A half-open interval excludes the next month.',
      ],
      [
        'List each active date and its number of different students, earliest first.',
        'SELECT taken,count(DISTINCT student_id) AS active FROM attempts GROUP BY taken ORDER BY taken',
        'A student could try several topics on one date. Count distinct people rather than attempts.',
      ],
      [
        'Return the month in YYYY-MM format and total practice minutes, earliest month first.',
        "SELECT strftime('%Y-%m', taken) AS month, sum(minutes) AS total FROM attempts GROUP BY month ORDER BY month",
        'Keep both year and month to avoid merging January across different years.',
      ],
      [
        'Return each active student ID and the whole days between their first and last attempts. Include single attempts as zero. Order by student ID.',
        'SELECT student_id, CAST(julianday(max(taken))-julianday(min(taken)) AS INTEGER) AS span FROM attempts GROUP BY student_id ORDER BY student_id',
        'Julian day numbers let you subtract dates even when they cross a month boundary.',
      ],
      [
        'List weekend attempt IDs in ascending order. Treat Saturday and Sunday as weekends.',
        "SELECT id FROM attempts WHERE strftime('%w',taken) IN ('0','6') ORDER BY id",
        'SQLite numbers Sunday as 0 and returns weekday codes as text.',
      ],
      [
        'For each student with attempts, show student ID and their next review date, seven days after their most recent attempt. Sort by review date, then ID.',
        "SELECT student_id,date(max(taken),'+7 days') AS review_day FROM attempts GROUP BY student_id ORDER BY review_day,student_id",
        'Apply the date modifier to the most recent date in each group.',
      ],
      [
        'Which dates had both Java and SQL attempts? Return dates only, earliest first.',
        "SELECT taken FROM attempts WHERE topic IN ('Java','SQL') GROUP BY taken HAVING count(DISTINCT topic)=2 ORDER BY taken",
        'Repeated attempts in one subject do not prove that both subjects were attempted.',
      ],
      [
        'For each topic, find the first date anyone scored at least 85. Return topic and date, sorted by topic.',
        'SELECT topic,min(taken) AS first_day FROM attempts WHERE points>=85 GROUP BY topic ORDER BY topic',
        'Filter qualifying attempts before computing the earliest date.',
      ],
      [
        'On 2026-02-14, which active students have gone at least seven days without practice? Show their IDs and last attempt dates in ID order.',
        "SELECT student_id,max(taken) AS last_attempt FROM attempts GROUP BY student_id HAVING max(taken)<=date('2026-02-14','-7 days') ORDER BY student_id",
        'Check the latest attempt, since even active students can have much older attempts.',
      ],
      [
        'Return the busiest date by total study minutes, plus its minutes. Break ties by choosing the earliest date.',
        'SELECT taken,sum(minutes) AS total FROM attempts GROUP BY taken ORDER BY total DESC,taken LIMIT 1',
        'Rank dates by the sum of minutes, not the count of attempts.',
      ],
    ],
  ],
  [
    'Grouping and totals',
    orders,
    [
      [
        'Show status, number of orders and total amount per status, sorted by status.',
        'SELECT status,count(*) AS orders_count,sum(amount) AS total FROM orders GROUP BY status ORDER BY status',
        'Separate paid, pending and cancelled orders before adding amounts.',
      ],
      [
        'Which customers have more than one paid order? Show customer ID and paid order count in ID order.',
        "SELECT customer_id,count(*) AS paid_count FROM orders WHERE status='paid' GROUP BY customer_id HAVING count(*)>1 ORDER BY customer_id",
        'WHERE selects paid rows. HAVING checks the size of each remaining group.',
      ],
      [
        'Show the minimum, maximum and average paid order value in a single row. Round the average to two decimal places.',
        "SELECT min(amount),max(amount),round(avg(amount),2) FROM orders WHERE status='paid'",
        'Omit GROUP BY to compute one summary across all qualifying orders.',
      ],
      [
        'Identify repeated paid order amounts. Show the amount and frequency sorted by amount.',
        "SELECT amount,count(*) AS frequency FROM orders WHERE status='paid' GROUP BY amount HAVING count(*)>1 ORDER BY amount",
        'Use the monetary value as the grouping key to find duplicates.',
      ],
      [
        'For each customer who placed an order, show ID followed by total paid and total pending amounts. Use zero for missing statuses and order by ID.',
        "SELECT customer_id,sum(CASE WHEN status='paid' THEN amount ELSE 0 END) AS paid,sum(CASE WHEN status='pending' THEN amount ELSE 0 END) AS pending FROM orders GROUP BY customer_id ORDER BY customer_id",
        'Conditional sums preserve a customer whose only order was cancelled.',
      ],
      [
        'Find customers whose paid orders total at least 700. Return ID and paid total, highest spend first and then lowest ID.',
        "SELECT customer_id,sum(amount) AS spend FROM orders WHERE status='paid' GROUP BY customer_id HAVING sum(amount)>=700 ORDER BY spend DESC,customer_id",
        'Test the group total against the threshold. A customer may reach it with several smaller orders.',
      ],
      [
        'Return the percentage of orders cancelled, rounded to one decimal place, as one number.',
        "SELECT round(100.0*sum(status='cancelled')/count(*),1) AS cancellation_pct FROM orders",
        'In SQLite a true comparison contributes 1. Use a decimal numerator to avoid integer truncation.',
      ],
      [
        'Group orders by month (YYYY-MM) and status. Show month, status and order count ordered by month then status.',
        'SELECT substr(placed,1,7) AS month,status,count(*) AS total FROM orders GROUP BY month,status ORDER BY month,status',
        'Group by the combination to preserve one row for each observed status in each month.',
      ],
      [
        'List dates with paid revenue above 500. Show the date, revenue and number of paying customers, in date order.',
        "SELECT placed,sum(amount) AS revenue,count(DISTINCT customer_id) AS buyers FROM orders WHERE status='paid' GROUP BY placed HAVING sum(amount)>500 ORDER BY placed",
        'The revenue calculation counts each purchase. The customer count should count each buyer once.',
      ],
      [
        'For every customer who bought something, show customer ID and the gap between their largest and smallest paid orders. Order by gap descending then ID.',
        "SELECT customer_id,max(amount)-min(amount) AS spread FROM orders WHERE status='paid' GROUP BY customer_id ORDER BY spread DESC,customer_id",
        'One paid order gives the same minimum and maximum, so its spread is zero.',
      ],
    ],
  ],
  [
    'Joins and missing rows',
    shop,
    [
      [
        'Show paid order IDs with customer name and amount, in order ID sequence.',
        "SELECT o.id,c.name,o.amount FROM orders o JOIN customers c ON c.id=o.customer_id WHERE o.status='paid' ORDER BY o.id",
        'Qualify the ID column because the tables have different keys named id.',
        ['orders', 'customers'],
      ],
      [
        'List customers who have never placed any order. Return their names alphabetically.',
        'SELECT c.name FROM customers c LEFT JOIN orders o ON c.id=o.customer_id WHERE o.id IS NULL ORDER BY c.name',
        'Keep every customer first, then retain rows where the order key is missing.',
        ['customers', 'orders'],
      ],
      [
        'Return each product and units ordered across all statuses. Include unsold products as zero and order by product ID.',
        'SELECT p.product,coalesce(sum(l.qty),0) AS units FROM products p LEFT JOIN lines l ON p.id=l.product_id GROUP BY p.id,p.product ORDER BY p.id',
        'An unmatched product has a NULL sum. Convert it to 0 after aggregation.',
        ['products', 'lines'],
      ],
      [
        'For order 102 show product, unit price, quantity and line total in product ID order.',
        'SELECT p.product,p.price,l.qty,p.price*l.qty AS total FROM lines l JOIN products p ON p.id=l.product_id WHERE l.order_id=102 ORDER BY p.id',
        'The order ID identifies the basket. The product ID identifies the price to multiply by quantity.',
        ['lines', 'products'],
      ],
      [
        'Return every customer name with paid order count, including customers with no payments. Order by customer ID.',
        "SELECT c.name,count(o.id) AS paid FROM customers c LEFT JOIN orders o ON c.id=o.customer_id AND o.status='paid' GROUP BY c.id,c.name ORDER BY c.id",
        'Use the ON clause for the status condition so customers with no paid orders stay in the output.',
        ['customers', 'orders'],
      ],
      [
        'Show city and total paid revenue for cities with sales. Order by revenue descending, then city.',
        "SELECT c.city,sum(o.amount) AS revenue FROM orders o JOIN customers c ON c.id=o.customer_id WHERE o.status='paid' GROUP BY c.city ORDER BY revenue DESC,c.city",
        'An order already contains the full amount. Joining individual lines here would multiply that amount.',
        ['orders', 'customers'],
      ],
      [
        'Which paid orders contain more than one distinct product? Return order ID and product count ordered by ID.',
        "SELECT o.id,count(DISTINCT l.product_id) AS items FROM orders o JOIN lines l ON l.order_id=o.id WHERE o.status='paid' GROUP BY o.id HAVING count(DISTINCT l.product_id)>1 ORDER BY o.id",
        'A quantity of two can mean two copies of a single product. Count product IDs.',
        ['orders', 'lines'],
      ],
      [
        'List names of customers who paid for at least one Mouse. Show each name once in alphabetical order.',
        "SELECT DISTINCT c.name FROM customers c JOIN orders o ON o.customer_id=c.id JOIN lines l ON l.order_id=o.id JOIN products p ON p.id=l.product_id WHERE p.product='Mouse' AND o.status='paid' ORDER BY c.name",
        'Follow the path from customer to order to line to product. A pending order does not count.',
      ],
      [
        'Show category and units sold on paid orders, sorted by category.',
        "SELECT p.category,sum(l.qty) AS sold FROM products p JOIN lines l ON l.product_id=p.id JOIN orders o ON o.id=l.order_id WHERE o.status='paid' GROUP BY p.category ORDER BY p.category",
        'Quantities live on order lines and payment state lives on orders. You need both.',
        ['products', 'lines', 'orders'],
      ],
      [
        'Return order ID, recorded amount and sum of line totals for each order. Include every status and sort by order ID.',
        'SELECT o.id,o.amount,sum(l.qty*p.price) AS computed FROM orders o JOIN lines l ON l.order_id=o.id JOIN products p ON p.id=l.product_id GROUP BY o.id,o.amount ORDER BY o.id',
        'Keep the recorded amount as a grouping column. Sum only the line totals to avoid double counting.',
        ['orders', 'lines', 'products'],
      ],
    ],
  ],
  [
    'Subqueries and offers',
    campus,
    [
      [
        'Return offer IDs and salaries above the overall average salary, ordered by ID. Include all decision states.',
        'SELECT id,salary FROM offers WHERE salary>(SELECT avg(salary) FROM offers) ORDER BY id',
        'A scalar subquery can supply the average to a row-level comparison.',
        offers,
      ],
      [
        'For each company, list its highest salary and all student IDs offered that salary. Return company, salary and student ID sorted by company then student ID.',
        'SELECT o.company,o.salary,o.student_id FROM offers o WHERE o.salary=(SELECT max(x.salary) FROM offers x WHERE x.company=o.company) ORDER BY o.company,o.student_id',
        'Correlate by company. Equality with its maximum keeps every tie.',
        offers,
      ],
      [
        'Return names of students with no offers, in alphabetical order.',
        'SELECT s.name FROM students s WHERE NOT EXISTS (SELECT 1 FROM offers o WHERE o.student_id=s.id) ORDER BY s.name',
        'An existence check only asks whether a matching offer exists. It does not need to retrieve the salary.',
        ['students', 'offers'],
      ],
      [
        'Find students with offers from multiple companies. Return name and highest salary, in student ID order.',
        'SELECT s.name,max(o.salary) AS best FROM students s JOIN offers o ON o.student_id=s.id GROUP BY s.id,s.name HAVING count(DISTINCT o.company)>1 ORDER BY s.id',
        'Count different companies, not merely offers, before comparing the highest amounts.',
        ['students', 'offers'],
      ],
      [
        'Return the second highest distinct salary across all offers as one value.',
        'SELECT max(salary) FROM offers WHERE salary<(SELECT max(salary) FROM offers)',
        'Remove all copies of the maximum before finding the next highest value.',
        offers,
      ],
      [
        'Which offers are still undecided? Return student name and company ordered by offer ID. A null accepted flag means undecided.',
        'SELECT s.name,o.company FROM offers o JOIN students s ON s.id=o.student_id WHERE o.accepted IS NULL ORDER BY o.id',
        'A rejected offer has the numeric value 0. Comparing that value with NULL is a different question.',
        ['offers', 'students'],
      ],
      [
        'Return student IDs who declined at least one offer but accepted none. Sort by ID. A 0 means declined and a 1 means accepted.',
        'SELECT DISTINCT o.student_id FROM offers o WHERE o.accepted=0 AND NOT EXISTS (SELECT 1 FROM offers x WHERE x.student_id=o.student_id AND x.accepted=1) ORDER BY o.student_id',
        'Test for a rejection in the outer query and exclude any acceptance by the same student in the subquery.',
        offers,
      ],
      [
        'Which students have an accepted offer and a SQL attempt worth at least 90 points? Return their names once, alphabetically.',
        "SELECT s.name FROM students s WHERE EXISTS (SELECT 1 FROM offers o WHERE o.student_id=s.id AND o.accepted=1) AND EXISTS (SELECT 1 FROM attempts a WHERE a.student_id=s.id AND a.topic='SQL' AND a.points>=90) ORDER BY s.name",
        'Two independent existence checks avoid multiplying offers by attempts.',
      ],
      [
        'Find offers above the mean for their company. Return company, offer ID and salary minus the company mean, ordered by offer ID.',
        'SELECT company,id,salary-mean_salary AS excess FROM (SELECT o.*,(SELECT avg(salary) FROM offers x WHERE x.company=o.company) AS mean_salary FROM offers o) WHERE salary>mean_salary ORDER BY id',
        'Compute each company benchmark first, then filter and subtract it in the outer query.',
        offers,
      ],
      [
        'Return each student name and their best offered salary, using zero for no offers. Order by student ID.',
        'SELECT s.name,coalesce((SELECT max(salary) FROM offers o WHERE o.student_id=s.id),0) AS best FROM students s ORDER BY s.id',
        'A correlated maximum yields NULL for a student with no offers. Substitute the requested zero.',
        ['students', 'offers'],
      ],
    ],
  ],
  [
    'Sets and self joins',
    campus,
    [
      [
        'Find students who tried both SQL and Java. Return distinct student IDs in ascending order.',
        "SELECT student_id FROM attempts WHERE topic='SQL' INTERSECT SELECT student_id FROM attempts WHERE topic='Java' ORDER BY student_id",
        'INTERSECT keeps IDs found on both sides and removes duplicate results.',
        attempts,
      ],
      [
        'Which students tried SQL but never Java? Return distinct IDs in order.',
        "SELECT student_id FROM attempts WHERE topic='SQL' EXCEPT SELECT student_id FROM attempts WHERE topic='Java' ORDER BY student_id",
        'Read EXCEPT from left to right. Switching its inputs answers the opposite question.',
        attempts,
      ],
      [
        'List distinct student IDs who either scored at least 90 on any attempt or have an accepted offer. Sort by ID.',
        'SELECT student_id FROM attempts WHERE points>=90 UNION SELECT student_id FROM offers WHERE accepted=1 ORDER BY student_id',
        'A student can meet both criteria. UNION keeps them once.',
        ['attempts', 'offers'],
      ],
      [
        'Combine all attempts and offers into one activity count per student. Show student ID and total events, only for active students, ordered by ID.',
        'SELECT student_id,count(*) AS events FROM (SELECT student_id FROM attempts UNION ALL SELECT student_id FROM offers) GROUP BY student_id ORDER BY student_id',
        'Every event counts, even if the same ID appears many times. Preserve duplicates with UNION ALL.',
        ['attempts', 'offers'],
      ],
      [
        'Show every student name and their mentor name, in student ID order. Keep a NULL mentor when none is assigned.',
        'SELECT s.name,m.name AS mentor FROM students s LEFT JOIN students m ON m.id=s.mentor_id ORDER BY s.id',
        'Give students two aliases so each side plays a different role. Preserve unassigned students.',
        students,
      ],
      [
        'Show each pair of student names with the same non-null mentor. Put the lower ID first and order by the two IDs.',
        'SELECT a.name,b.name FROM students a JOIN students b ON a.mentor_id=b.mentor_id AND a.id<b.id ORDER BY a.id,b.id',
        'The strict ID comparison removes self-pairs and mirrored duplicates.',
        students,
      ],
      [
        'List every student with a mentor who also has a mentor. Show the student name and grandmentor name in student ID order.',
        'SELECT s.name,g.name AS grandmentor FROM students s JOIN students m ON m.id=s.mentor_id JOIN students g ON g.id=m.mentor_id ORDER BY s.id',
        'Follow exactly two links. Students who lack a complete chain do not appear.',
        students,
      ],
      [
        'Show mentor names and counts of direct mentees for mentors with at least two mentees. Sort by mentor ID.',
        'SELECT m.name,count(s.id) AS mentees FROM students m JOIN students s ON s.mentor_id=m.id GROUP BY m.id,m.name HAVING count(s.id)>=2 ORDER BY m.id',
        'Join on incoming mentor links and count the students on those links.',
        students,
      ],
      [
        'Return each pair of offer IDs with equal salaries at the same company. Put the lower ID first and order by both IDs.',
        'SELECT a.id,b.id FROM offers a JOIN offers b ON a.company=b.company AND a.salary=b.salary AND a.id<b.id ORDER BY a.id,b.id',
        'Match both salary and company, then use ID ordering to keep one direction.',
        offers,
      ],
      [
        'Find students with no attempts and no offers. Show name and city sorted by name. Keep missing cities as NULL.',
        'SELECT name,city FROM students WHERE id NOT IN (SELECT student_id FROM attempts UNION SELECT student_id FROM offers) ORDER BY name',
        'Subtract the union of all active IDs. These fictional event IDs are non-null. With nullable IDs prefer NOT EXISTS.',
      ],
    ],
  ],
  [
    'Window functions',
    attempts,
    [
      [
        'Number attempts for each student by date then attempt ID. Return student ID, attempt ID and sequence number in that order by student and sequence.',
        'SELECT student_id,id,row_number() OVER (PARTITION BY student_id ORDER BY taken,id) AS seq FROM attempts ORDER BY student_id,seq',
        'PARTITION BY restarts numbering for each student. The ID makes the order deterministic.',
      ],
      [
        'Rank all attempts by points descending, leaving gaps after ties. Return attempt ID, points and rank sorted by rank then ID.',
        'SELECT id,points,rank() OVER (ORDER BY points DESC) AS position FROM attempts ORDER BY position,id',
        'RANK assigns tied scores the same place. Use ID only for the final ordering, not inside the ranking window.',
      ],
      [
        'For each topic rank distinct scores highest first without gaps. Return topic, attempt ID and rank. Sort by topic, rank then ID.',
        'SELECT topic,id,dense_rank() OVER (PARTITION BY topic ORDER BY points DESC) AS position FROM attempts ORDER BY topic,position,id',
        'DENSE_RANK advances one place after every group of equal scores.',
      ],
      [
        'Return the latest attempt per student. Show student ID, topic and points in student ID order. Break date ties by greatest attempt ID.',
        'SELECT student_id,topic,points FROM (SELECT *,row_number() OVER (PARTITION BY student_id ORDER BY taken DESC,id DESC) AS seq FROM attempts) WHERE seq=1 ORDER BY student_id',
        'Number the rows in a subquery so the outer query can filter on the window result.',
      ],
      [
        'Compute cumulative minutes per student, ordered by date and ID. Return student ID, attempt ID and total so far, in student then chronological order.',
        'SELECT student_id,id,sum(minutes) OVER (PARTITION BY student_id ORDER BY taken,id ROWS UNBOUNDED PRECEDING) AS running FROM attempts ORDER BY student_id,taken,id',
        'A frame beginning at the first row lets the sum grow one attempt at a time.',
      ],
      [
        'Return each student ID, attempt ID and change in points from the previous attempt in that topic, using NULL for a first attempt. Sort by student ID, topic, date and ID.',
        'SELECT student_id,id,points-lag(points) OVER (PARTITION BY student_id,topic ORDER BY taken,id) AS change FROM attempts ORDER BY student_id,topic,taken,id',
        'Partition by both student and topic before looking back one row.',
      ],
      [
        'Show attempt ID and days until the next attempt by the same student, NULL if none. Order by attempt ID. Sequence by date then ID.',
        'SELECT id,julianday(lead(taken) OVER (PARTITION BY student_id ORDER BY taken,id))-julianday(taken) AS gap FROM attempts ORDER BY id',
        'LEAD retrieves a later row. The output order can differ from the order used to find that row.',
      ],
      [
        'Return topic, attempt ID and difference from the topic mean, rounded to one decimal. Sort by topic then attempt ID.',
        'SELECT topic,id,round(points-avg(points) OVER (PARTITION BY topic),1) AS difference FROM attempts ORDER BY topic,id',
        'Omit window ordering to compare against the whole topic instead of a changing running average.',
      ],
      [
        'Return attempt ID and three-attempt moving average points across all students, ordered by attempt ID. Use available rows at the start and round to two decimals.',
        'SELECT id,round(avg(points) OVER (ORDER BY id ROWS BETWEEN 2 PRECEDING AND CURRENT ROW),2) AS rolling FROM attempts ORDER BY id',
        'Two preceding rows plus the current row make a three-row frame.',
      ],
      [
        'Keep all attempts with either of the two highest distinct scores in each topic. Return topic, ID and points, ordered by topic, points descending then ID.',
        'SELECT topic,id,points FROM (SELECT *,dense_rank() OVER (PARTITION BY topic ORDER BY points DESC) AS place FROM attempts) WHERE place<=2 ORDER BY topic,points DESC,id',
        'ROW_NUMBER would cap each topic at two attempts and could omit ties.',
      ],
    ],
  ],
  [
    'Business metrics',
    shop,
    [
      [
        'For each customer with payments return ID, paid revenue and percentage of all paid revenue to two decimals. Order by ID.',
        "SELECT customer_id,sum(amount) AS revenue,round(100.0*sum(amount)/(SELECT sum(amount) FROM orders WHERE status='paid'),2) AS share FROM orders WHERE status='paid' GROUP BY customer_id ORDER BY customer_id",
        'The denominator should ignore the customer grouping but use the same payment filter.',
        orders,
      ],
      [
        'List paying customers whose first and last payments occurred in different months. Show customer ID and the two dates ordered by ID.',
        "SELECT customer_id,min(placed),max(placed) FROM orders WHERE status='paid' GROUP BY customer_id HAVING substr(min(placed),1,7)<>substr(max(placed),1,7) ORDER BY customer_id",
        'Compare full year-month prefixes of the first and last dates.',
        orders,
      ],
      [
        'Show every city, number of registered customers and number of different paying customers in that order. Sort by city.',
        "SELECT c.city,count(DISTINCT c.id) AS registered,count(DISTINCT o.customer_id) AS buyers FROM customers c LEFT JOIN orders o ON c.id=o.customer_id AND o.status='paid' GROUP BY c.city ORDER BY c.city",
        'Multiple purchases must not inflate either customer count. Preserve cities without payments.',
        ['customers', 'orders'],
      ],
      [
        'What percentage of paying customers paid for more than one order? Return one value to one decimal.',
        "SELECT round(100.0*avg(n>1),1) AS repeat_pct FROM (SELECT customer_id,count(*) AS n FROM orders WHERE status='paid' GROUP BY customer_id)",
        'Reduce to one row per buyer first, then average the repeat-buyer indicator.',
        orders,
      ],
      [
        'List category and paid revenue, calculated from unit prices and quantities. Order by revenue descending then category.',
        "SELECT p.category,sum(p.price*l.qty) AS sales FROM products p JOIN lines l ON l.product_id=p.id JOIN orders o ON o.id=l.order_id WHERE o.status='paid' GROUP BY p.category ORDER BY sales DESC,p.category",
        'Split each basket into its individual line totals before assigning revenue to categories.',
        ['products', 'lines', 'orders'],
      ],
      [
        'Find the largest paid basket by total units. Return order ID and unit count, choosing the lower ID for ties.',
        "SELECT o.id,sum(l.qty) AS units FROM orders o JOIN lines l ON l.order_id=o.id WHERE o.status='paid' GROUP BY o.id ORDER BY units DESC,o.id LIMIT 1",
        'Sum quantities rather than counting distinct product lines.',
        ['orders', 'lines'],
      ],
      [
        'Return average number of units per paid order as one value rounded to two decimals.',
        "SELECT round(1.0*sum(l.qty)/count(DISTINCT o.id),2) AS units_per_order FROM orders o JOIN lines l ON l.order_id=o.id WHERE o.status='paid'",
        'Joining products repeats orders, so the denominator needs a distinct order count.',
        ['orders', 'lines'],
      ],
      [
        'For each paid basket with more than one category return order ID and category count, in order ID sequence.',
        "SELECT o.id,count(DISTINCT p.category) AS categories FROM orders o JOIN lines l ON l.order_id=o.id JOIN products p ON p.id=l.product_id WHERE o.status='paid' GROUP BY o.id HAVING count(DISTINCT p.category)>1 ORDER BY o.id",
        'Products can share a category. Count the category field after linking basket lines to products.',
        ['orders', 'lines', 'products'],
      ],
      [
        'List product names with no paid sales, sorted alphabetically.',
        "SELECT p.product FROM products p WHERE NOT EXISTS (SELECT 1 FROM lines l JOIN orders o ON o.id=l.order_id WHERE l.product_id=p.id AND o.status='paid') ORDER BY p.product",
        'Look for the absence of any paid matching line. A cancelled line alone proves nothing.',
        ['products', 'lines', 'orders'],
      ],
      [
        'Find paid products purchased by two or more distinct customers. Show product name and customer count, largest count first then name.',
        "SELECT p.product,count(DISTINCT o.customer_id) AS customers FROM orders o JOIN lines l ON l.order_id=o.id JOIN products p ON p.id=l.product_id WHERE o.status='paid' GROUP BY p.id,p.product HAVING count(DISTINCT o.customer_id)>=2 ORDER BY customers DESC,p.product",
        'Repeated purchases by one person are one customer for a given product.',
        ['products', 'lines', 'orders'],
      ],
    ],
  ],
  [
    'Placement reports',
    campus,
    [
      [
        'Show company, number of decided offers and acceptance percentage among decisions to one decimal. Sort by company. Flags are 1 for yes, 0 for no and NULL for pending.',
        'SELECT company,count(accepted) AS decisions,round(100.0*avg(accepted),1) AS accepted_pct FROM offers GROUP BY company ORDER BY company',
        'COUNT(column) and AVG both skip pending values. AVG of a binary flag is the accepted share.',
        offers,
      ],
      [
        'Show city and total accepted salary, highest total first then city. Omit cities with no acceptance. Use accepted = 1.',
        'SELECT s.city,sum(o.salary) AS total FROM offers o JOIN students s ON s.id=o.student_id WHERE o.accepted=1 GROUP BY s.city ORDER BY total DESC,s.city',
        'Filter to confirmed offers before summing to avoid counting declined salaries.',
        ['offers', 'students'],
      ],
      [
        'Find students whose SQL score improved from their first attempt to the latest. Show student ID and gain in ID order. Sequence attempts by date then ID.',
        "SELECT student_id,points-first_score AS gain FROM (SELECT student_id,points,first_value(points) OVER (PARTITION BY student_id ORDER BY taken,id) AS first_score,row_number() OVER (PARTITION BY student_id ORDER BY taken DESC,id DESC) AS recent FROM attempts WHERE topic='SQL') WHERE recent=1 AND points>first_score ORDER BY student_id",
        'Read the earliest points and identify the latest row with opposite orderings. A personal best can happen earlier.',
        attempts,
      ],
      [
        'For each topic show its name and the average of individual best scores, rounded to one decimal. Order by topic.',
        'SELECT topic,round(avg(best),1) AS typical_best FROM (SELECT topic,student_id,max(points) AS best FROM attempts GROUP BY topic,student_id) GROUP BY topic ORDER BY topic',
        'Collapse retries at the student and topic level before averaging so every student has equal weight.',
        attempts,
      ],
      [
        'For all students, return name, attempt count and offer count including zeroes. Order by student ID.',
        'SELECT s.name,coalesce(a.n,0) AS attempts,coalesce(o.n,0) AS offers FROM students s LEFT JOIN (SELECT student_id,count(*) AS n FROM attempts GROUP BY student_id) a ON a.student_id=s.id LEFT JOIN (SELECT student_id,count(*) AS n FROM offers GROUP BY student_id) o ON o.student_id=s.id ORDER BY s.id',
        'Aggregate attempts and offers separately before joining. Otherwise three attempts with two offers become six rows.',
      ],
      [
        'Within each topic find the quickest attempt scoring at least 80. Return topic, student name and minutes. Break ties by lowest attempt ID and sort by topic.',
        'SELECT a.topic,s.name,a.minutes FROM (SELECT *,row_number() OVER (PARTITION BY topic ORDER BY minutes,id) AS pos FROM attempts WHERE points>=80) a JOIN students s ON a.student_id=s.id WHERE a.pos=1 ORDER BY a.topic',
        'Rank only the passing attempts. Ranking every attempt first can hide a valid winner.',
        ['attempts', 'students'],
      ],
      [
        'For each mentor with at least one practising mentee return mentor name and total direct mentee practice minutes, in mentor ID order.',
        'SELECT m.name,sum(a.minutes) AS studied FROM students m JOIN students s ON s.mentor_id=m.id JOIN attempts a ON a.student_id=s.id GROUP BY m.id,m.name ORDER BY m.id',
        'Join from mentor to direct students before adding the minutes from their attempts.',
        ['students', 'attempts'],
      ],
      [
        'Return IDs of students who tried every topic present in attempts but have no accepted offer. Use accepted = 1. Sort by student ID.',
        'SELECT a.student_id FROM attempts a WHERE NOT EXISTS (SELECT 1 FROM offers o WHERE o.student_id=a.student_id AND o.accepted=1) GROUP BY a.student_id HAVING count(DISTINCT a.topic)=(SELECT count(DISTINCT topic) FROM attempts) ORDER BY a.student_id',
        'Compare distinct topic counts against the whole catalogue instead of assuming exactly two topics.',
        ['attempts', 'offers'],
      ],
      [
        'For each student with attempts find the peak score and first date they achieved it. Show student ID, score and date sorted by student ID.',
        'SELECT student_id,points,min(taken) AS first_peak FROM attempts a WHERE points=(SELECT max(points) FROM attempts b WHERE b.student_id=a.student_id) GROUP BY student_id,points ORDER BY student_id',
        'Keep only rows at the personal maximum before finding the first date. Equal peaks can occur twice.',
        attempts,
      ],
      [
        'Build a shortlist for each topic. Show topic, student name and personal best score for the top two distinct personal bests per topic. Keep ties. Sort by topic, score descending and student ID.',
        'SELECT r.topic,s.name,r.best FROM (SELECT topic,student_id,max(points) AS best,dense_rank() OVER (PARTITION BY topic ORDER BY max(points) DESC) AS place FROM attempts GROUP BY topic,student_id) r JOIN students s ON s.id=r.student_id WHERE r.place<=2 ORDER BY r.topic,r.best DESC,r.student_id',
        'Group by student before ranking the maxima. Dense ranking keeps ties without letting repeat attempts fill multiple places.',
        ['attempts', 'students'],
      ],
    ],
  ],
]
