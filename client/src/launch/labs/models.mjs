export const students = ['Asha', 'Rishi', 'Tara']
export const initialRows = [
  [1, 'SQL'],
  [1, 'React'],
  [2, 'Git'],
]
export function workshopJoin(rows, left, topic, placement) {
  const result = []
  for (const [i, name] of students.entries()) {
    const matches = rows
      .map(([student, title], k) => ({ student, title, id: k + 1 }))
      .filter((r) => r.student === i + 1 && (!topic || placement === 'WHERE' || r.title === topic))
    if (!matches.length && left) matches.push({ id: null, title: null })
    for (const { title, id } of matches) {
      if (topic && placement === 'WHERE' && title !== topic) continue
      result.push([i + 1, name, id, title])
    }
  }
  return result
}
export function queryText(left, topic, placement) {
  const filter = topic ? "a.topic = '" + topic + "'" : ''
  return [
    'SELECT s.id, s.name, a.id AS visit, a.topic',
    'FROM students AS s',
    (left ? 'LEFT' : 'INNER') + ' JOIN attendance AS a',
    '  ON s.id = a.student' + (filter && placement === 'ON' ? ' AND ' + filter : ''),
    ...(filter && placement === 'WHERE' ? ['WHERE ' + filter] : []),
    'ORDER BY s.id, a.id;',
  ].join('\n')
}

export function findMatches(pattern, flags, input) {
  if (pattern.length > 160 || input.length > 1600)
    throw Error('Keep the pattern under 161 characters and text under 1,601.')
  if (!pattern) throw Error('Enter a pattern, without the outer slashes.')
  if (!/^[gimsu]*$/.test(flags)) throw Error('Use only the g, i, m, s and u flags.')
  const rx = new RegExp(pattern, flags)
  const single = () => {
    const match = rx.exec(input)
    return match ? [match] : []
  }
  const list = []
  for (const match of rx.global ? input.matchAll(rx) : single()) {
    if (list.length === 100) return { list, more: true }
    list.push({ at: match.index, full: match[0], groups: match.slice(1, 9) })
  }
  return { list, more: false }
}

const files = ['title', 'subtitle']
export function initialGit() {
  const first = { title: 'Campus days', subtitle: 'Practice together' }
  return {
    work: first,
    staged: first,
    branch: 'main',
    branches: { main: 0 },
    commits: [{ parents: [], message: 'Start the campus site', snapshot: first }],
    log: [['Initial commit', 'C0 on main']],
  }
}
export function compare(snapshot, other) {
  return files.filter((file) => snapshot[file] !== other[file])
}
function ancestry(commits, start) {
  const seen = new Set(),
    stack = [start]
  while (stack.length) {
    const id = stack.pop()
    if (seen.has(id)) continue
    seen.add(id)
    stack.push(...commits[id].parents)
  }
  return seen
}
export function applyGit(repo, action, arg) {
  const { commits, work, staged, branch, branches } = repo,
    head = branches[branch]
  const snapshot = commits[head].snapshot
  const modified = compare(work, staged),
    stagedFiles = compare(staged, snapshot)
  function set(patch, cmd, what) {
    return { ...repo, ...patch, log: [[cmd, what], ...repo.log.slice(0, 9)] }
  }
  function record(message, cmd, parents, saved, merged = false) {
    if (commits.length >= 30) throw Error('The exercise holds 30 commits. Reset the repository to continue.')
    const id = commits.length
    return set(
      {
        commits: [...commits, { parents, message, snapshot: saved }],
        branches: { ...branches, [branch]: id },
        staged: saved,
        work: merged ? saved : work,
      },
      cmd,
      'Created C' + id + ' on ' + branch + '.',
    )
  }
  switch (action) {
    case 'edit': {
      if (!files.includes(arg.file) || arg.value.length > 48)
        throw Error('Edit a title or subtitle up to 48 characters.')
      return { ...repo, work: { ...work, [arg.file]: arg.value } }
    }
    case 'stage': {
      if (!modified.length) throw Error('Change the working copy first.')
      return set({ staged: work }, 'git add .', 'Staged ' + modified.join(' and ') + '.')
    }
    case 'commit': {
      if (!stagedFiles.length) throw Error('Stage a change before committing.')
      if (!arg.trim() || arg.length > 60) throw Error('Use a commit message with 1–60 characters.')
      return record(arg.trim(), 'git commit -m ' + JSON.stringify(arg.trim()), [head], staged)
    }
    case 'branch': {
      if (!/^[a-z][a-z0-9-]{0,18}$/.test(arg) || arg === 'head')
        throw Error('Start with a lowercase letter. Use up to 19 letters, digits or hyphens. Avoid head.')
      if (Object.hasOwn(branches, arg)) throw Error('That branch exists. Switch to it instead.')
      if (Object.keys(branches).length >= 6) throw Error('Use up to six branches in one exercise.')
      return set(
        { branch: arg, branches: { ...branches, [arg]: head } },
        'git switch -c ' + arg,
        'Created a new pointer to C' + head + '.',
      )
    }
  }
  if (!Object.hasOwn(branches, arg) || arg === branch) throw Error('Select a different branch.')
  if (stagedFiles.length || modified.length)
    throw Error('For this exercise, commit all changes before switching or merging.')
  const target = branches[arg],
    other = commits[target].snapshot
  if (action === 'switch')
    return set({ branch: arg, work: other, staged: other }, 'git switch ' + arg, 'Loaded C' + target + '.')
  if (action !== 'merge') throw Error('Unsupported action.')
  const cmd = 'git merge ' + arg
  const ours = ancestry(commits, head),
    theirs = ancestry(commits, target)
  if (ours.has(target)) return set({}, cmd, 'Already up to date.')
  if (theirs.has(head))
    return set(
      { branches: { ...branches, [branch]: target }, work: other, staged: other },
      cmd,
      'Fast-forward to C' + target + ' without a new commit.',
    )
  const bases = [...ours].filter((id) => theirs.has(id))
  const best = bases.filter((id) => !bases.some((b) => b !== id && ancestry(commits, b).has(id)))
  if (best.length !== 1)
    throw Error('Multiple merge bases are outside this simulation. Reset to try another path.')
  const base = commits[best[0]].snapshot,
    merged = { ...snapshot }
  for (const file of files) {
    if (other[file] === base[file]) continue
    if (snapshot[file] !== base[file] && snapshot[file] !== other[file])
      throw Error(
        'Conflict in ' +
          file +
          '. Both branches changed this line. In this simulator, edit and commit the same value on one branch, then retry.',
      )
    merged[file] = other[file]
  }
  return record('Merge ' + arg + ' into ' + branch, cmd, [head, target], merged, true)
}

export const services = {
  browser: ['Browser', 'Starts a page request.'],
  balancer: ['Balancer', 'Splits load between two APIs.'],
  api1: ['API A', 'Handles application logic.'],
  api2: ['API B', 'A second API for capacity.'],
  cache: ['Cache', 'Stores frequently read results.'],
  db: ['Database', 'Source of truth for each result.'],
}
export const coordinates = {
  browser: [0.04, 0.44],
  balancer: [0.04, 0.06],
  api1: [0.49, 0.05],
  api2: [0.92, 0.39],
  cache: [0.42, 0.68],
  db: [0.94, 0.94],
}
export const starterEdges = [
  ['browser', 'api1'],
  ['api1', 'db'],
]
export const scaledEdges = [
  ['browser', 'balancer'],
  ['balancer', 'api1'],
  ['balancer', 'api2'],
  ['api1', 'cache'],
  ['api2', 'cache'],
  ['api1', 'db'],
  ['api2', 'db'],
]
export function connect(edges, from, to) {
  if (!Object.hasOwn(services, from) || !Object.hasOwn(services, to)) throw Error('Choose two services.')
  if (from === to) throw Error('Choose a different destination.')
  if (edges.some((e) => e[0] === from && e[1] === to)) throw Error('This connection already exists.')
  if (edges.length >= 12) throw Error('Remove an edge to stay within 12 connections.')
  return [...edges, [from, to]]
}
export function evaluateBoard(edges, rate, reads, hits) {
  const has = (from, to) => edges.some((e) => e[0] === from && e[1] === to)
  const outgoing = (id) => edges.filter((e) => e[0] === id).map((e) => e[1])
  const allowed = {
    browser: ['balancer', 'api1', 'api2'],
    balancer: ['api1', 'api2'],
    api1: ['cache', 'db'],
    api2: ['cache', 'db'],
    cache: [],
    db: [],
  }
  const invalid = edges.filter(([from, to]) => !allowed[from].includes(to))
  const balanced = has('browser', 'balancer')
  const apis = allowed.balancer.filter((api) => has(balanced ? 'balancer' : 'browser', api))
  const notices = []
  if (invalid.length)
    notices.push(
      'Use application-managed caching. Remove ' +
        invalid.map(([a, b]) => services[a][0] + ' → ' + services[b][0]).join(', ') +
        '.',
    )
  if (outgoing('browser').length !== 1)
    notices.push('Give the browser one entry point, a balancer or a single API.')
  if (!balanced && outgoing('balancer').length) notices.push('The balancer is disconnected from the browser.')
  if (!apis.length) notices.push('Route traffic to at least one API.')
  for (const api of allowed.balancer) {
    if (apis.includes(api) && !has(api, 'db'))
      notices.push(services[api][0] + ' needs a direct database connection for writes and misses.')
    if (!apis.includes(api) && outgoing(api).length)
      notices.push(services[api][0] + ' has no incoming traffic. Connect or remove its outgoing links.')
  }
  if (notices.length) return { notices }
  const readsPer = (rate * reads) / 100
  const cached = apis.filter((api) => has(api, 'cache')).length
  const served = (readsPer * (cached / apis.length) * hits) / 100
  return {
    notices,
    apis: apis.length,
    served,
    writes: rate - readsPer,
    dbReads: readsPer - served,
    dbLoad: rate - served,
    perApi: rate / apis.length,
    cached,
  }
}
