import test from 'node:test'
import assert from 'node:assert/strict'
import {
  excelCases,
  excelSources,
  caseIndex,
  formulaChoices,
  resultNumber,
  resultLabel,
  checkExcel,
  worksheetText,
} from '../src/student/excelCases.js'

test('the three workbooks give the expected business results', () => {
  const expected = [64000, 29000, 2, 26.56, 110, 9, 24, 585, 500, -650, 15, 6000]
  assert.deepEqual(
    excelCases.map((item) => item.answer),
    expected,
  )
  assert.equal(new Set(excelCases.map((item) => item.id)).size, 12)
  for (const item of excelCases) {
    const choices = formulaChoices(item)
    assert.equal(new Set(choices).size, 3)
    assert(choices.includes(item.formula))
    assert(choices.every((choice) => choice.startsWith('=')))
    assert(item.followUp.endsWith('?') && item.sampleAnswer && item.pitfall)
    assert(checkExcel(item, item.formula, String(item.answer)).passed)
    for (const formula of item.distractors)
      assert.equal(checkExcel(item, formula, String(item.answer)).passed, false)
    assert.equal(checkExcel(item, item.formula, String(item.answer + 1)).passed, false)
    assert.equal(checkExcel(item, item.formula, '').passed, false)
  }
})

test('the numeric check handles Indian grouping, signed amounts and percentage display', () => {
  for (const [text, unit, answer] of [
    ['₹1,20,000', '₹', 120000],
    ['-₹650', '₹', -650],
    ['−650.00', '₹', -650],
    ['₹-650', '₹', -650],
    ['26.56%', '%', 26.56],
    ['2', 'invoices', 2],
  ]) {
    assert.equal(resultNumber(text, unit), answer)
  }
  for (const text of [
    '',
    '  ',
    '+',
    'NaN',
    'Infinity',
    '1,2,3',
    '100x',
    '0x10',
    '1e3',
    '12.5%',
    '1.001',
    '=SUM(D2:D7)',
    '1+2',
    '₹₹55',
  ]) {
    assert.equal(resultNumber(text, '₹'), null)
  }
  assert.equal(resultLabel(excelCases[9]), '−₹650')
  assert.equal(resultLabel(excelCases[3]), '26.56%')
  assert.equal(checkExcel(excelCases[3], excelCases[3].formula, '0.265625').passed, false)
})

test('worksheet copies preserve cell addresses with no executable cells', () => {
  const sheets = new Set(excelCases.map((item) => item.sheet))
  assert.equal(sheets.size, 3)
  for (const sheet of sheets) {
    const rows = worksheetText(sheet)
      .split('\n')
      .map((row) => row.split('\t'))
    assert.deepEqual(rows[0], sheet.columns)
    assert.equal(rows.length, sheet.rows.length + 1)
    for (const row of rows) {
      assert.equal(row.length, sheet.columns.length)
      assert(row.every((cell) => !/^[-+=@]/.test(cell)))
    }
  }
  assert.equal(worksheetText(excelCases[0].sheet).split('\n')[6].split('\t')[3], '13000')
})

test('deep links resolve safely and every Excel function has a Microsoft source', () => {
  assert.equal(caseIndex('12'), 11)
  for (const bad of [null, '', 'NaN', '-1', '13', '1.5']) assert.equal(caseIndex(bad), 0)
  for (const [, url] of excelSources)
    assert.equal(new URL(url).origin, 'https://support.microsoft.com')
  const labels = new Set(excelSources.map(([label]) => label))
  for (const item of excelCases) {
    for (const [, name] of item.formula.matchAll(/([A-Z]+)\(/g)) assert(labels.has(name), name)
  }
})
