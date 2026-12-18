const HUBS = {
  javascript: [
    { site: 'W3Schools', url: 'https://www.w3schools.com/js/default.asp' },
    { site: 'GeeksforGeeks', url: 'https://www.geeksforgeeks.org/javascript/' },
    { site: 'Javatpoint', url: 'https://www.javatpoint.com/javascript-tutorial' },
  ],
  react: [
    { site: 'W3Schools', url: 'https://www.w3schools.com/react/default.asp' },
    { site: 'GeeksforGeeks', url: 'https://www.geeksforgeeks.org/reactjs/' },
    { site: 'Javatpoint', url: 'https://www.javatpoint.com/reactjs-tutorial' },
  ],
  node: [
    { site: 'W3Schools', url: 'https://www.w3schools.com/nodejs/default.asp' },
    { site: 'GeeksforGeeks', url: 'https://www.geeksforgeeks.org/nodejs/' },
    { site: 'Javatpoint', url: 'https://www.javatpoint.com/nodejs-tutorial' },
  ],
  express: [
    { site: 'W3Schools', url: 'https://www.w3schools.com/nodejs/nodejs_express.asp' },
    { site: 'GeeksforGeeks', url: 'https://www.geeksforgeeks.org/express-js/' },
    { site: 'Javatpoint', url: 'https://www.javatpoint.com/expressjs-tutorial' },
  ],
  htmlcss: [
    { site: 'W3Schools', url: 'https://www.w3schools.com/html/default.asp' },
    { site: 'GeeksforGeeks', url: 'https://www.geeksforgeeks.org/html-css/' },
    { site: 'Javatpoint', url: 'https://www.javatpoint.com/html-tutorial' },
  ],
  sql: [
    { site: 'W3Schools', url: 'https://www.w3schools.com/sql/default.asp' },
    { site: 'GeeksforGeeks', url: 'https://www.geeksforgeeks.org/sql-tutorial/' },
    { site: 'Javatpoint', url: 'https://www.javatpoint.com/sql-tutorial' },
  ],
  mongodb: [
    { site: 'W3Schools', url: 'https://www.w3schools.com/mongodb/index.php' },
    { site: 'GeeksforGeeks', url: 'https://www.geeksforgeeks.org/mongodb/' },
    { site: 'Javatpoint', url: 'https://www.javatpoint.com/mongodb-tutorial' },
  ],
  python: [
    { site: 'W3Schools', url: 'https://www.w3schools.com/python/default.asp' },
    { site: 'GeeksforGeeks', url: 'https://www.geeksforgeeks.org/python-programming-language/' },
    { site: 'Javatpoint', url: 'https://www.javatpoint.com/python-tutorial' },
  ],
  java: [
    { site: 'W3Schools', url: 'https://www.w3schools.com/java/default.asp' },
    { site: 'GeeksforGeeks', url: 'https://www.geeksforgeeks.org/java/' },
    { site: 'Javatpoint', url: 'https://www.javatpoint.com/java-tutorial' },
  ],
  dsa: [
    { site: 'W3Schools', url: 'https://www.w3schools.com/dsa/index.php' },
    { site: 'GeeksforGeeks', url: 'https://www.geeksforgeeks.org/dsa-tutorial-learn-data-structures-and-algorithms/' },
    { site: 'Javatpoint', url: 'https://www.javatpoint.com/data-structure-tutorial' },
  ],
  git: [
    { site: 'W3Schools', url: 'https://www.w3schools.com/git/default.asp' },
    { site: 'GeeksforGeeks', url: 'https://www.geeksforgeeks.org/git-tutorial/' },
    { site: 'Javatpoint', url: 'https://www.javatpoint.com/git' },
  ],
  oops: [
    { site: 'W3Schools', url: 'https://www.w3schools.com/java/java_oop.asp' },
    { site: 'GeeksforGeeks', url: 'https://www.geeksforgeeks.org/object-oriented-programming-oops-concept-in-java/' },
    { site: 'Javatpoint', url: 'https://www.javatpoint.com/java-oops-concepts' },
  ],
  systemdesign: [
    { site: 'GeeksforGeeks', url: 'https://www.geeksforgeeks.org/system-design-tutorial/' },
    { site: 'GeeksforGeeks', url: 'https://www.geeksforgeeks.org/system-design/caching-system-design/' },
    { site: 'Javatpoint', url: 'https://www.javatpoint.com/system-design-tutorial' },
  ],
  cloud: [
    { site: 'W3Schools', url: 'https://www.w3schools.com/aws/index.php' },
    { site: 'GeeksforGeeks', url: 'https://www.geeksforgeeks.org/cloud-computing/' },
    { site: 'Javatpoint', url: 'https://www.javatpoint.com/cloud-computing' },
  ],
  qa: [
    { site: 'W3Schools', url: 'https://www.w3schools.com/software-testing/index.php' },
    { site: 'GeeksforGeeks', url: 'https://www.geeksforgeeks.org/software-testing/' },
    { site: 'Javatpoint', url: 'https://www.javatpoint.com/software-testing' },
  ],
}

export function studyLinks(skill) {
  return (HUBS[skill] || HUBS.javascript).slice(0, 3)
}

const DOMAINS = [
  ['ecommerce checkout', ['ecommerce', 'e-commerce', 'cart', 'shopify', 'checkout', 'catalog', 'orders']],
  ['payments flow', ['payment', 'upi', 'fintech', 'wallet']],
  ['course platform', ['edtech', 'student', 'quiz']],
  ['delivery service', ['logistics', 'delivery', 'shipment', 'fleet', 'warehouse']],
  ['clinic app', ['health', 'hospital', 'patient', 'clinic', 'appointment']],
  ['analytics dashboard', ['dashboard', 'analytics', 'metrics', 'chart']],
  ['social feed', ['social', 'chat', 'feed', 'comment', 'notification']],
]

const CV_SKILLS = [
  ['javascript', ['javascript', 'js', 'es6', 'typescript']],
  ['react', ['react', 'next.js', 'nextjs', 'redux']],
  ['node', ['node', 'nodejs', 'node.js']],
  ['express', ['express', 'express.js']],
  ['htmlcss', ['html', 'css', 'tailwind', 'sass']],
  ['sql', ['sql', 'mysql', 'postgres', 'postgresql']],
  ['mongodb', ['mongo', 'mongodb']],
  ['python', ['python', 'django', 'flask', 'fastapi']],
  ['java', ['java', 'spring', 'spring boot']],
  ['dsa', ['dsa', 'leetcode', 'data structure', 'algorithm']],
  ['git', ['git', 'github', 'gitlab']],
  ['oops', ['oops', 'oop', 'object oriented']],
  ['systemdesign', ['system design', 'microservice', 'distributed']],
  ['cloud', ['aws', 'azure', 'gcp', 'cloud', 'docker', 'kubernetes', 'terraform']],
  ['qa', ['qa', 'quality assurance', 'selenium', 'testing', 'test case', 'cypress']],
]

export const SKILL_LIST = [
  { id: 'javascript', label: 'JavaScript' },
  { id: 'react', label: 'React' },
  { id: 'node', label: 'Node.js' },
  { id: 'express', label: 'Express' },
  { id: 'htmlcss', label: 'HTML & CSS' },
  { id: 'sql', label: 'SQL' },
  { id: 'mongodb', label: 'MongoDB' },
  { id: 'python', label: 'Python' },
  { id: 'java', label: 'Java' },
  { id: 'dsa', label: 'DSA' },
  { id: 'git', label: 'Git' },
  { id: 'oops', label: 'OOP' },
  { id: 'systemdesign', label: 'System Design' },
  { id: 'cloud', label: 'Cloud' },
  { id: 'qa', label: 'QA' },
]

export { ROLES } from './roles.js'

function c(label, aliases, fix, weight = 1) {
  return { label, aliases, fix, weight }
}

export const BANK = [
  {
    id: 'js-types',
    skill: 'javascript',
    topic: 'Types and equality',
    levels: ['beginner'],
    stretch: 'Also give a case where == is unexpectedly true, such as 0 == false.',
    prompts: [
      'In {domain}, a form sends the string "0" and another place sends the number 0. Explain == versus ===, and why this bug shows up. Give one example of each.',
      'A junior dev used == to compare a user id. Explain JavaScript types, truthy and falsy values, and when === is the right choice.',
    ],
    concepts: [
      c('Strict vs loose equality', ['strict', '===', '== '], '=== compares without type conversion. With ==, JavaScript may convert operands of different types before comparing.', 2),
      c('Type coercion', ['coerc', 'convert', 'string', 'number'], '"0" and 0 can be equal with == because the string is converted to a number.', 2),
      c('Falsy values', ['falsy', 'false', 'null', 'undefined', 'empty'], 'Name at least two falsy values: 0, empty string, null, undefined, or NaN.', 1),
    ],
  },
  {
    id: 'js-closure',
    skill: 'javascript',
    topic: 'Closures',
    levels: ['beginner', 'intermediate'],
    stretch: 'Make two counters and say why their counts stay separate.',
    prompts: [
      'Explain a closure using a counter. Why does the count survive after the outer function has returned? Tie the example to {domain}.',
      'Several buttons in {domain} need their own click counts without global variables. How do closures give each button private state, and what bug appears if they share one variable?',
    ],
    concepts: [
      c('Remembers outer variables', ['outer', 'enclosing', 'lexical', 'remember', 'parent scope'], 'The inner function remembers variables from the outer function.', 2),
      c('Survives after return', ['after', 'returned', 'finished', 'even after'], 'The variable stays alive even after the outer function has returned.', 2),
      c('Private state', ['private', 'hidden', 'own count', 'encapsulat'], 'The count stays inside the function instead of a global, so outside code cannot change it directly.', 1),
    ],
  },
  {
    id: 'js-hoisting',
    skill: 'javascript',
    topic: 'Scope and hoisting',
    levels: ['beginner'],
    stretch: 'Name the temporal dead zone and explain it in one line.',
    prompts: [
      'A script in {domain} uses var inside a loop and let in another. Explain scope and hoisting. What is different about let and const compared with var?',
      'Why can a function declaration be called before its line, but a let variable cannot? Explain hoisting with a small example.',
    ],
    concepts: [
      c('var is function scoped', ['function scope', 'var'], 'var is function scoped and is hoisted as undefined.', 2),
      c('let and const are block scoped', ['block', 'let', 'const'], 'let and const stay inside the block, such as an if or a for.', 2),
      c('Temporal dead zone', ['dead zone', 'before initialization', 'cannot access', 'tdz'], 'Using let before its declaration throws. You do not get undefined.', 1),
    ],
  },
  {
    id: 'js-event-loop',
    skill: 'javascript',
    topic: 'Event loop',
    levels: ['intermediate', 'advanced'],
    stretch: 'What changes if the promise is still pending when the timer runs?',
    prompts: [
      'A click handler in {domain} schedules a zero-delay timer, calls Promise.resolve().then(logResult) and runs a long loop. When do the loop, logResult and timer callback run?',
      'Users say the {domain} page freezes while data loads. Explain what happens when a browser or Node.js runs a long task on its main thread.',
    ],
    concepts: [
      c('Call stack', ['call stack', 'stack'], 'Synchronous code runs first, on the call stack.', 2),
      c('Microtasks before macrotasks', ['microtask', 'promise', 'then', 'queue'], 'For an already fulfilled promise, .then() queues a microtask. After the current task finishes, the browser drains microtasks before the next timer callback. A pending promise may settle later.', 2),
      c('Non-blocking', ['block', 'freeze', 'main thread', 'non-blocking'], 'A long loop delays clicks or other requests. Use a worker for heavy computation or split the loop into smaller tasks that let other work run.', 1),
    ],
  },
  {
    id: 'js-async',
    skill: 'javascript',
    topic: 'Promises and async/await',
    levels: ['intermediate'],
    stretch: 'If the function has no local catch, how could its caller handle a rejection?',
    example: 'In my async function loadCheckout, I use await Promise.all([loadCart(), loadPrices()]). Both requests can be pending together. Once both promises are fulfilled, I show the total. The caller uses loadCheckout().catch(showRetry) to offer a retry if either promise is rejected. The other request may still finish.',
    prompts: [
      '{domain} calls two APIs. Explain promises, async/await, and how you would run both calls together instead of one after another. Where do you catch errors?',
      'Two independent fetch calls in {domain} sometimes fail. Explain the three promise states, how to start both requests together and how to handle a rejected request.',
    ],
    concepts: [
      c('Promise states', ['pending', 'fulfilled', 'rejected', 'resolve', 'reject'], 'A pending promise can settle as fulfilled with a value or rejected with a reason.', 2),
      c('async/await', ['async', 'await'], 'An async function returns a promise. At await, the function pauses until the result is ready. A rejection throws at that point.', 2),
      c('Concurrent requests', ['promise.all', 'concurrent', 'parallel', 'together', 'same time'], 'Start both independent calls before waiting. Promise.all collects their results in input order and rejects on the first rejection.', 1),
      c('Error handling', ['try', 'catch', 'error', 'caller', 'propagate'], 'Use try/catch around await to recover locally. Otherwise the async function returns a rejected promise that its caller can handle with .catch() or another try/catch around await.', 1),
    ],
  },
  {
    id: 'js-this',
    skill: 'javascript',
    topic: 'this binding',
    levels: ['intermediate', 'advanced'],
    stretch: 'Say that an arrow function does not get its own this. It uses the surrounding this.',
    prompts: [
      'A method in {domain} works when called as object.method() but logs undefined when passed as a callback. Explain this, and how bind, call, or an arrow function fixes it.',
      'Explain how this is decided in a normal function versus an arrow function. Give a bug from {domain} where losing this breaks a button handler.',
    ],
    concepts: [
      c('this depends on the call', ['call site', 'how it is called', 'object', 'method'], 'In a normal function, this depends on how the function was called.', 2),
      c('Callback loses this', ['callback', 'undefined', 'detached', 'passed'], 'If you pull a method out and pass it as a callback, it loses its object as this.', 2),
      c('Fix with bind or arrow', ['bind', 'arrow', 'call', 'apply'], 'Fix this with bind, or use an arrow function, which keeps the surrounding this.', 1),
    ],
  },
  {
    id: 'js-debounce',
    skill: 'javascript',
    topic: 'Debounce',
    levels: ['intermediate', 'advanced'],
    stretch: 'Say the difference between debounce and throttle in one line.',
    prompts: [
      'Search in {domain} fires an API call on every keypress. Explain debounce. When would you choose throttle instead?',
      'A window resize handler in {domain} runs too often. Explain how a timer and clearTimeout implement debounce.',
    ],
    concepts: [
      c('Wait until typing pauses', ['wait', 'pause', 'delay', 'stop typing'], 'For search, use a trailing debounce to wait for a pause in typing before sending the query.', 2),
      c('Reset the timer', ['cleartimeout', 'clear timeout', 'reset', 'timer'], 'Each new key clears the old timer and starts a new one.', 2),
      c('Throttle difference', ['throttle', 'regular interval', 'at most'], 'Throttle limits how often a function can run during continuous activity. A trailing debounce waits for a quiet period.', 1),
    ],
  },
  {
    id: 'react-state',
    skill: 'react',
    topic: 'useState',
    levels: ['beginner'],
    stretch: 'Say why changing a normal variable does not update the UI.',
    prompts: [
      'Build a like button for {domain}. Explain useState. Why does changing a normal variable fail to update the screen?',
      'Explain React state with a counter. What happens on re-render, and why do you pass a new value to the setter instead of editing the old one?',
    ],
    concepts: [
      c('useState hook', ['usestate', 'use state', 'state'], 'useState gives you a value and a setter, such as count and setCount.', 2),
      c('State updates', ['rerender', 're-render', 'render', 'setter', 'setcount'], 'The setter requests a state update for the next render. React can skip rendering when the new value is identical under Object.is.', 2),
      c('Do not mutate', ['mutate', 'direct', 'normal variable', 'will not update'], 'Changing a normal variable does not tell React, so the screen does not update.', 1),
    ],
  },
  {
    id: 'react-effect',
    skill: 'react',
    topic: 'useEffect',
    levels: ['intermediate', 'advanced'],
    stretch: 'Say when the cleanup function runs. Use unsubscribe as the example.',
    prompts: [
      '{domain} loads a list when the page opens and again when the filter id changes. Explain useEffect and the dependency array. How do you avoid an infinite loop?',
      'A search effect in {domain} sets state on every render. Walk through why, and what a cleanup function should do if a request is still in flight.',
    ],
    concepts: [
      c('Effect runs after commit', ['after render', 'side effect', 'useeffect', 'use effect', 'after commit'], 'After React commits the component, useEffect can synchronize it with an external service, such as a search API.', 2),
      c('Dependency array', ['dependency', 'dependencies', 'empty array', 'array'], 'With [], setup runs on mount. Development Strict Mode can add an extra setup and cleanup cycle. With [filterId], a changed filter also triggers the effect.', 2),
      c('Infinite loop', ['infinite', 'loop', 'every render'], 'If the effect sets state that is also a dependency, with no condition, it can loop forever.', 1),
      c('Cleanup', ['cleanup', 'return', 'unsubscribe', 'abort', 'cancel'], 'Return a cleanup function to cancel an old request or remove its listener. It runs before setup repeats with changed dependencies and when the component unmounts.', 1),
    ],
  },
  {
    id: 'react-keys',
    skill: 'react',
    topic: 'List keys',
    levels: ['beginner', 'intermediate'],
    stretch: 'Say when an index key breaks, using a reorder as the example.',
    prompts: [
      '{domain} renders a list of cards. Explain why each item needs a key. What goes wrong if you use the array index while sorting the list?',
      'React warns about a missing key in {domain}. What is reconciliation, and which id should you use as the key?',
    ],
    concepts: [
      c('Identity for list items', ['key', 'identity', 'which item'], 'The key tells React which item is which.', 2),
      c('Stable id', ['id', 'stable', 'unique'], 'Use a stable value such as a database id. Do not create a random key on every render.', 1),
      c('Index bug', ['index', 'reorder', 'sort', 'wrong state'], 'With an index key, sort or delete can stick state to the wrong item.', 2),
    ],
  },
  {
    id: 'react-context',
    skill: 'react',
    topic: 'State placement',
    levels: ['intermediate', 'advanced'],
    stretch: 'Define prop drilling in one sentence.',
    prompts: [
      'The cart in {domain} is needed by a header and a checkout page. When would you lift state, and when is context a better fit than a global library?',
      'Explain prop drilling in a {domain} screen with three nested components. How does context change the data flow, and what is the re-render cost?',
    ],
    concepts: [
      c('Lift state up', ['lift', 'parent', 'common parent'], 'If two children need the same data, keep it in their closest common parent.', 2),
      c('Prop drilling', ['prop drilling', 'pass through', 'passing props'], 'If middle components only pass props onward, that is prop drilling.', 1),
      c('Context for distant tree', ['context', 'provider', 'consumer'], 'Distant components can read the value from a context provider.', 2),
    ],
  },
  {
    id: 'react-memo',
    skill: 'react',
    topic: 'Re-renders',
    levels: ['advanced'],
    stretch: 'Say that you measure first, then add memo.',
    prompts: [
      'A large table in {domain} re-renders on every keystroke in a search box. Explain why children re-render, and when React.memo, useMemo, or useCallback actually help.',
      'Someone wrapped every component of {domain} in memo and the app is still slow. Explain referential equality and the mistake of creating new objects each render.',
    ],
    concepts: [
      c('Parent and child renders', ['child', 're-render', 'rerender', 'parent'], 'A parent render normally renders its children again. Use the Profiler to see whether that work is expensive.', 2),
      c('Memoization and props', ['memo', 'react.memo', 'same props'], 'React.memo can skip a parent-driven render when props stay the same. Changes to local state or a context the child reads can still trigger a render.', 2),
      c('New function or object each time', ['usecallback', 'usememo', 'new object', 'new function', 'reference'], 'Passing a new object or function each time changes the reference. When that matters, useMemo can reuse a calculated value and useCallback can reuse a function while dependencies stay unchanged.', 2),
    ],
  },
  {
    id: 'react-fetch',
    skill: 'react',
    topic: 'Data fetching',
    levels: ['intermediate'],
    stretch: 'Name both the loading state and the error state.',
    prompts: [
      '{domain} shows a blank screen while a request is in flight, then nothing if it fails. How should a React screen represent loading, success, and error?',
      'Explain where you would fetch data for a {domain} page. Why is it risky to fire the request directly in the component body instead of an effect or a loader?',
    ],
    concepts: [
      c('Three UI states', ['loading', 'error', 'success', 'empty'], 'Keep three states: loading, success, and error. Do not leave a blank screen.', 2),
      c('Do not fetch during render', ['render', 'useeffect', 'use effect', 'loader', 'body'], 'Do not fire the request directly in the render body, or it runs again and again.', 2),
      c('Show the failure', ['message', 'retry', 'failed', 'catch'], 'Show the user a message on failure. A console error is not enough.', 1),
    ],
  },
  {
    id: 'react-controlled',
    skill: 'react',
    topic: 'Controlled inputs',
    levels: ['beginner'],
    stretch: 'Use the phrase single source of truth.',
    prompts: [
      'A login form in {domain} needs the email value in React. Explain controlled inputs. How is value plus onChange different from letting the DOM own the field?',
      'Why would you keep form state in React for {domain}? Explain a controlled component with one input.',
    ],
    concepts: [
      c('Value from state', ['value', 'state', 'controlled'], 'The input value comes from React state.', 2),
      c('onChange updates state', ['onchange', 'on change', 'setstate', 'setter'], 'Every change calls the setter and updates state.', 2),
      c('React is the source of truth', ['source of truth', 'react owns', 'single'], 'The DOM does not own the final value. React state does.', 1),
    ],
  },
  {
    id: 'node-loop',
    skill: 'node',
    topic: 'Node event loop',
    levels: ['intermediate', 'advanced'],
    stretch: 'In one line, say when you would use worker threads or a child process.',
    prompts: [
      'An Express handler in {domain} hashes passwords with a long synchronous loop. Explain the Node event loop and why other users wait. What would you do instead?',
      'Explain libuv and the thread pool at a practical level. Which Node tasks can block {domain} if you write them synchronously?',
    ],
    concepts: [
      c('Single main thread', ['single thread', 'main thread', 'one thread'], 'JavaScript runs on one main thread. A long synchronous job blocks everyone.', 2),
      c('Event loop keeps taking callbacks', ['event loop', 'callback', 'queue'], 'The event loop takes the next callback when the stack is empty.', 2),
      c('Offload heavy CPU', ['worker', 'async', 'thread', 'child process', 'bcrypt'], 'Send heavy CPU work to a worker thread, or use an async library.', 1),
    ],
  },
  {
    id: 'node-modules',
    skill: 'node',
    topic: 'Modules',
    levels: ['beginner'],
    stretch: 'In one line, say what "type": "module" in package.json means.',
    prompts: [
      'You are splitting {domain} into files. Explain CommonJS require versus ES module import. When does a circular import become a bug?',
      'Explain module.exports and why Node caches a required file. How does that affect a config object in {domain}?',
    ],
    concepts: [
      c('require vs import', ['require', 'import', 'export', 'module.exports'], 'CommonJS uses require and module.exports. ESM uses import and export.', 2),
      c('Cache', ['cache', 'cached', 'once'], 'Requiring the same file again returns the cached object.', 1),
      c('Circular dependency', ['circular', 'cycle', 'undefined export'], 'If two files import each other, one of them can see an export that is still empty.', 1),
    ],
  },
  {
    id: 'node-errors',
    skill: 'node',
    topic: 'Async errors',
    levels: ['intermediate'],
    stretch: 'Which part of the application should decide what the user sees after a failed database call?',
    prompts: [
      'A database call in {domain} rejects and the Node process crashes later. Explain async errors, try/catch with await, and what an unhandled rejection is.',
      'How should {domain} handle errors thrown inside a promise chain versus inside async/await?',
    ],
    concepts: [
      c('Handle or propagate', ['try', 'catch', 'await', 'caller', 'propagate'], 'Catch a rejection with .catch() or try/catch around await. If only the caller can recover, return the promise so it can handle the failure.', 2),
      c('Unhandled rejection', ['unhandled', 'rejection', 'crash'], 'Node reports an unhandled rejection if a rejected promise has no rejection handler within a turn of the event loop.', 2),
      c('Pass errors to the server layer', ['next', 'middleware', 'status', 'log', 'handler'], 'In an Express 4 route, for example, pass a caught database error to next(err) so one error handler builds the response.', 1),
    ],
  },
  {
    id: 'node-http',
    skill: 'node',
    topic: 'HTTP server',
    levels: ['intermediate'],
    stretch: 'Also say that the status code and the JSON body are different things.',
    prompts: [
      'Explain what a Node HTTP server does for one {domain} request: listen on a port, read the method and path, then send a status and a body.',
      'This {domain} endpoint returns plain text by accident. Walk through reading req.url and setting a JSON content type on the response.',
    ],
    concepts: [
      c('Listen on a port', ['port', 'listen', 'server'], 'The server listens on a port, such as 4000.', 1),
      c('Method and path', ['method', 'path', 'url', 'route'], 'Read the method and path of each request, then decide what to do.', 2),
      c('Status and body', ['status', 'json', 'content-type', 'content type', 'body'], 'Send a status code and a body. For JSON, also set the content type.', 2),
    ],
  },
  {
    id: 'node-env',
    skill: 'node',
    topic: 'Configuration',
    levels: ['beginner', 'intermediate'],
    stretch: 'Say clearly why a secret must not be committed to git.',
    prompts: [
      '{domain} needs a database URL locally and in production. Explain environment variables. What should never be committed to git?',
      'Explain process.env and a .env file. How would you keep {domain} config different for dev and prod without changing code?',
    ],
    concepts: [
      c('Environment variables', ['environment', 'process.env', '.env', 'env'], 'Config comes from process.env. Do not hardcode the URL.', 2),
      c('Secrets stay out of git', ['secret', 'git', 'commit', 'password', 'key'], 'A password or API key should not be committed to git.', 2),
      c('Different env per deploy', ['production', 'development', 'prod', 'local'], 'Local and production values differ. The code stays the same.', 1),
    ],
  },
  {
    id: 'node-streams',
    skill: 'node',
    topic: 'Streams',
    levels: ['advanced'],
    stretch: 'Define backpressure in your own words.',
    prompts: [
      '{domain} must export a huge CSV. Explain why reading the whole file into memory is risky, and how a readable stream plus a writable stream fixes it.',
      'Explain backpressure in Node streams with a {domain} file download. What goes wrong if the writer is slower than the reader?',
    ],
    concepts: [
      c('Do not buffer entire file', ['memory', 'whole file', 'chunk', 'large'], 'Loading a whole large file into memory can crash the server.', 2),
      c('Streams move chunks', ['stream', 'chunk', 'pipe'], 'A stream pipes data in chunks.', 2),
      c('Backpressure', ['backpressure', 'pause', 'slower', 'drain'], 'If the writer is slower, the reader must pause. That is backpressure.', 2),
    ],
  },
  {
    id: 'ex-middleware',
    skill: 'express',
    topic: 'Middleware',
    levels: ['beginner', 'intermediate'],
    stretch: 'What is the risk if you send a response and also call next?',
    prompts: [
      'Explain Express middleware order for {domain}. A logger runs before an auth check and a protected route. What happens if the auth check sends a 401 and then calls next()?',
      'What are req, res and next in {domain}? Why does middleware order matter?',
    ],
    concepts: [
      c('req res next', ['req', 'res', 'next'], 'Middleware receives the request, the response, and next.', 2),
      c('Order matters', ['order', 'before', 'first'], 'The middleware registered first with app.use runs first.', 2),
      c('Stop the chain', ['return', '401', 'stop'], 'Sending a 401 does not stop the JavaScript function. Return immediately so it cannot call next() and run the protected route or send a second response.', 1),
    ],
  },
  {
    id: 'ex-rest',
    skill: 'express',
    topic: 'REST status codes',
    levels: ['beginner'],
    stretch: 'On a create route, say how 201 differs from 200.',
    prompts: [
      'Design the HTTP methods and status codes for a {domain} item: create, read one, update, delete, and not found. Explain why 500 is different from 404.',
      'A POST in {domain} returns 200 with an error message inside JSON when the id is missing. Explain a better status code and response shape.',
    ],
    concepts: [
      c('Methods', ['get', 'post', 'put', 'patch', 'delete'], 'GET reads, POST creates, PUT or PATCH updates, and DELETE removes.', 2),
      c('404 vs 400 vs 500', ['404', '400', '500', 'not found', 'bad request'], '404 means the resource is missing, 400 means the client sent a bad request, and 500 means the server failed.', 2),
      c('201 created', ['201', 'created'], '201 is the right status when a new resource is created.', 1),
    ],
  },
  {
    id: 'ex-auth',
    skill: 'express',
    topic: 'Auth middleware',
    levels: ['intermediate', 'advanced'],
    stretch: 'Say why a password is not stored as plain text.',
    prompts: [
      '{domain} has public routes and user routes. Explain auth middleware, a bearer token or session, and how you keep a password out of logs.',
      'Walk through login for {domain}: verify password, create a token, and reject requests with a missing or expired token.',
    ],
    concepts: [
      c('Middleware checks credentials', ['middleware', 'token', 'session', 'header', 'bearer'], 'Before a protected route, middleware checks the token or the session.', 2),
      c('401 vs 403', ['401', '403', 'unauthorized', 'forbidden'], '401 means we do not know who you are. 403 means we know, but you are not allowed.', 1),
      c('Do not store plain passwords', ['hash', 'bcrypt', 'plain', 'password'], 'Store a hash of the password, not the plain text.', 2),
    ],
  },
  {
    id: 'ex-errors',
    skill: 'express',
    topic: 'Error middleware',
    levels: ['intermediate'],
    stretch: 'Why does error middleware have four arguments?',
    prompts: [
      'Routes in {domain} each have their own try/catch that copies the same JSON error. Explain a central Express error middleware and how async errors reach it.',
      'How does Express tell a normal middleware apart from an error middleware? Design one error response format for {domain}.',
    ],
    concepts: [
      c('Four arguments', ['four', '4', 'err', 'error middleware'], 'Declare the four parameters (err, req, res, next) and register the error handler after the routes.', 2),
      c('next(err)', ['next(err)', 'next err', 'pass the error'], 'In Express 4, forward a rejected route promise with .catch(next) or catch the error and call next(err). Express 5 automatically forwards a rejection from a returned promise.', 2),
      c('One response shape', ['json', 'message', 'consistent', 'format'], 'Give the client one error JSON shape, such as a message and a code.', 1),
    ],
  },
  {
    id: 'ex-validation',
    skill: 'express',
    topic: 'Validation',
    levels: ['intermediate', 'advanced'],
    stretch: 'Say the principle: stop bad data before it reaches the database.',
    prompts: [
      'A create-user API for {domain} receives email, age, and role from the client. What do you validate, and why is trusting the client body unsafe?',
      'Explain validating and sanitizing input in Express for {domain}. Where should this live: route, middleware, or the database alone?',
    ],
    concepts: [
      c('Never trust the client', ['trust', 'client', 'validate', 'body'], 'Do not trust the client body. Validate it on the server.', 2),
      c('Check type and required fields', ['required', 'email', 'type', 'schema'], 'Check required fields, types, and formats such as email.', 2),
      c('Reject early with 400', ['400', 'bad request', 'before', 'middleware'], 'On bad input, return 400 before you touch the database.', 1),
    ],
  },
  {
    id: 'css-semantic',
    skill: 'htmlcss',
    topic: 'Semantic HTML',
    levels: ['beginner'],
    stretch: 'Say the accessibility cost of using a div instead of a button.',
    prompts: [
      'Lay out a {domain} page with header, nav, main, and footer. Why is semantic HTML better than a page of divs?',
      'This {domain} card uses divs for everything clickable. Explain semantic tags and why a button should be a button.',
    ],
    concepts: [
      c('Meaningful tags', ['semantic', 'header', 'main', 'nav', 'footer', 'section'], 'header, nav, main, and footer say what each part of the page is.', 2),
      c('Accessibility', ['screen reader', 'accessib', 'keyboard'], 'The right tags give structure to screen reader and keyboard users.', 2),
      c('button vs div', ['button', 'div'], 'Put a clickable action on a button so Enter and focus come for free.', 1),
    ],
  },
  {
    id: 'css-layout',
    skill: 'htmlcss',
    topic: 'Flexbox and grid',
    levels: ['beginner', 'intermediate'],
    stretch: 'Name one layout that is easy in grid and awkward in flex.',
    prompts: [
      'The {domain} toolbar is one row, and the product gallery is a two-dimensional grid. When do you pick flexbox, and when do you pick grid?',
      'Explain justify-content and align-items for a {domain} navbar. How would the layout change on a narrow phone?',
    ],
    concepts: [
      c('Flex is one direction', ['flex', 'row', 'column', 'one dimension'], 'Flex lays items out in one direction, a row or a column.', 2),
      c('Grid is rows and columns', ['grid', 'two', 'rows and columns', '2d'], 'Grid controls both rows and columns.', 2),
      c('Responsive wrap or columns', ['media', 'wrap', 'mobile', 'responsive', 'phone'], 'On a small screen, wrap the items or use fewer columns.', 1),
    ],
  },
  {
    id: 'css-specificity',
    skill: 'htmlcss',
    topic: 'CSS specificity',
    levels: ['intermediate'],
    stretch: 'Why is !important treated as a last resort?',
    prompts: [
      'A button in {domain} stays blue even after you add a new class. Explain specificity: element, class, and id. Why can !important make the stylesheet worse?',
      'Explain the cascade and specificity with two rules that both style a {domain} card. Which one wins and why?',
    ],
    concepts: [
      c('Specificity ranking', ['specificity', 'id', 'class', 'element'], 'For normal rules in the same author layer, #buy outranks .button, which outranks the button element selector.', 2),
      c('Cascade and order', ['cascade', 'later', 'order', 'override'], 'When origin, importance, layer, specificity and scope proximity all tie, the later declaration wins.', 1),
      c('Avoid important', ['important', '!important'], '!important makes a later override harder.', 1),
    ],
  },
  {
    id: 'css-a11y',
    skill: 'htmlcss',
    topic: 'Accessible forms',
    levels: ['intermediate', 'advanced'],
    stretch: 'Why is color alone not enough to show an error?',
    prompts: [
      'The signup form in {domain} shows a red border when email is invalid. Explain labels, focus, contrast, and why color alone is not enough.',
      'How would you make a {domain} modal usable with a keyboard? Mention focus and the name of each input.',
    ],
    concepts: [
      c('Label tied to input', ['label', 'for', 'aria', 'name'], 'Every input needs a label that is tied to it.', 2),
      c('Not color alone', ['color alone', 'not only color', 'text', 'icon'], 'Do not show an error with red color alone. Write the text too.', 2),
      c('Keyboard focus', ['focus', 'keyboard', 'tab'], 'Tab should reach every control, and the focus should be visible.', 1),
    ],
  },
  {
    id: 'sql-keys',
    skill: 'sql',
    topic: 'Keys',
    levels: ['beginner'],
    stretch: 'Give one sentence on what a foreign key is for.',
    prompts: [
      'Design tables for users and orders in {domain}. Explain primary key, unique key, and foreign key with this example.',
      'Why does the orders table in {domain} store a user id instead of copying the user name into every order? Explain keys.',
    ],
    concepts: [
      c('Primary key', ['primary'], 'A primary key identifies each row and is not null.', 2),
      c('Foreign key', ['foreign'], 'A foreign key can reference a primary key or a suitable unique key. For example, orders.user_id can reference users.id.', 2),
      c('Unique', ['unique'], 'UNIQUE blocks duplicate email addresses. Add NOT NULL if every user must supply one. Handling of NULLs in unique columns varies by database.', 1),
    ],
  },
  {
    id: 'sql-join',
    skill: 'sql',
    topic: 'Joins',
    levels: ['intermediate'],
    stretch: 'If an order exists but the user is missing, which join still shows the row?',
    prompts: [
      '{domain} needs each order with the customer name. Explain inner join versus left join. Which customers disappear in an inner join?',
      'Write the idea of a join, not necessarily perfect SQL syntax, between products and categories in {domain}. When is a left join the right choice?',
    ],
    concepts: [
      c('Join matches a key', ['join', 'on', 'user id', 'key'], 'A join matches the two tables on a shared key.', 2),
      c('Inner keeps matches only', ['inner'], 'An inner join keeps only rows that have a match in the other table.', 2),
      c('Left keeps the left table', ['left'], 'A left join keeps every row from the left table. A missing match becomes null.', 2),
    ],
  },
  {
    id: 'sql-index',
    skill: 'sql',
    topic: 'Indexes',
    levels: ['intermediate', 'advanced'],
    stretch: 'Why not put an index on every column?',
    prompts: [
      'Finding an order by email in {domain} is slow. Explain an index, when it helps a WHERE clause, and why too many indexes hurt writes.',
      'A report query in {domain} filters by status and created date. How would you think about a compound index?',
    ],
    concepts: [
      c('Index speeds lookup', ['index', 'faster', 'lookup', 'where'], 'An index can speed up a selective lookup. For a tiny table or a filter matching most rows, the database may choose a table scan. Compare the plans with EXPLAIN.', 2),
      c('Write cost', ['insert', 'update', 'write', 'slower'], 'Maintaining index entries adds work to inserts and updates to indexed columns.', 2),
      c('Choose selective columns', ['selective', 'often', 'filter', 'compound', 'composite'], 'For a common equality filter on status and a date range on created_at, test a composite index on (status, created_at) using realistic data.', 1),
    ],
  },
  {
    id: 'sql-normal',
    skill: 'sql',
    topic: 'Normalization',
    levels: ['intermediate'],
    stretch: 'When is it reasonable to denormalize and keep a copy?',
    prompts: [
      'The {domain} orders table repeats the full product name and price on every row, and names get out of date. Explain normalization and a cleaner table split.',
      'Explain update anomaly with a {domain} example. Why do we separate customers from orders?',
    ],
    concepts: [
      c('Avoid repeated facts', ['repeat', 'duplicate', 'redundan'], 'Copying the same fact over and over lets the copies drift apart.', 2),
      c('Split tables', ['separate', 'another table', 'split', 'customer'], 'Keep current product details in a separate table. Each order line can reference a product ID and store the actual price paid at checkout.', 2),
      c('Update anomaly', ['update', 'anomaly', 'inconsistent', 'out of date'], 'You change the name in one place and another copy stays old. That is an update anomaly.', 1),
    ],
  },
  {
    id: 'sql-tx',
    skill: 'sql',
    topic: 'Transactions',
    levels: ['advanced'],
    stretch: 'In your own words, say what atomic and isolation mean in ACID.',
    prompts: [
      'Transferring wallet balance in {domain} subtracts from one row and adds to another. Explain a transaction. What happens if the process crashes in the middle?',
      'Two cashiers update the same {domain} stock row. Explain transactions and why isolation matters.',
    ],
    concepts: [
      c('All or nothing', ['transaction', 'atomic', 'commit', 'rollback', 'all or nothing'], 'In a transaction, every step commits, or the whole thing rolls back.', 2),
      c('Crash safety', ['crash', 'middle', 'partial'], 'A crash in the middle should not leave half of a transfer saved.', 2),
      c('Isolation', ['isolation', 'lock', 'concurrent', 'same time'], 'Isolation controls how concurrent transactions interact. A conditional debit can check the available balance and subtract the amount in one update. Verify that one row changed before crediting the recipient.', 1),
    ],
  },
  {
    id: 'mongo-model',
    skill: 'mongodb',
    topic: 'Documents',
    levels: ['beginner', 'intermediate'],
    stretch: 'Why is it wrong to think schema-less means you do not need validation?',
    prompts: [
      'You can store a {domain} order as one MongoDB document or as SQL tables. When is a document model a good fit?',
      'Explain a collection, a document, and _id for {domain}. How is this different from rows and tables?',
    ],
    concepts: [
      c('Document and collection', ['document', 'collection'], 'A document is a JSON-like record. A collection is a group of them.', 2),
      c('Embedded data', ['embed', 'nested', 'inside', 'subdocument'], 'Data you usually read together, such as line items, can live in the same document.', 2),
      c('Not the same as tables', ['table', 'row', 'flexible', 'schema'], 'MongoDB is not a table with fixed columns, but the app still has to decide the shape.', 1),
    ],
  },
  {
    id: 'mongo-embed',
    skill: 'mongodb',
    topic: 'Embed or reference',
    levels: ['intermediate', 'advanced'],
    stretch: 'Mention the 16MB document limit if you know it.',
    prompts: [
      'In {domain}, each user can post an unlimited number of comments. Would you embed the comments in the user document or store them in another collection with a user ID? Explain the tradeoff.',
      'Explain referencing versus embedding for products and reviews in {domain}.',
    ],
    concepts: [
      c('Embed when read together', ['embed', 'together', 'one query'], 'Embed data that is small and always read together.', 2),
      c('Reference when it grows', ['reference', 'separate', 'another collection', 'user id'], 'Keep large or shared data in another collection and point at it with an id.', 2),
      c('Unbounded arrays are risky', ['unbounded', 'grow', 'large', 'huge'], 'An array that grows without limit makes the document too heavy.', 1),
    ],
  },
  {
    id: 'mongo-index',
    skill: 'mongodb',
    topic: 'Mongo indexes',
    levels: ['intermediate'],
    stretch: 'If a query returns one user, how would you check how many documents MongoDB examined?',
    example: 'Suppose a collection scan starts in a collection of 1,000 users. If the third user matches the email, an unsorted findOne can stop after three documents. A missing address may require all 1,000 checks. I would compare totalDocsExamined before and after indexing email and measure the extra cost per insert.',
    prompts: [
      'Finding a user by email in {domain} gets slower as the collection grows. How could an index help? What does a collection scan mean?',
      'How would you index a {domain} orders collection that is usually filtered by status?',
    ],
    concepts: [
      c('Index on queried field', ['index', 'email', 'field', 'selective'], 'An index on email can narrow the search to a few records. An index on status may help less if most orders share that status.', 2),
      c('Collection scan', ['scan', 'collscan', 'every document', 'full', 'totaldocsexamined'], 'A collection scan checks documents directly. An unsorted findOne can stop at the first match. A scan for all matches may examine the entire collection.', 2),
      c('Write overhead', ['write', 'insert', 'cost', 'storage'], 'Indexes need storage. An insert or an update to an indexed field also has to maintain index entries.', 1),
    ],
  },
  {
    id: 'py-collections',
    skill: 'python',
    topic: 'Lists and dicts',
    levels: ['beginner'],
    stretch: 'When would you choose a tuple instead of a list?',
    prompts: [
      'Store catalog items for {domain} in Python. Explain list versus dict. When is a dict the better lookup?',
      'Explain mutable and immutable with a list and a tuple in a {domain} script. What does that mean if you pass a list into a function?',
    ],
    concepts: [
      c('List is ordered', ['list', 'ordered', 'index'], 'A list is ordered and you read it by index.', 1),
      c('Dict lookup by key', ['dict', 'dictionary', 'key'], 'A dict returns the value for a key directly, such as a product id to a product.', 2),
      c('Mutable list', ['mutable', 'change', 'tuple', 'immutable'], 'A list can change. A tuple cannot. A function can mutate a list you pass in.', 2),
    ],
  },
  {
    id: 'py-exceptions',
    skill: 'python',
    topic: 'Exceptions',
    levels: ['beginner', 'intermediate'],
    stretch: 'Why do you avoid a bare except?',
    prompts: [
      'A file read in {domain} can fail. Explain try, except, else, and finally. Which errors should you catch?',
      'Explain the difference between an expected error, such as a missing {domain} record, and a bug. How should except blocks look?',
    ],
    concepts: [
      c('try except', ['try', 'except', 'catch'], 'Put the risky code in try and handle the error in except.', 2),
      c('Specific errors', ['specific', 'filenotfound', 'valueerror', 'type'], 'Catch only the exception you can handle, not every error.', 2),
      c('finally cleanup', ['finally', 'close', 'cleanup'], 'Use finally for cleanup, such as closing a file.', 1),
    ],
  },
  {
    id: 'py-decorator',
    skill: 'python',
    topic: 'Decorators',
    levels: ['intermediate', 'advanced'],
    stretch: 'If you know it, say why functools.wraps is used.',
    prompts: [
      'You want every {domain} service function to log its name and duration. Explain a decorator. What is the function it receives and returns?',
      'Explain a Python decorator that checks permission before a {domain} action runs.',
    ],
    concepts: [
      c('Function that wraps a function', ['decorator', 'wrap', 'function'], 'A logging decorator can accept a function and return a wrapper that calls it. A decorator may also return the original function.', 2),
      c('Runs extra behavior', ['before', 'after', 'log', 'permission'], 'Extra work runs before or after the real function, such as a log or a permission check.', 2),
      c('Syntax sugar', ['@', 'at sign', 'syntax'], 'The @decorator line sits above the function.', 1),
    ],
  },
  {
    id: 'py-env',
    skill: 'python',
    topic: 'Virtual environments',
    levels: ['beginner'],
    stretch: 'In one line, say what requirements.txt is for.',
    prompts: [
      'Two Python projects on one laptop need different package versions, including {domain}. Explain a virtual environment.',
      'Why should {domain} not install packages into the global Python? How do you remember the dependency list?',
    ],
    concepts: [
      c('Isolated environment', ['virtualenv', 'venv', 'virtual environment', 'isolate'], 'A virtual environment gives a project its own installed packages.', 2),
      c('Avoid global conflicts', ['global', 'version', 'conflict'], 'A global install can clash when two projects need different versions.', 1),
      c('Pin dependencies', ['requirements', 'pip freeze', 'dependencies'], 'Record the required packages and pin their versions in requirements.txt when you need a repeatable install.', 1),
    ],
  },
  {
    id: 'java-pillars',
    skill: 'java',
    topic: 'OOP pillars',
    levels: ['beginner'],
    stretch: 'How would you demonstrate encapsulation, inheritance and polymorphism in {domain}?',
    prompts: [
      'Explain encapsulation, inheritance, and polymorphism with a {domain} example, such as a User and an Admin.',
      'A Payment class in {domain} should hide its fields. Explain OOP pillars and why public fields are a weak design.',
    ],
    concepts: [
      c('Encapsulation', ['encapsulat', 'private', 'getter'], 'Keep fields private and expose them through methods.', 2),
      c('Inheritance', ['inherit', 'extends', 'parent', 'child'], 'A child class reuses behavior from the parent.', 1),
      c('Polymorphism', ['polymorph', 'override', 'same method'], 'The same method can do different work in different classes.', 2),
    ],
  },
  {
    id: 'java-abstract',
    skill: 'java',
    topic: 'Interface vs abstract class',
    levels: ['intermediate'],
    stretch: 'Also say that one Java class can implement many interfaces.',
    prompts: [
      '{domain} needs a payable contract that both Card and Wallet follow. When do you choose an interface, and when an abstract class?',
      'Explain abstract class versus interface in Java using a {domain} notification sender.',
    ],
    concepts: [
      c('Interface is a contract', ['interface', 'contract', 'implement'], 'An interface says which methods must exist. The class implements them.', 2),
      c('Abstract can hold shared code', ['abstract', 'shared', 'common code'], 'An abstract class can hold shared code and fields.', 2),
      c('Multiple interfaces', ['multiple', 'many interfaces'], 'One class can implement many interfaces.', 1),
    ],
  },
  {
    id: 'java-map',
    skill: 'java',
    topic: 'HashMap',
    levels: ['intermediate', 'advanced'],
    stretch: 'In one line, say how equals and hashCode are related.',
    prompts: [
      '{domain} looks up a user by email thousands of times. Explain HashMap. What goes wrong if you override equals and forget hashCode?',
      'Explain hash buckets at a practical level. Why is a HashMap usually faster than scanning an ArrayList for a {domain} id?',
    ],
    concepts: [
      c('Key to value', ['hashmap', 'hash map', 'key', 'value'], 'A HashMap stores a value for a key.', 1),
      c('hashCode and equals', ['hashcode', 'hash code', 'equals'], 'If you override equals, hashCode must follow the same rule, or lookup breaks.', 2),
      c('Faster than full scan', ['o(1)', 'constant', 'faster', 'scan'], 'An average lookup is faster than scanning the whole list.', 1),
    ],
  },
  {
    id: 'java-exceptions',
    skill: 'java',
    topic: 'Checked exceptions',
    levels: ['intermediate'],
    stretch: 'Say the difference: RuntimeException is not checked.',
    prompts: [
      'A file loader in {domain} uses a checked exception. Explain checked versus unchecked exceptions. When is a custom exception useful?',
      'Why does Java force some exceptions to be declared with throws? Use a {domain} example.',
    ],
    concepts: [
      c('Checked must be handled', ['checked', 'throws', 'handle'], 'A checked exception must be caught or declared with throws.', 2),
      c('Unchecked are runtime bugs', ['unchecked', 'runtime', 'nullpointer'], 'Unchecked exceptions are often programming bugs, such as a null pointer.', 2),
      c('Custom exception', ['custom', 'own exception'], 'Make your own exception when a business rule fails, such as a declined payment.', 1),
    ],
  },
  {
    id: 'dsa-structures',
    skill: 'dsa',
    topic: 'Array vs linked list',
    levels: ['beginner'],
    stretch: 'Which structure makes index access cheap?',
    prompts: [
      'For a {domain} feed, when would you choose an array, and when a linked list? Compare access and insert in the middle.',
      'Explain array and linked list memory at a beginner level. Which is better for visiting the item at position 500?',
    ],
    concepts: [
      c('Array index is fast', ['array', 'index', 'random access'], 'An array returns the item at an index directly.', 2),
      c('Linked list insert', ['linked', 'pointer', 'insert', 'middle'], 'Inserting after a known linked list node takes constant time. Finding that node by position can still take linear time.', 2),
      c('Access cost', ['slow', 'walk', 'traverse', 'position'], 'In a linked list you walk to position 500.', 1),
    ],
  },
  {
    id: 'dsa-complexity',
    skill: 'dsa',
    topic: 'Time complexity',
    levels: ['beginner', 'intermediate'],
    stretch: 'In {domain}, an outer loop visits n items. How does the running time change if the inner loop makes three comparisons per item instead of n?',
    prompts: [
      'In {domain}, you need to find an item in a sorted array of n IDs. Compare the worst-case time for a linear scan and binary search. How much of the array can each comparison rule out?',
      'Explain O(1), O(n), and O(n^2) with examples from a {domain} list. Why do we ignore constants?',
    ],
    concepts: [
      c('Big O grows with input', ['big o', 'complexity', 'input size', 'grows'], 'Big O says how the steps grow as the input grows.', 2),
      c('Linear scan', ['o(n)', 'linear', 'every item', 'one by one'], 'A linear scan may check all n items, so its worst-case time is O(n).', 1),
      c('Nested loops', ['n^2', 'n squared', 'nested', 'o n 2'], 'Count the inner iterations. With constant-time comparisons, n checks for each of n items take O(n^2) time. Three checks per item take O(n) time.', 1),
      c('Binary search', ['binary', 'half', 'log', 'sorted'], 'Binary search on a sorted array halves the remaining range at each step, taking O(log n) time in the worst case.', 1),
    ],
  },
  {
    id: 'dsa-hash',
    skill: 'dsa',
    topic: 'Hash maps in problems',
    levels: ['intermediate'],
    stretch: 'Name the classic pattern: store values you have already seen in a map.',
    prompts: [
      'You need to know if {domain} has two numbers that add up to a target. Explain how a hash map avoids a nested loop. What is the space tradeoff?',
      'Counting how many times each status appears in {domain} logs is slow with two loops. Explain a frequency map.',
    ],
    concepts: [
      c('Map stores what you have seen', ['map', 'hash', 'seen', 'lookup'], 'Store values you have seen in a map so you do not scan the whole list again.', 2),
      c('Better than nested loops', ['nested', 'two loops', 'o(n)', 'linear'], 'You can look up in one pass instead of a nested loop.', 2),
      c('Extra memory', ['memory', 'space', 'extra'], 'You spend extra memory to gain speed.', 1),
    ],
  },
  {
    id: 'dsa-stack',
    skill: 'dsa',
    topic: 'Stack',
    levels: ['beginner', 'intermediate'],
    stretch: 'If you add A and then B, which one comes out first in a stack and which in a FIFO queue?',
    prompts: [
      'The undo button in {domain} should reverse the latest action first. Explain a stack. Where else have you seen last-in first-out?',
      'Explain how a stack can check balanced brackets in a {domain} formula field. Talk through push and pop.',
    ],
    concepts: [
      c('LIFO', ['lifo', 'last in', 'last-in', 'stack'], 'The last item pushed on a stack is the first one popped.', 2),
      c('Push and pop', ['push', 'pop'], 'Push stores an item. Pop removes it.', 1),
      c('Undo or brackets', ['undo', 'bracket', 'matching', 'browser back'], 'Undo and bracket matching are common uses of a stack.', 1),
    ],
  },
  {
    id: 'dsa-binary',
    skill: 'dsa',
    topic: 'Binary search',
    levels: ['intermediate', 'advanced'],
    stretch: 'Why can searching prices fail when items are sorted by name instead of by price?',
    prompts: [
      'Prices in {domain} are sorted. Explain binary search in words, including how the window shrinks. What bug appears with a bad middle index?',
      'In {domain}, a daily total can only increase or stay the same. Find the first day it reaches a target. How would refunds that reduce the total affect this search?',
    ],
    concepts: [
      c('Ordered search condition', ['sorted', 'ordered', 'monotonic', 'nondecreasing', 'non-decreasing'], 'Use sorted prices for lookup. For a threshold search the condition must be monotonic, so once the target is reached it stays reached.', 2),
      c('Cut the range in half', ['half', 'middle', 'mid', 'window'], 'Each step cuts the range in half.', 2),
      c('Loop end condition', ['left', 'right', 'infinite', 'off by one'], 'Update left and right correctly, or the loop sticks or misses the element.', 1),
    ],
  },
  {
    id: 'git-basics',
    skill: 'git',
    topic: 'Commit and push',
    levels: ['beginner'],
    stretch: 'Name the three stages: working tree, staging, and commit.',
    prompts: [
      'You finished a small fix for {domain}. Explain git add, commit, and push. What is the difference between your laptop and the remote?',
      'A teammate says the commit is done but they cannot see it on GitHub. Explain local commit versus push for the {domain} repo.',
    ],
    concepts: [
      c('Stage then commit', ['add', 'stage', 'commit'], 'add stages the changes. commit saves a snapshot of them.', 2),
      c('Push sends to remote', ['push', 'remote', 'github', 'origin'], 'push sends the local commit to the remote server.', 2),
      c('Commit is local first', ['local', 'laptop', 'not yet'], 'A commit alone does not show the code on the remote.', 1),
    ],
  },
  {
    id: 'git-branch',
    skill: 'git',
    topic: 'Branches',
    levels: ['beginner', 'intermediate'],
    stretch: 'Why is committing straight to main risky on a team?',
    prompts: [
      'You are adding search to {domain} while someone else fixes payments. Explain branches and a pull request. Why not commit everything on main?',
      'Explain checkout or switch, and what a merge does when your {domain} branch is finished.',
    ],
    concepts: [
      c('Branch isolates work', ['branch', 'isolate', 'separate'], 'A branch lets you commit separately from main. Later, merging or rebasing may reveal conflicting edits.', 2),
      c('Pull request for review', ['pull request', 'pr', 'review'], 'On a pull request the team reviews the changes before the merge.', 1),
      c('Merge brings it back', ['merge', 'main', 'master'], 'When the work is done, merge the branch into main.', 1),
    ],
  },
  {
    id: 'git-conflict',
    skill: 'git',
    topic: 'Merge conflicts',
    levels: ['intermediate'],
    stretch: 'Why is it wrong to leave conflict markers in a commit?',
    prompts: [
      'You and a teammate both edited the {domain} pricing file. Explain a merge conflict. What do the conflict markers mean and how do you finish the merge?',
      'Explain why git cannot always auto-merge. Walk through resolving a conflict in {domain} without losing either change by accident.',
    ],
    concepts: [
      c('Same lines changed', ['same line', 'both', 'conflict'], 'Conflicting edits to the same lines can require a decision. Git can often combine edits to different lines automatically.', 2),
      c('Markers', ['marker', '<<<<<<', 'head', 'incoming'], 'For a text conflict, Git usually marks the two versions in the affected file. Check git status for all unresolved paths.', 1),
      c('Choose and commit', ['resolve', 'remove the markers', 'commit'], 'Combine the intended changes, remove the markers, test the result and stage the resolved file with git add. Finish the merge with git commit.', 2),
    ],
  },
  {
    id: 'git-rebase',
    skill: 'git',
    topic: 'Merge vs rebase',
    levels: ['advanced'],
    stretch: 'Say the danger of rebasing a branch other people use.',
    prompts: [
      'Your {domain} branch is behind main. Explain merge versus rebase. When is rebasing a shared branch a bad idea?',
      'Explain a linear history. Why might a team ask you to rebase {domain} work before merging, and what is force push risk?',
    ],
    concepts: [
      c('Merge and fast-forward', ['merge', 'merge commit', 'join', 'fast-forward'], 'A merge can join diverged histories with a merge commit. If the current branch is simply behind, a fast-forward can move its pointer without creating a new commit.', 1),
      c('Rebase replays commits', ['rebase', 'replay', 'linear'], 'Rebasing your branch onto main replays your changes on that base. Replayed commits get new IDs.', 2),
      c('Do not rewrite shared history', ['force', 'shared', 'already pushed', 'team'], 'Do not rewrite history on a branch other people are using.', 2),
    ],
  },
  {
    id: 'oop-encap',
    skill: 'oops',
    topic: 'Encapsulation',
    levels: ['beginner'],
    stretch: 'Do not make the setter a pass-through. Say where the rule lives.',
    prompts: [
      'A wallet in {domain} must never have a negative balance. How would you use encapsulation to enforce that rule?',
      'Explain why other classes in {domain} should not edit object fields directly.',
    ],
    concepts: [
      c('Hide data', ['private', 'hide', 'encapsulat'], 'Keep the data private. Do not let outside code change the field directly.', 2),
      c('Methods enforce rules', ['method', 'setter', 'rule', 'negative'], 'The method that changes the balance stops it from going negative.', 2),
      c('Safer change later', ['change later', 'internal', 'without breaking'], 'You can change the inside later. Outside code does not break, because it uses the methods.', 1),
    ],
  },
  {
    id: 'oop-poly',
    skill: 'oops',
    topic: 'Polymorphism',
    levels: ['intermediate'],
    stretch: 'Why does an if-else chain of payment types grow without bound?',
    prompts: [
      '{domain} supports card, UPI, and wallet payments. Explain polymorphism so checkout does not grow a new if statement for every type.',
      'Explain method overriding with a {domain} notification that can be email or SMS. What does the caller depend on?',
    ],
    concepts: [
      c('Same call different behavior', ['override', 'same method', 'polymorph', 'different'], 'The caller uses one method. The real class supplies its own behavior.', 2),
      c('Depend on the parent type', ['interface', 'parent', 'base', 'type'], 'Checkout should know the Payment type, not every subclass.', 2),
      c('Open for a new type', ['new type', 'without changing', 'if else', 'if-else'], 'A new payment type should not force you to open the old if-else.', 1),
    ],
  },
  {
    id: 'oop-solid',
    skill: 'oops',
    topic: 'Single responsibility',
    levels: ['intermediate', 'advanced'],
    stretch: 'If a class has two reasons to change, split it.',
    prompts: [
      'One {domain} class loads a user, sends email, and calculates tax. Explain the single responsibility principle and how you would split it.',
      'Explain why a class that has two reasons to change becomes risky in {domain}.',
    ],
    concepts: [
      c('One reason to change', ['single', 'one reason', 'responsibility'], 'A class should have one job and one reason to change.', 2),
      c('Split mixed jobs', ['split', 'separate', 'email', 'tax'], 'Email, tax, and the database load should be separate classes.', 2),
      c('Easier to test', ['test', 'change', 'risk'], 'Smaller classes are easier to test and to change.', 1),
    ],
  },
  {
    id: 'oop-compose',
    skill: 'oops',
    topic: 'Composition',
    levels: ['advanced'],
    stretch: 'What goes wrong when the inheritance tree gets deep?',
    prompts: [
      'In {domain}, administrators need audit logging and billing rules. How could you use composition to share those features with other roles? When would you use inheritance?',
      'Explain the fragile base class idea. How would {domain} share logging without a deep subclass chain?',
    ],
    concepts: [
      c('Has-a instead of deep is-a', ['composition', 'has-a', 'has a', 'contain'], 'Hold another class inside, instead of a long inheritance chain.', 2),
      c('Inheritance couples children', ['inherit', 'fragile', 'parent change', 'base class'], 'If the parent changes, every child can break.', 2),
      c('extends for a true subtype', ['is-a', 'is a', 'true subtype', 'extends'], 'extends is fine when the child really is a kind of the parent.', 1),
    ],
  },
  {
    id: 'sd-cache',
    skill: 'systemdesign',
    topic: 'Caching',
    levels: ['intermediate', 'advanced'],
    stretch: 'When does a stale cache show the user old data?',
    prompts: [
      '{domain} reads the same popular record on every request. Explain caching. Where do you put it, and how do you expire a stale value?',
      'Explain cache aside for {domain}. What is a stampede if the cache expires and thousands of requests hit the database together?',
    ],
    concepts: [
      c('Cache avoids repeat reads', ['cache', 'redis', 'memory', 'faster'], 'Do not read the same record from the database every time. Serve it from a cache.', 2),
      c('Expiry', ['ttl', 'expire', 'stale', 'invalidat'], 'Remove old data with a TTL or by invalidating the key.', 2),
      c('Stampede', ['stampede', 'thundering', 'many requests', 'together'], 'On a cache miss, thousands of requests can hit the database at once.', 1),
    ],
  },
  {
    id: 'sd-scale',
    skill: 'systemdesign',
    topic: 'Scaling',
    levels: ['advanced'],
    stretch: 'Say why a stateless app server works well behind a load balancer.',
    prompts: [
      '{domain} has one server and traffic is growing. Explain vertical versus horizontal scaling, a load balancer, and why sessions in server memory become a problem.',
      'Explain how you would scale the read path of {domain}. Mention more than one app server and the database bottleneck.',
    ],
    concepts: [
      c('Vertical vs horizontal', ['vertical', 'horizontal', 'bigger machine', 'more servers'], 'Vertical means a bigger machine. Horizontal means more machines.', 2),
      c('Load balancer', ['load balancer', 'distribute', 'traffic'], 'A load balancer spreads requests across many servers.', 2),
      c('Stateless app', ['stateless', 'session', 'memory', 'sticky'], 'A session kept in memory on a single server is unavailable on other servers. A shared session store lets later requests reach any instance.', 2),
    ],
  },
  {
    id: 'sd-ratelimit',
    skill: 'systemdesign',
    topic: 'Rate limiting',
    levels: ['intermediate', 'advanced'],
    stretch: 'Name the 429 status.',
    prompts: [
      'A public API for {domain} is being called in a loop by one client. Explain rate limiting. Where do you count the requests if you have many servers?',
      'Explain a token bucket or a fixed window in words for {domain} login attempts. Why limit logins?',
    ],
    concepts: [
      c('Cap requests', ['rate', 'limit', 'too many', 'per minute'], 'Allow a client only so many requests per minute.', 2),
      c('Shared counter', ['redis', 'shared', 'many servers', 'central'], 'With many servers, keep the count in a shared store, not in local memory.', 2),
      c('Protect login', ['login', 'abuse', 'attack', '429', 'password'], 'A login limit slows brute force. You can reject with 429.', 1),
    ],
  },
  {
    id: 'sd-shortener',
    skill: 'systemdesign',
    topic: 'URL shortener',
    levels: ['advanced'],
    stretch: 'In a read-heavy system, where does the cache sit?',
    prompts: [
      'Design a URL shortener used by {domain}. Cover the API, how you generate a short code, where you store the mapping, and how redirects stay fast.',
      'Estimate a simple URL shortener for {domain}. What happens on a collision, and how do you redirect with a 302?',
    ],
    concepts: [
      c('Create and redirect APIs', ['post', 'redirect', '302', 'api'], 'One API creates the short code. The next request redirects that code to the long URL.', 2),
      c('Unique short code', ['code', 'unique', 'id', 'hash', 'collision'], 'The short code must be unique. On a collision, make a new code.', 2),
      c('Store and cache the mapping', ['database', 'cache', 'mapping', 'store'], 'Store the mapping in a database and cache popular codes so the redirect stays fast.', 2),
    ],
  },
  {
    id: 'cloud-models',
    skill: 'cloud',
    topic: 'Service models',
    levels: ['beginner'],
    stretch: 'Name one product example for IaaS, PaaS, and SaaS.',
    prompts: [
      'Explain IaaS, PaaS, and SaaS for {domain}. Who manages the servers in each model?',
      'A team wants to ship {domain} without running its own machines. Which cloud service model fits, and what do they still have to operate?',
    ],
    concepts: [
      c('IaaS is rented machines', ['iaas', 'virtual machine', 'infrastructure'], 'IaaS gives virtual machines. You still patch the operating system and run the app.', 2),
      c('PaaS runs the app platform', ['paas', 'platform'], 'PaaS runs the platform. You deploy the app and the provider runs the servers.', 2),
      c('SaaS is a finished product', ['saas', 'software as a service'], 'SaaS is a finished product you configure, such as email or a hosted dashboard.', 1),
    ],
  },
  {
    id: 'cloud-iam',
    skill: 'cloud',
    topic: 'IAM',
    levels: ['beginner', 'intermediate'],
    stretch: 'Say why a root account should not be used for daily work.',
    prompts: [
      'Explain least privilege for {domain} on a cloud account. What is the difference between a user, a role, and a policy?',
      'A deploy script for {domain} uses a long-lived access key with full admin rights. What is the safer IAM design?',
    ],
    concepts: [
      c('Least privilege', ['least privilege', 'only what', 'minimum'], 'A person or service gets only the permissions the job needs.', 2),
      c('Role instead of a permanent key', ['role', 'temporary', 'assume'], 'A workload should assume a role and get temporary credentials, not a permanent admin key.', 2),
      c('Policy is the permission list', ['policy', 'permission'], 'A policy lists the allowed actions. Attach it to the user or role.', 1),
    ],
  },
  {
    id: 'cloud-docker',
    skill: 'cloud',
    topic: 'Containers',
    levels: ['intermediate'],
    stretch: 'Say what an image is versus a running container.',
    prompts: [
      'Why would you run {domain} in a container instead of installing it directly on a virtual machine? Explain image and container.',
      'Explain how Docker helps {domain} run the same way on a laptop and in the cloud. What still differs between those environments?',
    ],
    concepts: [
      c('Image is the package', ['image', 'package', 'build'], 'An image packages the app and its dependencies.', 2),
      c('Container is a running image', ['container', 'running'], 'A container is a running instance of that image.', 2),
      c('Same artifact in each environment', ['same', 'laptop', 'environment'], 'The same image runs on a laptop and in the cloud, while config such as secrets still changes.', 1),
    ],
  },
  {
    id: 'cloud-k8s',
    skill: 'cloud',
    topic: 'Orchestration',
    levels: ['advanced'],
    stretch: 'Name a liveness check versus a readiness check.',
    prompts: [
      '{domain} runs as several containers. Explain what Kubernetes adds beyond Docker: scheduling, restarts, and a service in front of pods.',
      'A container in {domain} crashes once a day. How should an orchestrator restart it, and how do you stop sending traffic before it is ready?',
    ],
    concepts: [
      c('Scheduler places pods', ['schedule', 'pod', 'kubernetes', 'cluster'], 'The orchestrator places pods on machines that have capacity.', 2),
      c('Restart on failure', ['restart', 'crash', 'self heal', 'self-heal'], 'The kubelet follows the restart policy. A Deployment uses Always, so a crashed app container is restarted. Repeated failures can delay retries.', 2),
      c('Readiness before traffic', ['readiness', 'ready', 'health'], 'A readiness probe checks when a Pod can serve traffic. A Service normally sends requests only to ready endpoints.', 1),
    ],
  },
  {
    id: 'cloud-cicd',
    skill: 'cloud',
    topic: 'CI/CD',
    levels: ['intermediate', 'advanced'],
    stretch: 'If a person approves production releases, is that continuous delivery or continuous deployment?',
    example: 'Build 42 doubles the delivery fee in a checkout test. I stop the release and keep build 41 running. Once the fix passes, the team can approve the release or let the pipeline deploy automatically. If a live check fails, I restore the last working build.',
    prompts: [
      'Explain a CI/CD pipeline for {domain}: build, test, and deploy. Where should a failed test stop the release?',
      'How would you deploy {domain} to production without a person copying files by hand? Mention a pipeline and a rollback.',
    ],
    concepts: [
      c('CI builds and tests', ['ci', 'pipeline', 'build', 'test'], 'Continuous integration automatically builds and tests changes as the team integrates them.', 2),
      c('Delivery and deployment', ['deploy', 'cd', 'release', 'delivery', 'approval'], 'Continuous delivery keeps a tested build ready to release. Production may require manual approval. Continuous deployment automatically releases changes that pass all required checks.', 2),
      c('Stop and roll back', ['fail', 'rollback', 'roll back', 'block', 'restore'], 'Stop before production when a required test fails. For a faulty live release, restore the last known good version if compatible, then verify the affected flow.', 1),
    ],
  },
  {
    id: 'cloud-network',
    skill: 'cloud',
    topic: 'VPC and storage',
    levels: ['advanced'],
    stretch: 'Say which tier should not have a public IP.',
    prompts: [
      'Sketch the network for {domain}: a public load balancer, private app servers, and a private database. Why keep the database off the public internet?',
      'When would {domain} use object storage instead of a disk on the virtual machine? Mention files that many servers must read.',
    ],
    concepts: [
      c('Public edge, private app', ['public', 'private', 'load balancer', 'subnet'], 'The load balancer can be public. App servers and the database stay on private subnets.', 2),
      c('Database is not public', ['database', 'internet', 'not public'], 'The database should not have a public address. Only the app should reach it.', 2),
      c('Object storage for shared files', ['object', 's3', 'bucket', 'blob'], 'Object storage holds shared files, such as images, that every server can read.', 1),
    ],
  },
  {
    id: 'qa-testcase',
    skill: 'qa',
    topic: 'Test cases',
    levels: ['beginner'],
    stretch: 'Add one negative case and one boundary case.',
    prompts: [
      'Write the idea of a test case for login on {domain}. Include the steps, the input, and the expected result.',
      'What belongs in a good test case for the checkout form on {domain}? Cover a valid user and an invalid one.',
    ],
    concepts: [
      c('Steps and input', ['step', 'input', 'precondition'], 'A test case lists the setup, the steps, and the input.', 2),
      c('Expected result', ['expected', 'result', 'should'], 'It says what the user should see when the steps finish.', 2),
      c('Negative case', ['invalid', 'negative', 'wrong', 'error'], 'Also test a bad input, such as a wrong password, and the error you expect.', 1),
    ],
  },
  {
    id: 'qa-severity',
    skill: 'qa',
    topic: 'Severity and priority',
    levels: ['beginner', 'intermediate'],
    stretch: 'Give one bug that is high severity but low priority.',
    prompts: [
      'A typo is on the home page of {domain}, and a crash happens on a screen almost nobody opens. Explain severity versus priority.',
      'How do you decide which {domain} bug the team fixes first? Separate how bad the bug is from how soon it must be fixed.',
    ],
    concepts: [
      c('Severity is impact', ['severity', 'impact', 'how bad', 'crash'], 'Severity is how much the bug hurts the product, such as data loss or a crash.', 2),
      c('Priority is schedule', ['priority', 'first', 'soon', 'when'], 'Priority is when the team should fix it.', 2),
      c('They are not the same', ['not the same', 'different', 'high severity'], 'A typo on a sale banner may need an immediate fix before launch. A rare data loss bug is still severe. Check exposure, workarounds and harm before assigning its priority.', 1),
    ],
  },
  {
    id: 'qa-bug',
    skill: 'qa',
    topic: 'Bug reports',
    levels: ['beginner', 'intermediate'],
    stretch: 'Say why "it does not work" is not a useful title.',
    prompts: [
      'A payment button on {domain} fails only in one browser. What do you put in the bug report so a developer can reproduce it?',
      'Explain the fields of a useful bug report for {domain}: environment, steps, actual result, and expected result.',
    ],
    concepts: [
      c('Environment', ['browser', 'environment', 'version', 'device'], 'Name the browser, device, and build where it failed.', 1),
      c('Steps to reproduce', ['steps', 'reproduce', 'repro'], 'Write the exact steps so someone else can see the bug.', 2),
      c('Actual versus expected', ['actual', 'expected'], 'Say what happened and what should have happened.', 2),
    ],
  },
  {
    id: 'qa-regression',
    skill: 'qa',
    topic: 'Regression testing',
    levels: ['intermediate'],
    stretch: 'Say what a smoke test checks before a full regression.',
    prompts: [
      'A fix for {domain} search broke checkout last time. Explain regression testing. What would you retest besides the line that changed?',
      'Explain smoke testing versus a full regression pass before you release {domain}.',
    ],
    concepts: [
      c('Retest old behavior', ['regression', 'old', 'again', 'previous'], 'Regression testing checks that a change did not break behavior that used to work.', 2),
      c('Cover related flows', ['related', 'checkout', 'nearby', 'impact'], 'Retest the flows next to the change, not only the one line.', 1),
      c('Smoke is a short gate', ['smoke', 'critical', 'quick'], 'A smoke test is a short pass over critical paths before the deeper regression.', 2),
    ],
  },
  {
    id: 'qa-api',
    skill: 'qa',
    topic: 'API testing',
    levels: ['intermediate', 'advanced'],
    stretch: 'Name one status code you would assert besides 200.',
    prompts: [
      'How would you test a create-order API for {domain} without the UI? Mention status codes, the response body, and a bad payload.',
      'Explain what you check in an API test for {domain}: method, status, response fields, and an auth failure.',
    ],
    concepts: [
      c('Status code', ['status', '201', '400', '401', '404'], 'Assert the status code, not only that the call returned something.', 2),
      c('Response body', ['body', 'field', 'json', 'schema'], 'Check the important fields in the JSON body.', 2),
      c('Bad input and auth', ['invalid', 'unauthorized', 'missing', 'auth'], 'Send a bad payload and a request without a token, and expect the error statuses.', 1),
    ],
  },
  {
    id: 'qa-auto',
    skill: 'qa',
    topic: 'Automation',
    levels: ['intermediate', 'advanced'],
    stretch: 'Name one check you would keep manual.',
    prompts: [
      'Which tests for {domain} should be automated, and which should stay manual? Explain a stable UI selector versus a test that clicks coordinates.',
      'A Selenium suite for {domain} fails whenever a button moves by a few pixels. What makes a UI test stable?',
    ],
    concepts: [
      c('Automate stable repeated checks', ['automat', 'repeat', 'regression'], 'Automate checks you repeat every release, such as login and a core API.', 2),
      c('Stable selectors', ['selector', 'id', 'testid', 'data-testid'], 'Find elements by a stable id or test id, not by pixel position.', 2),
      c('Manual for new or visual work', ['manual', 'exploratory', 'visual'], 'Keep exploratory and one-off visual checks manual.', 1),
    ],
  },
]

function shuffle(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function mentions(hay, key) {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`(?:^|[^a-z0-9+])${escaped}(?:[^a-z0-9+]|$)`).test(` ${hay} `)
}

export function detectDomain(cvText) {
  const hay = foldText(cvText)
  for (const [label, keys] of DOMAINS) {
    if (keys.some((key) => mentions(hay, key))) return label
  }
  return 'web product'
}

export function inferSkills(cvText) {
  const hay = foldText(cvText)
  return CV_SKILLS.filter(([, keys]) => keys.some((key) => mentions(hay, key))).map(
    ([id]) => id
  )
}

function foldText(value) {
  return String(value || '').toLowerCase()
}

function fill(template, domain) {
  // A domain may stand alone ("in a shopping app") or modify a noun ("your shopping app branch").
  const article = /^[aeiou]/i.test(domain) ? 'an' : 'a'
  const text = template
    .replace(/\b(the|this|one|every|your|same|missing|which) \{domain\}/gi, '$1 ' + domain)
    .replace(/(?:\ban? )?\{domain\}/gi, article + ' ' + domain)
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function questionForDomain(item, domain) {
  return {
    ...item,
    prompts: item.prompts.map((text) => fill(text, domain)),
    stretch: fill(item.stretch, domain),
  }
}

const LEVEL_FALLBACK = {
  beginner: ['beginner', 'intermediate'],
  intermediate: ['intermediate', 'advanced', 'beginner'],
  advanced: ['advanced', 'intermediate'],
}

const COUNTS = { beginner: 5, intermediate: 6, advanced: 7 }

export function buildQuestions({
  skills,
  level,
  experienceYears,
  cvText,
  avoidIds,
}) {
  const selected = skills.filter((id) => HUBS[id])
  const inferred = inferSkills(cvText).filter((id) => HUBS[id])
  const primary = selected.length ? selected : inferred.length ? inferred : ['javascript']
  const domain = detectDomain(cvText)
  const count = COUNTS[level] || 6
  const avoid = new Set(avoidIds || [])
  const bands = LEVEL_FALLBACK[level] || ['intermediate']

  function takeFrom(skillIds, band, needed) {
    const bySkill = new Map(skillIds.map((id) => [id, []]))
    for (const item of BANK) {
      if (pickedIds.has(item.id)) continue
      if (!bySkill.has(item.skill)) continue
      if (!item.levels.includes(band)) continue
      bySkill.get(item.skill).push(item)
    }
    for (const list of bySkill.values()) {
      list.sort((a, b) => Number(avoid.has(a.id)) - Number(avoid.has(b.id)) || Math.random() - 0.5)
    }
    const skills = shuffle([...bySkill.keys()])
    const batch = []
    while (batch.length < needed) {
      const freshLeft = skills.some((skill) =>
        bySkill.get(skill).some((item) => !avoid.has(item.id))
      )
      let moved = false
      for (const skill of skills) {
        const list = bySkill.get(skill)
        const index = list.findIndex((item) => !freshLeft || !avoid.has(item.id))
        if (index < 0) continue
        batch.push(list.splice(index, 1)[0])
        moved = true
        if (batch.length === needed) break
      }
      if (!moved) break
    }
    return batch
  }

  const picked = []
  const pickedIds = new Set()
  function accept(batch) {
    for (const item of batch) {
      picked.push(item)
      pickedIds.add(item.id)
    }
  }
  for (const band of bands) {
    if (picked.length >= count) break
    accept(takeFrom(primary, band, count - picked.length))
  }
  const cvSkills = inferred.filter((id) => !primary.includes(id))
  for (const band of bands) {
    if (picked.length >= count || !cvSkills.length) break
    accept(takeFrom(cvSkills, band, count - picked.length))
  }
  const years = Number(experienceYears) || 0
  let experienceLine = ''
  if (years >= 5) {
    experienceLine = ' Answer like someone who has shipped this, not only a definition.'
  } else if (years < 1 && level === 'advanced') {
    experienceLine = ' Start from the basic idea, then go one step deeper.'
  }

  return {
    domain,
    skills: primary,
    questions: picked.map((template) => {
      const item = questionForDomain(template, domain)
      const prompts = item.prompts.filter(Boolean)
      const prompt = prompts[Math.floor(Math.random() * prompts.length)]
      const topicQuery = encodeURIComponent(`${item.topic} interview`)
      return {
        templateId: item.id,
        skill: item.skill,
        topic: item.topic,
        prompt: `${prompt}${experienceLine}`,
        concepts: item.concepts,
        stretch: item.stretch,
        refs: [
          ...HUBS[item.skill],
          {
            site: 'W3Schools search',
            url: `https://www.w3schools.com/search/search.asp?search=${topicQuery}`,
          },
        ],
      }
    }),
  }
}
