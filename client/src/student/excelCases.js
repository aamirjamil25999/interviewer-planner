// Formula strings are display-only choices. Each result is computed directly from our
// fictional worksheet rows. No user input is parsed as spreadsheet syntax.
const invoices = {
  title: 'Customer invoices',
  note: 'Each invoice is either paid in full or still open. Amounts are in rupees.',
  columns: ['Invoice', 'City', 'Status', 'Amount ₹', 'Days late'],
  rows: [
    ['I-401', 'Pune', 'Paid', 12500, 0],
    ['I-402', 'Indore', 'Open', 18000, 8],
    ['I-403', 'Pune', 'Open', 9750, 3],
    ['I-404', 'Pune', 'Open', 6250, 0],
    ['I-405', 'Indore', 'Paid', 4500, 0],
    ['I-406', 'Pune', 'Open', 13000, 8],
  ],
}

const stock = {
  title: 'Stationery stock',
  note: 'Each SKU identifies one item. Unit cost is in rupees. The reorder point is measured in units.',
  columns: ['SKU', 'Item', 'On hand', 'Reorder at', 'Cost ₹'],
  rows: [
    ['ST-17', 'Folder', 48, 25, 18],
    ['ST-09', 'Marker', 12, 12, 35],
    ['ST-22', 'Register', 9, 15, 65],
    ['ST-11', 'Stapler', 14, 10, 110],
    ['ST-31', 'Envelope', 120, 50, 4],
  ],
}

const expenses = {
  title: 'Branch operating expenses',
  note: 'These are monthly expenses in rupees for a fictional branch. Positive variances mean overspending.',
  columns: ['Category', 'April actual ₹', 'May budget ₹', 'May actual ₹'],
  rows: [
    ['Freight', 8000, 8500, 9200],
    ['Supplies', 3000, 3500, 2850],
    ['Travel', 7500, 9000, 9600],
    ['Repairs', 1500, 3000, 2450],
    ['Utilities', 5000, 5500, 5900],
  ],
}

const sum = (rows, column) => rows.reduce((total, row) => total + row[column], 0)
const invoiceRows = invoices.rows
const stockRows = stock.rows
const costs = expenses.rows
const paid = invoiceRows.filter((row) => row[2] === 'Paid')
const marker = stockRows[1]
const register = stockRows[2]
const freight = costs[0]

export const excelCases = [
  {
    id: 'billed',
    sheet: invoices,
    title: 'Total amount billed',
    prompt:
      'Your manager wants the total value of all six invoices, including those still open. Which formula gives the billed amount?',
    formula: '=SUM(D2:D7)',
    distractors: ['=SUM(D2:D6)', '=SUMIFS(D2:D7,C2:C7,"Paid")'],
    answer: sum(invoiceRows, 3),
    unit: '₹',
    hint: 'Trace the first and last invoice in the amount column.',
    explanation:
      'D2 through D7 includes all six bills. The two paid invoices add up to ₹17,000 and the four open ones add up to ₹47,000. Together they give ₹64,000.',
    pitfall: 'D2:D6 misses invoice I-406 and understates billings by ₹13,000.',
    followUp: 'What would you change if a new invoice were added every morning?',
    sampleAnswer:
      'I would convert the range into an Excel table and reference its Amount column so that new invoice rows are included when the table expands.',
  },
  {
    id: 'city-balance',
    sheet: invoices,
    title: 'Pune receivables',
    prompt:
      'A customer support lead in Pune asks for the total still open in that city. Include invoices that are not late yet.',
    formula: '=SUMIFS(D2:D7,B2:B7,"Pune",C2:C7,"Open")',
    distractors: ['=SUMIFS(D2:D7,B2:B7,"Pune")', '=SUMIFS(D2:D7,B2:B7,"Pune",E2:E7,">0")'],
    answer: sum(
      invoiceRows.filter((row) => row[1] === 'Pune' && row[2] === 'Open'),
      3,
    ),
    unit: '₹',
    hint: 'Use separate tests for the city and the payment status.',
    explanation:
      'Rows 4, 5 and 7 meet both conditions. ₹9,750 + ₹6,250 + ₹13,000 gives a Pune balance of ₹29,000.',
    pitfall: 'A days-late test would exclude I-404 even though it is still open.',
    followUp: 'How would you let the manager change cities without editing the formula?',
    sampleAnswer:
      'I would put the chosen city in a labelled cell such as G2, then use G2 as the city criterion. I would check the result against a filtered list.',
  },
  {
    id: 'late-count',
    sheet: invoices,
    title: 'Collections call list',
    prompt:
      'How many open invoices are at least eight days late? Select a formula to count the invoices that need a call.',
    formula: '=COUNTIFS(C2:C7,"Open",E2:E7,">=8")',
    distractors: ['=COUNTIFS(C2:C7,"Open",E2:E7,">8")', '=COUNTIFS(C2:C7,"Open")'],
    answer: invoiceRows.filter((row) => row[2] === 'Open' && row[4] >= 8).length,
    unit: 'invoices',
    hint: 'An invoice exactly eight days late qualifies.',
    explanation: 'Both I-402 and I-406 have status Open and show 8 days late. The count is 2.',
    pitfall: 'A strict greater-than test drops both invoices on the boundary.',
    followUp: 'Would this result also give you the number of customers to contact?',
    sampleAnswer:
      'One customer may have several invoices. I would add a customer ID, filter the qualifying invoices and count distinct customer IDs.',
  },
  {
    id: 'collection-rate',
    sheet: invoices,
    title: 'Collection percentage',
    prompt:
      'What percentage of billed rupees has been collected? Use a percentage-formatted result cell and enter the percentage to two decimal places.',
    formula: '=SUMIFS(D2:D7,C2:C7,"Paid")/SUM(D2:D7)',
    distractors: ['=COUNTIFS(C2:C7,"Paid")/6', '=SUMIFS(D2:D7,C2:C7,"Open")/SUM(D2:D7)'],
    answer: Number(((100 * sum(paid, 3)) / sum(invoiceRows, 3)).toFixed(2)),
    unit: '%',
    hint: 'Compare money collected with money billed. Invoice sizes vary.',
    explanation:
      '₹17,000 divided by ₹64,000 is 0.265625. Percentage formatting displays 26.56% to two decimal places.',
    pitfall: 'Two paid invoices out of six gives 33.33% by count, a different measure.',
    followUp: 'What would happen if partial payments were allowed?',
    sampleAnswer:
      'I would track the amount actually received against each invoice. I would sum those receipts and divide by total billings for the same group of invoices.',
  },
  {
    id: 'exact-cost',
    sheet: stock,
    title: 'Exact unit cost',
    prompt:
      'A supplier invoice lists SKU ST-11. Use VLOOKUP with an exact match to retrieve its unit cost from the stock sheet.',
    formula: '=VLOOKUP("ST-11",A2:E6,5,FALSE)',
    distractors: ['=VLOOKUP("ST-11",A2:E6,4,FALSE)', '=VLOOKUP("ST-11",A2:E6,3,FALSE)'],
    answer: stockRows.find((row) => row[0] === 'ST-11')[4],
    unit: '₹',
    hint: 'Count the return column from the first column in the lookup table.',
    explanation:
      'ST-11 identifies the stapler in row 5. Unit cost is in the fifth column of A:E, so the result is ₹110. FALSE requires an exact match.',
    pitfall:
      'Column 4 gives the reorder point of 10 units. It is easy to mistake that number for a price.',
    followUp: 'What would you check if the SKU returned a missing-value error?',
    sampleAnswer:
      'I would check that the SKU exists in column A, inspect it for extra spaces and compare the stored codes before changing the lookup.',
  },
  {
    id: 'quantity-lookup',
    sheet: stock,
    title: 'Stock availability',
    prompt:
      'A colleague using Microsoft 365 asks how many units of ST-22 are on hand. Choose the XLOOKUP that retrieves the quantity.',
    formula: '=XLOOKUP("ST-22",A2:A6,C2:C6)',
    distractors: ['=XLOOKUP("ST-22",A2:A6,D2:D6)', '=XLOOKUP("ST-22",A2:A6,E2:E6)'],
    answer: stockRows.find((row) => row[0] === 'ST-22')[2],
    unit: 'units',
    hint: 'Match the SKU in column A. Read the heading of the return range.',
    explanation:
      'The exact match is row 4. XLOOKUP takes the corresponding result from C4, which is 9 registers.',
    pitfall:
      'Returning column D shows the threshold of 15 units. That would overstate available stock.',
    followUp: 'What would you use if your team had Excel 2019 without XLOOKUP?',
    sampleAnswer:
      'Here the SKU is the leftmost column, so I could use =VLOOKUP("ST-22",A2:E6,3,FALSE) and verify that it returns 9.',
  },
  {
    id: 'reorder',
    sheet: stock,
    title: 'Reorder threshold',
    prompt:
      'Order 24 markers when stock reaches or falls below the reorder point. Otherwise order zero. Calculate the order quantity for row 3.',
    formula: '=IF(C3<=D3,24,0)',
    distractors: ['=IF(C3<D3,24,0)', '=IF(C3<=D3,0,24)'],
    answer: marker[2] <= marker[3] ? 24 : 0,
    unit: 'units',
    hint: 'Check what happens when stock and the threshold are equal.',
    explanation:
      'C3 and D3 are both 12. The condition includes equality, so the first IF result applies and the order is 24 units.',
    pitfall: 'A strict less-than rule misses the point at which this business wants to order.',
    followUp: 'How would you test the rule before applying it to every item?',
    sampleAnswer:
      'For a threshold of 12 I would test stock levels 11, 12 and 13. The expected orders are 24, 24 and 0 units.',
  },
  {
    id: 'stock-value',
    sheet: stock,
    title: 'Value of register stock',
    prompt:
      'For a stock count, calculate the total cost of the registers physically on hand in row 4.',
    formula: '=C4*E4',
    distractors: ['=D4*E4', '=C4+D4'],
    answer: register[2] * register[4],
    unit: '₹',
    hint: 'Identify the quantity actually counted and the cost of one unit.',
    explanation:
      'There are 9 registers at ₹65 each. Multiplication gives an inventory cost of ₹585.',
    pitfall:
      'The reorder point tells you when to buy more. Using it as the quantity would produce ₹975.',
    followUp: 'How would you calculate the total for all five items?',
    sampleAnswer:
      'I would put the formula in F4, use relative references for the corresponding cells in every other row, then total F2 through F6. I would verify one line by hand.',
  },
  {
    id: 'variance',
    sheet: expenses,
    title: 'Monthly budget variance',
    prompt:
      'Report the net May variance across the five categories. Show overspending as positive and underspending as negative.',
    formula: '=SUM(D2:D6)-SUM(C2:C6)',
    distractors: ['=SUM(C2:C6)-SUM(D2:D6)', '=SUM(D2:D6)-SUM(B2:B6)'],
    answer: sum(costs, 3) - sum(costs, 2),
    unit: '₹',
    hint: 'Start with the actual May total and subtract the approved May budget.',
    explanation:
      'The actual total is ₹30,000 and the budget is ₹29,500. The branch is ₹500 over budget.',
    pitfall:
      'Subtracting the April total would measure a change over time instead of performance against budget.',
    followUp: 'Why might a small overall variance hide an issue?',
    sampleAnswer:
      'Freight alone is ₹700 over budget. Savings on supplies and repairs offset part of it. I would show category differences beside the total.',
  },
  {
    id: 'savings',
    sheet: expenses,
    title: 'Savings on supplies',
    prompt:
      'Use the sign convention on the sheet. What is the May variance for supplies in row 3? Include the sign.',
    formula: '=D3-C3',
    distractors: ['=C3-D3', '=D3-B3'],
    answer: costs[1][3] - costs[1][2],
    unit: '₹',
    hint: 'A cost below budget should produce a negative variance.',
    explanation:
      '₹2,850 spent minus ₹3,500 budgeted gives −₹650. The negative variance represents an underspend.',
    pitfall:
      'Reporting only the absolute difference hides whether the branch saved money or overspent.',
    followUp: 'Can you conclude that the team became more efficient?',
    sampleAnswer:
      'I would check purchase volumes and invoice dates before drawing that conclusion. An invoice arriving next month can also reduce this month’s total.',
  },
  {
    id: 'freight-change',
    sheet: expenses,
    title: 'Freight cost growth',
    prompt:
      'What was the percentage change in actual freight cost from April to May? Choose a formula for a percentage-formatted cell.',
    formula: '=(D2-B2)/B2',
    distractors: ['=(D2-B2)/D2', '=(D2-C2)/C2'],
    answer: (100 * (freight[3] - freight[1])) / freight[1],
    unit: '%',
    hint: 'Divide the difference by the original month’s actual expense.',
    explanation:
      'Freight rose by ₹1,200 from an April base of ₹8,000. The ratio is 0.15, displayed as 15%.',
    pitfall:
      'Dividing by the new month uses a different base. Comparing with the budget answers another question.',
    followUp: 'How would you handle a category with zero April spend?',
    sampleAnswer:
      'Growth relative to zero is undefined. I would flag the missing comparison base and report the rupee change separately.',
  },
  {
    id: 'mean-expense',
    sheet: expenses,
    title: 'Average expense per category',
    prompt:
      'Calculate the average May actual expense across all five categories, rounded to the nearest rupee.',
    formula: '=ROUND(AVERAGE(D2:D6),0)',
    distractors: ['=ROUND(AVERAGE(C2:C6),0)', '=ROUND(AVERAGE(D2:D5),0)'],
    answer: Math.round(sum(costs, 3) / costs.length),
    unit: '₹',
    hint: 'Find the May actual column and check that your range reaches utilities.',
    explanation:
      'All five numbers in D2:D6 sum to ₹30,000. Dividing by five gives an average of ₹6,000.',
    pitfall:
      'A blank cell is ignored by AVERAGE, while a numeric zero contributes to the count. Confirm how the team records a month with no spend.',
    followUp: 'Would you use that average as next month’s budget for each category?',
    sampleAnswer:
      'I would start with each category’s own history. Travel and freight are both much higher than the overall mean, so a single allocation would distort them.',
  },
]

export const excelSources = [
  ...['SUM', 'SUMIFS', 'COUNTIFS', 'IF', 'VLOOKUP', 'XLOOKUP', 'ROUND', 'AVERAGE'].map((name) => [
    name,
    'https://support.microsoft.com/en-us/excel/functions/' + name.toLowerCase() + '-function',
  ]),
  ['Percentages', 'https://support.microsoft.com/en-us/excel/calculate-percentages'],
]

export function formulaChoices(item) {
  const choices = [...item.distractors]
  const index = item.id.split('').reduce((n, c) => n + c.charCodeAt(0), 0) % 3
  choices.splice(index, 0, item.formula)
  return choices
}

export function resultNumber(text, unit) {
  if (typeof text !== 'string' || text.length > 32) return null
  let value = text.trim().replace('−', '-')
  if (unit === '₹') value = value.replace(/^([+-]?)₹\s*/, '$1')
  if (unit === '%') value = value.replace(/\s*%$/, '')
  // Accept plain numbers and correctly grouped Indian or international thousands.
  if (!/^[+-]?(?:\d+|\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})+,\d{3})(?:\.\d{1,2})?$/.test(value))
    return null
  const amount = Number(value.replaceAll(',', ''))
  return Number.isSafeInteger(Math.round(amount * 100)) ? amount : null
}

export function checkExcel(item, formula, text) {
  const value = resultNumber(text, item.unit)
  const formulaMatches = item.formula === formula
  const numberMatches = value === item.answer
  return {
    formulaMatches,
    numberMatches,
    validNumber: value !== null,
    passed: formulaMatches && numberMatches,
  }
}

export function resultLabel({ answer, unit }) {
  const n = Math.abs(answer).toLocaleString('en-IN')
  if (unit === '₹') return (answer < 0 ? '−' : '') + '₹' + n
  return n + (unit === '%' ? '%' : ' ' + unit)
}

export function caseIndex(param) {
  const n = Number(param)
  return Number.isInteger(n) && n > 0 && n <= excelCases.length ? n - 1 : 0
}

export function worksheetText(sheet) {
  return [sheet.columns, ...sheet.rows].map((row) => row.join('\t')).join('\n')
}
