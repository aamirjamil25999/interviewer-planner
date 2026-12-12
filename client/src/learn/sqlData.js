// Fictional rows. The schema explorer and the disposable SQLite database use the same source.
export const tables = {
  applicants: {
    columns: ['id', 'name', 'role', 'score'],
    rows: [
      [1, 'Asha', 'Design', 81],
      [2, 'Riya', 'QA', 79],
      [3, 'Farah', 'QA', 92],
      [4, 'Vikram', 'Design', 72],
      [5, 'Neel', 'QA', 85],
    ],
  },
  interviews: {
    columns: ['applicant_id', 'round'],
    rows: [
      [1, 'HR'],
      [1, 'Tech'],
      [3, 'Tech'],
      [5, 'HR'],
    ],
  },
  students: {
    columns: ['id', 'name', 'city', 'email', 'mentor_id'],
    rows: [
      [1, 'Asha Rai', 'Pune', 'ASHA@campus.test', null],
      [2, 'Riya Paul', 'Delhi', 'riya@campus.test', 1],
      [3, 'Farah Ali', 'Pune', 'farah@alumni.test', 1],
      [4, 'Vikram Das', null, 'vikram@campus.test', 2],
      [5, 'Neel Roy', 'Delhi', null, 2],
      [6, 'Isha Rao', 'Kochi', 'isha@campus.test', 3],
      [7, 'Aman Dey', 'Pune', 'aman@alumni.test', null],
      [8, 'Nora Pal', null, null, 3],
    ],
  },
  attempts: {
    columns: ['id', 'student_id', 'topic', 'taken', 'points', 'minutes'],
    rows: [
      [1, 1, 'SQL', '2026-01-28', 68, 20],
      [2, 2, 'SQL', '2026-01-28', 72, 25],
      [3, 3, 'Java', '2026-01-30', 90, 31],
      [4, 1, 'SQL', '2026-02-01', 80, 21],
      [5, 5, 'Java', '2026-02-02', 70, 22],
      [6, 3, 'SQL', '2026-02-02', 93, 18],
      [7, 2, 'SQL', '2026-02-03', 72, 18],
      [8, 6, 'Java', '2026-02-03', 90, 31],
      [9, 1, 'Java', '2026-02-03', 84, 27],
      [10, 5, 'SQL', '2026-02-05', 64, 27],
      [11, 4, 'Java', '2026-02-06', 40, 22],
      [12, 2, 'SQL', '2026-02-09', 88, 23],
      [13, 3, 'SQL', '2026-02-09', 93, 17],
      [14, 6, 'Java', '2026-02-12', 86, 30],
      [15, 5, 'SQL', '2026-02-13', 80, 20],
    ],
  },
  customers: {
    columns: ['id', 'name', 'city'],
    rows: [
      [1, 'Devi', 'Goa'],
      [2, 'Iram', 'Delhi'],
      [3, 'Jay', 'Pune'],
      [4, 'Dev', 'Pune'],
      [5, 'Sumit', 'Goa'],
      [6, 'Tara', 'Kochi'],
    ],
  },
  orders: {
    columns: ['id', 'customer_id', 'placed', 'status', 'amount'],
    rows: [
      [101, 1, '2026-01-02', 'paid', 600],
      [102, 2, '2026-01-04', 'paid', 140],
      [103, 3, '2026-01-10', 'cancelled', 1200],
      [104, 1, '2026-01-15', 'paid', 300],
      [105, 5, '2026-01-17', 'paid', 600],
      [106, 4, '2026-02-05', 'paid', 300],
      [107, 2, '2026-02-08', 'paid', 100],
      [108, 5, '2026-02-10', 'pending', 500],
      [109, 1, '2026-02-10', 'cancelled', 200],
      [110, 4, '2026-02-11', 'paid', 800],
      [111, 1, '2026-02-11', 'paid', 100],
      [112, 2, '2026-02-15', 'pending', 700],
    ],
  },
  products: {
    columns: ['id', 'product', 'category', 'price'],
    rows: [
      [1, 'Book', 'Study', 300],
      [2, 'Pen', 'Study', 20],
      [3, 'Mouse', 'Tech', 500],
      [4, 'Cable', 'Tech', 100],
      [5, 'Bottle', 'Home', 200],
      [6, 'Lamp', 'Home', 500],
    ],
  },
  lines: {
    columns: ['order_id', 'product_id', 'qty'],
    rows: [
      [101, 1, 2],
      [102, 2, 2],
      [102, 4, 1],
      [103, 1, 4],
      [104, 1, 1],
      [105, 3, 1],
      [105, 4, 1],
      [106, 5, 1],
      [106, 4, 1],
      [107, 2, 5],
      [108, 3, 1],
      [109, 5, 1],
      [110, 3, 1],
      [110, 1, 1],
      [111, 4, 1],
      [112, 3, 1],
      [112, 5, 1],
    ],
  },
  offers: {
    columns: ['id', 'student_id', 'company', 'salary', 'accepted'],
    rows: [
      [1, 1, 'Orbit', 750000, 1],
      [2, 2, 'Larch', 820000, 0],
      [3, 3, 'Orbit', 900000, 0],
      [4, 3, 'Larch', 920000, 1],
      [5, 5, 'Larch', 820000, null],
      [6, 6, 'Orbit', 900000, 1],
      [7, 1, 'Larch', 710000, 0],
      [8, 4, 'Orbit', 680000, null],
    ],
  },
}
function literal(value) {
  return value === null
    ? 'NULL'
    : typeof value === 'number'
      ? String(value)
      : "'" + value.replaceAll("'", "''") + "'"
}
function createTable([name, { columns, rows }]) {
  const fields = columns.map(
    (column, i) =>
      column + (typeof rows.find((r) => r[i] !== null)[i] === 'number' ? ' INTEGER' : ' TEXT'),
  )
  const data = rows.map((row) => '(' + row.map(literal).join(',') + ')')
  return (
    'CREATE TABLE ' +
    name +
    '(' +
    fields.join(',') +
    '); INSERT INTO ' +
    name +
    ' VALUES ' +
    data.join(',') +
    ';'
  )
}
export const setup =
  Object.entries(tables).map(createTable).join('\n') + '\nPRAGMA query_only = ON;'
