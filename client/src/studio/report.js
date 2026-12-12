// Google Search Console exports a CSV for each dimension. Only read the selected file locally.
export function readReport(text) {
  if (text.length > 2_000_000) throw new Error('Use a CSV under 2 MB.')
  let quoted = false,
    value = '',
    row = []
  const lines = []
  text = text.replace(/^\uFEFF/, '') + '\n'
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (c === '"') {
      if (quoted && text[i + 1] === '"') {
        value += '"'
        i++
      } else quoted = !quoted
    } else if (!quoted && (c === ',' || c === '\n')) {
      row.push(value.trim())
      value = ''
      if (c === '\n') {
        if (row.some(Boolean)) lines.push(row)
        row = []
      }
    } else value += c
    if (row.length > 40 || lines.length > 10001)
      throw new Error('Use a smaller Search Console export.')
  }
  const header = lines.shift()?.map((x) => x.toLowerCase()) || []
  const column = header.findIndex((name) => /^(top )?(pages?|queries|query)$/.test(name))
  const keys = ['clicks', 'impressions', 'position'].map((k) => header.indexOf(k))
  if (quoted || column === -1 || keys.includes(-1))
    throw new Error(
      'Choose Queries.csv or Pages.csv from an English Search Console performance export.',
    )
  const rows = lines.map((r) => {
    const [clicks, impressions, position] = keys.map((k) =>
      r[k] ? Number(r[k].replaceAll(',', '')) : NaN,
    )
    if (
      !r[column] ||
      ![clicks, impressions, position].every(Number.isFinite) ||
      clicks < 0 ||
      clicks > impressions ||
      position < 0
    )
      throw new Error('Check the numbers in this file.')
    return {
      label: r[column],
      clicks,
      impressions,
      position,
      ctr: impressions ? (100 * clicks) / impressions : 0,
    }
  })
  if (!rows.length) throw new Error('No rows yet. Try a longer date range.')
  return { type: header[column].includes('page') ? 'Pages' : 'Queries', rows }
}
