import { studyLinks } from './questions.js'

const COUNTS = { beginner: 5, intermediate: 6, advanced: 7 }

function point(label, aliases, fix, weight = 1) {
  return { label, aliases, fix, weight }
}

const TASKS = [
  {
    id: 'js-sum-positives',
    skill: 'javascript',
    topic: 'Sum the positive numbers',
    levels: ['beginner'],
    stretch: 'Also skip values that are not numbers.',
    prompt:
      'Write a JavaScript function sumPositives(numbers){company}. It receives an array of numbers and returns the sum of the ones that are greater than 0. Example: sumPositives([2, -1, 4, 0]) returns 6.',
    concepts: [
      point('A function', ['function', 'const', '=>'], 'Declare a function that takes the array.', 2),
      point('Skip negatives', ['>', 'if', 'filter'], 'Keep only numbers greater than 0.', 2),
      point('Return the sum', ['return', 'reduce', '+='], 'Add those numbers and return the total.', 2),
    ],
  },
  {
    id: 'js-vowel-count',
    skill: 'javascript',
    topic: 'Count vowels',
    levels: ['beginner'],
    stretch: 'Treat uppercase vowels the same as lowercase.',
    prompt:
      'Write a JavaScript function vowelCount(text){company}. Return how many vowels are in the string. Vowels are a, e, i, o, and u. Example: vowelCount("Interview") returns 4.',
    concepts: [
      point('A function', ['function', 'const', '=>'], 'Declare a function that takes the text.', 1),
      point('Look at each character', ['for', 'split', 'of'], 'Walk through the characters of the string.', 2),
      point('Count vowels', ['a', 'e', 'i', 'o', 'u', 'includes'], 'Increase a count when the character is a vowel.', 2),
      point('Return the count', ['return'], 'Return the number of vowels.', 1),
    ],
  },
  {
    id: 'js-unique',
    skill: 'javascript',
    topic: 'Unique values',
    levels: ['beginner', 'intermediate'],
    stretch: 'Keep the original order of the first time each value appears.',
    prompt:
      'Write a JavaScript function unique(items){company}. Return a new array with duplicate values removed. Example: unique(["react", "sql", "react"]) returns ["react", "sql"].',
    concepts: [
      point('A function', ['function', 'const', '=>'], 'Declare a function that takes the array.', 1),
      point('Remember seen values', ['set', 'includes', 'indexof'], 'Track values you have already kept.', 2),
      point('Return a new array', ['return', 'filter', 'push'], 'Return the values that were not seen before.', 2),
    ],
  },
  {
    id: 'js-group-city',
    skill: 'javascript',
    topic: 'Group people by city',
    levels: ['intermediate', 'advanced'],
    stretch: 'Sort each city list by name.',
    prompt:
      'Write a JavaScript function groupByCity(people){company}. Each person is { name, city }. Return an object whose keys are cities and whose values are arrays of names. Example: groupByCity([{ name: "Asha", city: "Pune" }, { name: "Dev", city: "Pune" }]) returns { Pune: ["Asha", "Dev"] }.',
    concepts: [
      point('A function', ['function', 'const', '=>'], 'Declare a function that takes the people array.', 1),
      point('Build an object', ['{}', 'object', 'result'], 'Start an object that will hold the cities.', 2),
      point('Group names', ['push', 'city', 'for'], 'For each person, add their name under their city.', 2),
      point('Return the groups', ['return'], 'Return the finished object.', 1),
    ],
  },
  {
    id: 'js-top-price',
    skill: 'javascript',
    topic: 'Most expensive item',
    levels: ['intermediate'],
    stretch: 'Return null when the list is empty.',
    prompt:
      'Write a JavaScript function mostExpensive(items){company}. Each item is { name, price }. Return the name of the item with the highest price. Example: mostExpensive([{ name: "pen", price: 20 }, { name: "book", price: 80 }]) returns "book".',
    concepts: [
      point('A function', ['function', 'const', '=>'], 'Declare a function that takes the items.', 1),
      point('Compare prices', ['price', '>', 'reduce', 'math.max'], 'Walk the list and keep the higher price.', 2),
      point('Return the name', ['return', 'name'], 'Return the name of that item.', 2),
    ],
  },
  {
    id: 'react-toggle',
    skill: 'react',
    topic: 'Toggle a panel',
    levels: ['beginner', 'intermediate'],
    stretch: 'Disable the button while a save is in progress.',
    prompt:
      'Write a React function component Details{company}. It shows a button labeled "Details". Clicking the button shows or hides a paragraph that says "Ships in 2 days". Use state. The code does not need a build step.',
    concepts: [
      point('A component', ['function', 'const', '=>'], 'Write a function component.', 1),
      point('State', ['usestate', 'useState'], 'Keep open or closed in useState.', 2),
      point('Click handler', ['onclick', 'onClick', 'set'], 'The button click flips the state.', 2),
      point('Conditional render', ['&&', '?', 'return'], 'Render the paragraph only when the panel is open.', 2),
    ],
  },
  {
    id: 'react-filter-list',
    skill: 'react',
    topic: 'Filter a list',
    levels: ['intermediate', 'advanced'],
    stretch: 'Show a line when no name matches.',
    prompt:
      'Write a React function component NameSearch{company}. It receives names as a prop, shows a text input, and lists only the names that include what the user typed. Matching should ignore letter case.',
    concepts: [
      point('A component', ['function', 'const', '=>'], 'Write a function component that takes props.', 1),
      point('Input state', ['usestate', 'useState', 'onchange', 'onChange'], 'Store the typed text in state.', 2),
      point('Filter', ['filter', 'tolowercase', 'includes'], 'Keep names that include the query, ignoring case.', 2),
      point('Render the list', ['map', 'return'], 'Render the matching names.', 1),
    ],
  },
  {
    id: 'node-parse-query',
    skill: 'node',
    topic: 'Read a query number',
    levels: ['beginner', 'intermediate'],
    stretch: 'Reject a limit above 50.',
    prompt:
      'Write a JavaScript function pageLimit(query){company} for a Node API. query is an object like { limit: "10" }. Return the number 10. If limit is missing or not a positive number, return 20.',
    concepts: [
      point('A function', ['function', 'const', '=>'], 'Declare a function that takes the query object.', 1),
      point('Parse the number', ['number', 'parseint', 'Number'], 'Turn the limit string into a number.', 2),
      point('Fallback', ['20', 'isnan', 'if'], 'Return 20 when the value is missing or not a positive number.', 2),
    ],
  },
  {
    id: 'express-status',
    skill: 'express',
    topic: 'Validate a request body',
    levels: ['intermediate', 'advanced'],
    stretch: 'Also reject an empty name made of spaces.',
    prompt:
      'Write an Express route handler for POST /orders{company}. If req.body.name is missing, respond with status 400 and { error: "Name is required" }. Otherwise respond with status 201 and { ok: true, name }.',
    concepts: [
      point('A handler', ['function', 'req', 'res', '=>'], 'Write a function that receives req and res.', 1),
      point('Check the name', ['body', 'name', 'if'], 'Look at req.body.name and branch when it is missing.', 2),
      point('400 and 201', ['400', '201', 'status', 'json'], 'Send 400 for a missing name and 201 when it is present.', 2),
    ],
  },
  {
    id: 'sql-recent-orders',
    skill: 'sql',
    topic: 'Orders from this week',
    levels: ['beginner', 'intermediate'],
    stretch: 'Also return the customer email.',
    prompt:
      'Write a SQL query{company}. Tables: customers(id, name) and orders(id, customer_id, created_at, total). Return each customer name and their order total for orders created in the last 7 days.',
    concepts: [
      point('Select the columns', ['select', 'name', 'total'], 'Select the customer name and the order total.', 2),
      point('Join the tables', ['join', 'customer_id'], 'Join orders to customers on the customer id.', 2),
      point('Last 7 days', ['where', 'interval', '7', 'now', 'current_date'], 'Keep rows from the last 7 days.', 2),
    ],
  },
  {
    id: 'sql-order-count',
    skill: 'sql',
    topic: 'Count orders per customer',
    levels: ['intermediate', 'advanced'],
    stretch: 'Only include customers with more than 2 orders.',
    prompt:
      'Write a SQL query{company}. Tables: customers(id, name) and orders(id, customer_id, total). Return each customer name and how many orders they have, with the largest counts first.',
    concepts: [
      point('Count', ['count', 'select'], 'Count the orders for each customer.', 2),
      point('Join and group', ['join', 'group by', 'group'], 'Join the tables and group by customer.', 2),
      point('Largest first', ['order by', 'desc'], 'Sort the counts from largest to smallest.', 1),
    ],
  },
  {
    id: 'py-above-threshold',
    skill: 'python',
    topic: 'Prices above a limit',
    levels: ['beginner'],
    stretch: 'Ignore prices that are not numbers.',
    prompt:
      'Write a Python function above(prices, limit){company}. Return a new list of the prices that are strictly greater than limit. Example: above([10, 40, 15], 20) returns [40].',
    concepts: [
      point('A function', ['def'], 'Define a function with def.', 2),
      point('Keep higher prices', ['for', 'if', '>', 'append'], 'Keep values greater than the limit.', 2),
      point('Return the list', ['return'], 'Return the new list.', 1),
    ],
  },
  {
    id: 'py-word-count',
    skill: 'python',
    topic: 'Count words',
    levels: ['intermediate'],
    stretch: 'Lowercase the words before counting.',
    prompt:
      'Write a Python function word_count(text){company}. Return a dictionary of how many times each word appears. Example: word_count("red green red") returns {"red": 2, "green": 1}.',
    concepts: [
      point('A function', ['def'], 'Define the function with def.', 1),
      point('Split words', ['split'], 'Split the text into words.', 2),
      point('Count in a dict', ['dict', '{}', '+=', 'get'], 'Store a count for each word.', 2),
      point('Return the counts', ['return'], 'Return the dictionary.', 1),
    ],
  },
  {
    id: 'java-max',
    skill: 'java',
    topic: 'Largest number',
    levels: ['beginner', 'intermediate'],
    stretch: 'Throw an exception when the array is empty.',
    prompt:
      'Write a Java method int largest(int[] nums){company}. Return the largest value. Example: largest(new int[]{3, 9, 4}) returns 9.',
    concepts: [
      point('A method', ['int', 'largest', 'static'], 'Write a method that takes an int array.', 1),
      point('Track the max', ['for', 'if', '>'], 'Walk the array and keep the larger value.', 2),
      point('Return it', ['return'], 'Return the largest value.', 2),
    ],
  },
  {
    id: 'java-anagram',
    skill: 'java',
    topic: 'Same letters',
    levels: ['intermediate', 'advanced'],
    stretch: 'Ignore spaces and letter case.',
    prompt:
      'Write a Java method boolean sameLetters(String left, String right){company}. Return true when both strings use the same letters the same number of times. Example: sameLetters("tap", "pat") returns true.',
    concepts: [
      point('A method', ['boolean', 'string', 'static'], 'Write a method that takes two strings.', 1),
      point('Compare letters', ['sort', 'char', 'array', 'count', 'map'], 'Compare the letters, for example by sorting or counting them.', 2),
      point('Return true or false', ['return', 'true', 'false'], 'Return true only when the letters match.', 2),
    ],
  },
  {
    id: 'dsa-pair-sum',
    skill: 'dsa',
    topic: 'Two prices that add up',
    levels: ['intermediate', 'advanced'],
    stretch: 'Say the time cost of the approach you chose.',
    prompt:
      'Write a function twoPrices(prices, target){company} in JavaScript. Return true if two different prices add up to target. Example: twoPrices([8, 3, 5], 11) returns true because 8 + 3 = 11. A nested loop is acceptable.',
    concepts: [
      point('A function', ['function', 'const', '=>'], 'Declare a function that takes the prices and the target.', 1),
      point('Check pairs', ['for', 'i', 'j'], 'Look at pairs of different prices.', 2),
      point('Match the target', ['+', '===', '==', 'target'], 'Return true when two prices add up to the target.', 2),
      point('Return a boolean', ['return', 'false', 'true'], 'Return false when no pair matches.', 1),
    ],
  },
  {
    id: 'dsa-reverse',
    skill: 'dsa',
    topic: 'Reverse a list',
    levels: ['beginner'],
    stretch: 'Do it without calling a built-in reverse.',
    prompt:
      'Write a JavaScript function reverseList(items){company}. Return a new array with the values in reverse order. Do not call a built-in reverse method. Example: reverseList([1, 2, 3]) returns [3, 2, 1].',
    concepts: [
      point('A function', ['function', 'const', '=>'], 'Declare a function that takes the array.', 1),
      point('Walk from the end', ['for', 'length', 'while'], 'Read the array from the last index toward the first.', 2),
      point('Build the result', ['push', 'return'], 'Put those values into a new array and return it.', 2),
    ],
  },
  {
    id: 'js-email-domain',
    skill: 'javascript',
    topic: 'Domain from an email',
    levels: ['beginner'],
    stretch: 'Return an empty string when the text has no @.',
    prompt:
      'Write a JavaScript function emailDomain(email){company}. Return the part after @. Example: emailDomain("ada@shop.test") returns "shop.test".',
    concepts: [
      point('A function', ['function', 'const', '=>'], 'Declare a function that takes the email.', 1),
      point('Split on @', ['split', 'indexof', 'slice'], 'Find the text after the @ sign.', 2),
      point('Return the domain', ['return'], 'Return that part of the string.', 1),
    ],
  },
  {
    id: 'js-clamp',
    skill: 'javascript',
    topic: 'Keep a number in range',
    levels: ['intermediate'],
    stretch: 'Also handle a min that is greater than max.',
    prompt:
      'Write a JavaScript function clamp(value, min, max){company}. Return min when value is below it, max when value is above it, and value otherwise. Example: clamp(12, 0, 10) returns 10.',
    concepts: [
      point('A function', ['function', 'const', '=>'], 'Declare a function with value, min, and max.', 1),
      point('Compare the bounds', ['if', '<', '>'], 'Check whether the value is outside the range.', 2),
      point('Return the bounded number', ['return', 'math.min', 'math.max'], 'Return the value kept inside min and max.', 2),
    ],
  },
  {
    id: 'js-flatten-names',
    skill: 'javascript',
    topic: 'Names from nested teams',
    levels: ['advanced'],
    stretch: 'Skip a team that has no members.',
    prompt:
      'Write a JavaScript function memberNames(teams){company}. Each team is { members: string[] }. Return one array of every member name. Example: memberNames([{ members: ["Asha"] }, { members: ["Dev", "Rae"] }]) returns ["Asha", "Dev", "Rae"].',
    concepts: [
      point('A function', ['function', 'const', '=>'], 'Declare a function that takes the teams.', 1),
      point('Walk each team', ['for', 'flat', 'flatmap', 'concat'], 'Read the members of every team.', 2),
      point('Return one array', ['return', 'push'], 'Return a single array of names.', 2),
    ],
  },
  {
    id: 'react-counter',
    skill: 'react',
    topic: 'A counter button',
    levels: ['beginner'],
    stretch: 'Add a second button that resets the count to 0.',
    prompt:
      'Write a React function component Counter{company}. It shows a number starting at 0 and a button labeled "Add". Each click increases the number by 1. Use state.',
    concepts: [
      point('A component', ['function', 'const', '=>'], 'Write a function component.', 1),
      point('State', ['usestate', 'useState'], 'Store the count with useState, starting at 0.', 2),
      point('Click adds one', ['onclick', 'onClick', 'set'], 'The button click sets the count to the previous value plus 1.', 2),
      point('Show the number', ['return'], 'Render the current count.', 1),
    ],
  },
  {
    id: 'react-greeting',
    skill: 'react',
    topic: 'Greet from a prop',
    levels: ['beginner'],
    stretch: 'Show "Hello, guest" when the name prop is missing.',
    prompt:
      'Write a React function component Greeting{company}. It receives a name prop and returns a heading that says Hello, followed by that name. Example: name "Asha" renders Hello, Asha.',
    concepts: [
      point('A component', ['function', 'const', '=>'], 'Write a function component.', 1),
      point('Read the prop', ['props', 'name', '{'], 'Use the name prop.', 2),
      point('Render the greeting', ['return', 'h1', 'hello'], 'Return the heading with the name.', 2),
    ],
  },
  {
    id: 'react-cart-count',
    skill: 'react',
    topic: 'Selected item count',
    levels: ['intermediate'],
    stretch: 'Disable the button once three items are selected.',
    prompt:
      'Write a React function component Picker{company}. It receives items, an array of strings. Clicking a name toggles it in a selected list stored in state. Show how many names are selected.',
    concepts: [
      point('A component', ['function', 'const', '=>'], 'Write a function component that takes props.', 1),
      point('State for the selection', ['usestate', 'useState'], 'Keep the selected names in state.', 2),
      point('Toggle on click', ['onclick', 'onClick', 'filter', 'includes'], 'Add the name if it is missing, or remove it if it is already selected.', 2),
      point('Show the count', ['length', 'return'], 'Render the number of selected names.', 1),
    ],
  },
  {
    id: 'react-load-error',
    skill: 'react',
    topic: 'Loading and error text',
    levels: ['advanced'],
    stretch: 'Retry the request from a button.',
    prompt:
      'Write a React function component StatusNote{company}. It receives status, which is "loading", "error", or "ready". Render "Loading…" for loading, "Something went wrong" for error, and "Ready" for ready.',
    concepts: [
      point('A component', ['function', 'const', '=>'], 'Write a function component.', 1),
      point('Branch on status', ['if', '?', 'status'], 'Choose the text from the status prop.', 2),
      point('Render the text', ['return'], 'Return the matching message.', 1),
    ],
  },
  {
    id: 'node-slug',
    skill: 'node',
    topic: 'A URL slug',
    levels: ['beginner'],
    stretch: 'Remove a trailing hyphen.',
    prompt:
      'Write a JavaScript function slug(title){company} for a Node service. Lowercase the title, replace spaces with hyphens, and return it. Example: slug("Red Shoes") returns "red-shoes".',
    concepts: [
      point('A function', ['function', 'const', '=>'], 'Declare a function that takes the title.', 1),
      point('Lowercase', ['tolowercase', 'toLowerCase'], 'Lowercase the title.', 2),
      point('Spaces to hyphens', ['replace', 'split', 'join', '-'], 'Turn spaces into hyphens and return the slug.', 2),
    ],
  },
  {
    id: 'node-json-safe',
    skill: 'node',
    topic: 'Safe JSON parse',
    levels: ['intermediate', 'advanced'],
    stretch: 'Also return an error message string.',
    prompt:
      'Write a JavaScript function readJson(raw){company} for a Node service. Return the parsed object when raw is valid JSON. When JSON.parse would throw, return null.',
    concepts: [
      point('A function', ['function', 'const', '=>'], 'Declare a function that takes the raw string.', 1),
      point('Try the parse', ['try', 'json.parse', 'JSON.parse'], 'Parse the string inside try.', 2),
      point('Null on failure', ['catch', 'return', 'null'], 'Return null from catch when parsing fails.', 2),
    ],
  },
  {
    id: 'express-get-item',
    skill: 'express',
    topic: 'Get one item',
    levels: ['beginner', 'intermediate'],
    stretch: 'Read the id from req.params instead of a hard-coded value.',
    prompt:
      'Write an Express handler for GET /items/:id{company}. If the id is "0", respond with status 404 and { error: "Not found" }. Otherwise respond with status 200 and { id }.',
    concepts: [
      point('A handler', ['function', 'req', 'res', '=>'], 'Write a function that receives req and res.', 1),
      point('Read the id', ['params', 'id', 'if'], 'Read the id and check whether it is 0.', 2),
      point('404 or 200', ['404', '200', 'status', 'json'], 'Send 404 when missing and 200 with the id otherwise.', 2),
    ],
  },
  {
    id: 'express-header',
    skill: 'express',
    topic: 'Require a header',
    levels: ['advanced'],
    stretch: 'Compare the token without logging it.',
    prompt:
      'Write Express middleware requireToken{company}. If req.header("x-token") is missing, respond with status 401 and { error: "Token required" } and do not call next. Otherwise call next().',
    concepts: [
      point('Middleware', ['function', 'req', 'res', 'next'], 'Write a function with req, res, and next.', 2),
      point('Check the header', ['header', 'x-token', 'if'], 'Read the x-token header.', 2),
      point('401 or next', ['401', 'status', 'next'], 'Send 401 when it is missing, otherwise call next.', 2),
    ],
  },
  {
    id: 'sql-high-total',
    skill: 'sql',
    topic: 'Large orders',
    levels: ['beginner'],
    stretch: 'Sort the totals from largest to smallest.',
    prompt:
      'Write a SQL query{company}. Table orders(id, customer_id, total). Return id and total for rows whose total is greater than 100.',
    concepts: [
      point('Select the columns', ['select', 'id', 'total'], 'Select id and total.', 2),
      point('Filter', ['where', '>', '100'], 'Keep totals greater than 100.', 2),
    ],
  },
  {
    id: 'sql-missing-email',
    skill: 'sql',
    topic: 'Customers without an email',
    levels: ['beginner', 'intermediate'],
    stretch: 'Also treat an empty string as missing.',
    prompt:
      'Write a SQL query{company}. Table customers(id, name, email). Return id and name where email is null.',
    concepts: [
      point('Select the columns', ['select', 'id', 'name'], 'Select id and name.', 1),
      point('Null check', ['where', 'is null', 'null'], 'Keep rows whose email is null.', 2),
    ],
  },
  {
    id: 'sql-average',
    skill: 'sql',
    topic: 'Average order total',
    levels: ['intermediate'],
    stretch: 'Round the average to 2 decimal places.',
    prompt:
      'Write a SQL query{company}. Table orders(id, customer_id, total). Return customer_id and the average total for each customer.',
    concepts: [
      point('Average', ['avg', 'select'], 'Use avg on the total.', 2),
      point('Group', ['group by', 'group', 'customer_id'], 'Group the rows by customer_id.', 2),
    ],
  },
  {
    id: 'sql-unpaid',
    skill: 'sql',
    topic: 'Customers with no orders',
    levels: ['advanced'],
    stretch: 'Return the count of such customers as well.',
    prompt:
      'Write a SQL query{company}. Tables: customers(id, name) and orders(id, customer_id, total). Return the names of customers who have no orders.',
    concepts: [
      point('Start from customers', ['select', 'name', 'from customers'], 'Select the customer name.', 1),
      point('Find no match', ['left join', 'not exists', 'not in'], 'Keep customers with no matching order.', 2),
      point('Null order', ['is null', 'where'], 'Treat a missing order id as no orders.', 1),
    ],
  },
  {
    id: 'py-long-words',
    skill: 'python',
    topic: 'Long words',
    levels: ['beginner'],
    stretch: 'Ignore a word that is only spaces.',
    prompt:
      'Write a Python function long_words(words){company}. Return the words whose length is greater than 4. Example: long_words(["pen", "notebook"]) returns ["notebook"].',
    concepts: [
      point('A function', ['def'], 'Define the function with def.', 2),
      point('Check the length', ['for', 'if', 'len'], 'Keep words longer than 4 characters.', 2),
      point('Return the list', ['return'], 'Return the new list.', 1),
    ],
  },
  {
    id: 'py-total',
    skill: 'python',
    topic: 'Total of a list',
    levels: ['beginner'],
    stretch: 'Return 0 for an empty list.',
    prompt:
      'Write a Python function total(nums){company}. Return the sum of the numbers. Example: total([2, 5, 1]) returns 8.',
    concepts: [
      point('A function', ['def'], 'Define the function with def.', 1),
      point('Add the numbers', ['for', 'sum', '+='], 'Add every number.', 2),
      point('Return the sum', ['return'], 'Return the total.', 1),
    ],
  },
  {
    id: 'py-index-map',
    skill: 'python',
    topic: 'First index of each word',
    levels: ['advanced'],
    stretch: 'Skip empty strings.',
    prompt:
      'Write a Python function first_index(words){company}. Return a dictionary mapping each word to the first index where it appears. Example: first_index(["red", "blue", "red"]) returns {"red": 0, "blue": 1}.',
    concepts: [
      point('A function', ['def'], 'Define the function with def.', 1),
      point('Track the first index', ['enumerate', 'range', 'not in', 'dict'], 'Store an index only the first time you see a word.', 2),
      point('Return the dictionary', ['return'], 'Return the dictionary.', 1),
    ],
  },
  {
    id: 'java-even-sum',
    skill: 'java',
    topic: 'Sum of even numbers',
    levels: ['beginner'],
    stretch: 'Treat a null array as 0.',
    prompt:
      'Write a Java method int evenSum(int[] nums){company}. Return the sum of the even values. Example: evenSum(new int[]{2, 5, 4}) returns 6.',
    concepts: [
      point('A method', ['int', 'static'], 'Write a method that takes an int array.', 1),
      point('Keep evens', ['for', 'if', '%', '2'], 'Add a value only when it is divisible by 2.', 2),
      point('Return the sum', ['return'], 'Return the total.', 1),
    ],
  },
  {
    id: 'java-contains',
    skill: 'java',
    topic: 'Find a name',
    levels: ['beginner', 'intermediate'],
    stretch: 'Ignore letter case.',
    prompt:
      'Write a Java method boolean hasName(String[] names, String target){company}. Return true when target is in the array. Example: hasName(new String[]{"Asha", "Dev"}, "Dev") returns true.',
    concepts: [
      point('A method', ['boolean', 'string', 'static'], 'Write a method that takes the array and the target.', 1),
      point('Compare each name', ['for', 'equals', 'if'], 'Check each name against the target.', 2),
      point('Return true or false', ['return', 'true', 'false'], 'Return true on a match, otherwise false.', 2),
    ],
  },
  {
    id: 'java-count-char',
    skill: 'java',
    topic: 'Count one character',
    levels: ['advanced'],
    stretch: 'Count both cases of the letter.',
    prompt:
      'Write a Java method int countChar(String text, char letter){company}. Return how many times letter appears in text. Example: countChar("pepper", \'p\') returns 3.',
    concepts: [
      point('A method', ['int', 'string', 'char'], 'Write a method that takes the text and the letter.', 1),
      point('Walk the characters', ['for', 'length', 'charat', 'charAt'], 'Look at each character.', 2),
      point('Return the count', ['return', '=='], 'Count matches and return the number.', 2),
    ],
  },
  {
    id: 'dsa-min',
    skill: 'dsa',
    topic: 'Smallest number',
    levels: ['beginner'],
    stretch: 'Also return the index of that number.',
    prompt:
      'Write a JavaScript function smallest(nums){company}. Return the smallest number. Example: smallest([4, 1, 7]) returns 1. Do not call a built-in sort.',
    concepts: [
      point('A function', ['function', 'const', '=>'], 'Declare a function that takes the array.', 1),
      point('Track the smallest', ['for', 'if', '<'], 'Keep the smaller value as you walk the array.', 2),
      point('Return it', ['return'], 'Return the smallest value.', 1),
    ],
  },
  {
    id: 'dsa-moving-average',
    skill: 'dsa',
    topic: 'Average of neighbors',
    levels: ['intermediate'],
    stretch: 'Say whether your loop is one pass.',
    prompt:
      'Write a JavaScript function pairAverage(nums){company}. Return a new array where each item is the average of that number and the next one. The last number has no pair, so leave it out. Example: pairAverage([2, 4, 6]) returns [3, 5].',
    concepts: [
      point('A function', ['function', 'const', '=>'], 'Declare a function that takes the array.', 1),
      point('Walk up to the next item', ['for', 'length', 'i'], 'Stop one short of the last index.', 2),
      point('Average and return', ['/', 'push', 'return'], 'Push (current + next) / 2 and return the new array.', 2),
    ],
  },
  {
    id: 'dsa-frequency',
    skill: 'dsa',
    topic: 'Most common word',
    levels: ['advanced'],
    stretch: 'If two words tie, return the one that appears first.',
    prompt:
      'Write a JavaScript function mostCommon(words){company}. Return the word that appears most often. Example: mostCommon(["red", "blue", "red"]) returns "red".',
    concepts: [
      point('A function', ['function', 'const', '=>'], 'Declare a function that takes the words.', 1),
      point('Count each word', ['map', 'object', '{}', 'for'], 'Store a count for each word.', 2),
      point('Pick the highest', ['if', '>', 'return'], 'Return the word with the highest count.', 2),
    ],
  },
]

function fill(prompt, company) {
  const bit = company ? ` for ${company}` : ''
  return prompt.replaceAll('{company}', bit)
}

function allowedLevels(level) {
  if (level === 'beginner') return new Set(['beginner'])
  if (level === 'advanced') return new Set(['beginner', 'intermediate', 'advanced'])
  return new Set(['beginner', 'intermediate'])
}

function poolFor(skills) {
  const selected = new Set(skills)
  const wanted = new Set()
  if ([...selected].some((id) => ['javascript', 'htmlcss', 'git', 'cloud', 'qa', 'systemdesign', 'mongodb'].includes(id))) {
    wanted.add('javascript')
  }
  if (selected.has('react')) wanted.add('react')
  if (selected.has('node') || selected.has('express')) {
    wanted.add('node')
    wanted.add('express')
  }
  if (selected.has('sql')) wanted.add('sql')
  if (selected.has('python')) wanted.add('python')
  if (selected.has('java') || selected.has('oops')) wanted.add('java')
  if (selected.has('dsa')) wanted.add('dsa')
  if (!wanted.size) wanted.add('javascript')
  return TASKS.filter((task) => wanted.has(task.skill))
}

export function buildCodingQuestions({ skills, level, company }) {
  const count = COUNTS[level] || 5
  const levels = allowedLevels(level)
  const family = poolFor(skills)
  const primary = family.filter((task) => task.levels.some((item) => levels.has(item)))
  const extra = family.filter((task) => !primary.includes(task))
  const shuffle = (list) => [...list].sort(() => Math.random() - 0.5)
  const order = [...shuffle(primary), ...shuffle(extra)]
  const picked = []
  for (const task of order) {
    if (picked.length >= count) break
    if (!picked.some((item) => item.id === task.id)) picked.push(task)
  }
  let index = 0
  const fallback = family.length ? family : TASKS.filter((task) => task.skill === 'javascript')
  while (picked.length < count) {
    picked.push(fallback[index % fallback.length])
    index += 1
  }
  return {
    domain: 'coding',
    skills: [...new Set(picked.map((task) => task.skill))],
    questions: picked.map((task) => ({
      templateId: task.id,
      skill: task.skill,
      topic: task.topic,
      prompt: fill(task.prompt, company),
      concepts: task.concepts,
      stretch: task.stretch,
      refs: studyLinks(task.skill),
    })),
  }
}
