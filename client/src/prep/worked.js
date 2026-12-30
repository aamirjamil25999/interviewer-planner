export const worked = {
  'js-types':
    'The quantity field returns "0". Loose equality converts it, so "0" == 0 is true. Strict equality keeps the types distinct, so "0" === 0 is false. The string is truthy while the number is falsy. I reject a blank field before converting it because Number("") also returns zero.',
  'js-closure':
    'My makeCounter function creates a private count and returns a function that increments it. The returned function keeps access to that outer variable after makeCounter finishes. Two calls on the cart counter give 1 and 2. A new counter for the wishlist still starts at 1.',
  'js-hoisting':
    'Inside a function, reading i just before var i = 0 gives undefined. Hoisting creates the function-scoped binding before the assignment runs. With let or const, the same early read throws a ReferenceError because the block-scoped binding is in its temporal dead zone. Now imagine a loop from 0 through 2 queuing one timer per step. With var i all three callbacks see 3 after the loop. With let i each iteration captures its own value, so the callbacks see 0, 1 and 2.',
  'js-event-loop':
    'I log A, schedule a zero-delay timer for B, queue a resolved promise callback for C and end the handler with D. The order is A, D, C, B. The call stack clears before the promise microtask runs. A long loop before D blocks the main thread and delays both callbacks.',
  'js-this':
    'In cart.total(), the cart object is the receiver. Passing cart.total as a callback loses that call site. A plain call in strict mode gives the method an undefined this. I pass cart.total.bind(cart) or an arrow like () => cart.total(). For one immediate call, total.call(cart) also works.',
  'js-debounce':
    'For search I wait for a 250 ms pause. Each keystroke calls clearTimeout on the old timer and starts a new one. Keys at 0, 80 and 150 ms produce one request around 400 ms. For a scroll indicator I would throttle updates to at most one per 100 ms while scrolling continues.',
  'react-state':
    'I start liked with useState(false). Each tap calls setLiked(previous => !previous), so React queues a render with the new state and the heart changes. Assigning a normal variable cannot schedule that render. If likes live in an object, I copy it and replace the changed field.',
  'react-effect':
    'My product request reads filterId, so I use [filterId] as the dependency array for useEffect. It runs after the first commit and again when the filter changes. Depending on the list that I replace with each response would start another fetch after every update and create a loop. If I switch from shoes to bags, cleanup cancels the shoes request and marks its result stale. I check that flag before updating state so a late response cannot replace the bags.',
  'react-keys':
    'I type a note into the second product card, then sort by price. If the key is the array index, React can keep the note in position two when another product moves there. A stable product ID gives each card its own identity among siblings, so its state follows the product.',
  'react-context':
    'For a cart badge and a nearby list I lift the cart items to their common parent and derive the count from those items. Passing props through unrelated layouts just to reach checkout is prop drilling. A cart context provider lets the header and checkout share one small state without adding a store. When that value changes, its consumers render again. I keep a search draft local so typing does not also update the cart context.',
  'react-memo':
    'Typing in the parent can render its table child again. I measure the cost first. React.memo can skip work when props stay equal. I use useMemo for an expensive sorted list and useCallback for a handler passed to the memoized child. If the filter really changes the rows, the table still needs to update.',
  'react-fetch':
    'When the category changes I start loading in useEffect, leaving render free of network calls. I check response.ok before using the data. Success with zero products gets an empty-state message. A failed request gets a retry button. I cancel the old request when the category changes.',
  'react-controlled':
    'I initialize email to an empty string and pass value={email} to the input. Its onChange updates state from the typed value. React is the single source of truth, so a reset can also clear the preview. For an uncontrolled field I can read the current DOM value on submit.',
  'node-loop':
    'If a request spends 200 ms hashing on the main thread, callbacks for other requests wait on that event loop. I use an asynchronous password hashing API backed by workers and limit concurrent work. I compare the response time of a separate product request during a burst of sign-ins.',
  'node-modules':
    'My CommonJS invoice file loads a helper with require. The ES module equivalent uses import and export. The module cache usually lets callers reuse the same instance. In a circular dependency, one file might read a partial CommonJS export or an uninitialized ES binding. I move shared price rules to a third file.',
  'node-errors':
    'An order insert rejects. I await it inside try/catch and send the error to next(err) in an Express handler. The error middleware returns one safe status and message. If a helper lets the rejection propagate, its caller must handle it. Starting the promise and ignoring it risks an unhandled rejection.',
  'node-http':
    'The server listens on port 3000. For GET /items/7 I read the request method and path, look up item 7, set the JSON content type and end the response with status 200 and the item. A missing item gets 404. I end the response once on either path.',
  'node-env':
    'I read process.env.DATABASE_URL at startup. My development environment points to a disposable database and production receives its own secret from the host. I commit a sample with just the variable name, keep local credentials out of Git and report missing settings without printing the URL.',
  'node-streams':
    'I pipe a readable CSV stream to the HTTP response with pipeline. It moves chunks through memory and propagates failures. A slower client creates backpressure, which pauses the source until the destination can accept more. I test with a slow download and check that memory stays bounded.',
  'ex-middleware':
    'I register a request logger first, an auth check second and the order handler last. The check reads req and either calls next() or returns res.sendStatus(401). Sending a response does not stop JavaScript execution. Falling through to next() could run the protected handler and send a second response.',
  'ex-rest':
    'POST /items creates an item with 201. GET /items/7 reads it, PATCH updates a field and DELETE can return 204 with an empty body. An invalid price gets 400. A missing item gets 404. I reserve 500 for an unexpected server failure and keep internal details out of the response.',
  'ex-auth':
    'I leave the catalogue public. For an order, middleware validates the session and checks ownership. A missing session gets 401 and an authenticated user without permission can get 403. I store a salted password hash and keep passwords, cookies and bearer tokens out of logs.',
  'ex-errors':
    'I register a four-argument handler (err, req, res, next) after the routes. A failed request can call next(err), and Express 5 forwards a rejected promise returned by a route. The handler sends a consistent JSON error and request ID. If headers were sent, I delegate to the next error handler.',
  'ex-validation':
    'The server validates required email and age fields before saving. I reject invalid email formats and non-integer or out-of-range ages with 400. I allow only expected fields and assign the shopper role on the server. A client can change a hidden input, so it cannot grant admin access.',
  'css-semantic':
    'I place the logo in header, category links in nav, product details in main and support links in footer. These landmarks help a screen reader jump straight to the product. Add to cart uses a button so keyboard users can activate it with Enter or Space.',
  'css-layout':
    'My toolbar uses flex with a gap so search and sort share one row and wrap on mobile. For the gallery I use grid with repeat(auto-fit, minmax(14rem, 1fr)) so cards align across rows and columns. I check the narrowest screen with a long product name.',
  'css-specificity':
    'Within the same origin, layer and importance, #buy beats .sale, which beats button. Two matching single classes tie on specificity, so the later rule wins. I inspect the cascade and replace an overly specific selector. Adding !important would make a future disabled state harder to override.',
  'css-a11y':
    'I connect the email label to the input with for and id. A text error explains that the address needs an @ sign, and aria-describedby connects that message to the field. I mark it invalid, check contrast and use Tab to verify visible keyboard focus. Color alone would miss some users.',
  'mongo-model':
    'I store each order as a document in an orders collection and embed its bounded list of items, quantities and prices paid. One read can reconstruct the receipt. In a relational design, the order and its lines could use separate tables. I keep a frequently changing catalogue outside the receipt.',
  'mongo-embed':
    'Comments can grow without a fixed limit. I store them in a separate collection with a user ID reference and index the user ID and timestamp for paging. I might embed a small profile summary read together with the user. Embedding the entire history would create an unbounded document.',
  'dsa-structures':
    'For a feed that jumps to item 500, an array gives direct access by index. Inserting at the front can shift every item. With a linked list I can insert after a known node by changing pointers in constant time. To find that node by position, I may have to walk the list first.',
  'dsa-complexity':
    'On 15 sorted IDs, a missing target may take 15 comparisons in a linear scan. Binary search checks the middle and discards about half each time, leaving 7, 3, 1 and then 0 candidates. The worst-case time complexity is O(n) versus O(log n). A nested three-step check per item still takes O(n).',
  'dsa-hash':
    'For target 10 and values [4, 5, 5], I look for the complement in a hash map before saving each index. The second 5 finds the first 5. Checking first prevents one item from pairing with itself. I trade O(n) extra space for O(n) average time instead of testing every pair.',
  'dsa-stack':
    'I push the previous cart state before adding a mug and again before changing its quantity. The first undo pops the quantity change. The next restores the cart without the mug. This is last in, first out. A bracket checker also uses a stack to match the newest opening bracket first.',
  'dsa-binary':
    'To find 90 in the sorted prices [30, 60, 90], I check index 1 first. Since 60 is too low, I move the left boundary to mid + 1. Index 2 matches. In an inclusive window, keeping mid after a mismatch can leave a one-item window unchanged and cause an infinite loop.',
  'git-basics':
    'I changed the cart and a draft note. I run git add cart.js and check the staged diff, then git commit records only the staged fix in my local history. My teammate cannot fetch that commit until I push the branch to the shared remote.',
  'git-branch':
    'I create a search branch from main while my teammate works on payments. A pull request shows reviewers the search changes and test results separately. If search needs another day, the payment fix can still merge. I update my branch and rerun integration tests before merging it.',
  'git-conflict':
    'Both branches changed the same line in pricing.js. In a normal two-way conflict display, the block labelled HEAD contains my current version. The separator divides it from the incoming change. I check whether tax applies before or after the discount, combine the rules, remove the markers and test a receipt. I run git add pricing.js, check git status for unresolved files and finish the merge with git commit.',
  'git-rebase':
    'If my branch is simply behind main, a fast-forward moves it ahead without a new commit. If I have added search and my teammate has added payments on main, merging main into my branch can join both histories with a merge commit. A rebase instead replays my search commits on the updated main, giving those commits new IDs. I avoid rebasing shared work because teammates may have based new changes on the original IDs.',
  'oop-encap':
    'The wallet keeps its balance private. A debit method rejects nonpositive amounts and any amount above the available balance. With 50 available, a debit of 60 fails and leaves 50. I can change the internal representation to integer paise without making callers enforce the rule.',
  'oop-poly':
    'Checkout receives a PaymentMethod interface and calls pay(amount). A card implementation authorizes through a gateway and a wallet implementation checks its balance. Polymorphism lets each handle the same method differently. I can register a new type such as UPI without changing checkout.',
  'oop-solid':
    'I split the class into a repository for user data, a tax calculator and an email sender. Each has a single reason to change. When a tax rule changes I can test the calculation with a sample cart without opening a database connection or sending a receipt.',
  'oop-compose':
    'An admin service has a logger and a billing policy. With composition I can reuse the logger for a support agent without granting billing actions. I would use inheritance only for a true subtype that can safely replace its parent wherever the parent is expected.',
  'sd-cache':
    'I cache the product description by ID with a short TTL and invalidate it on edits. If a popular entry expires, I let one request reload it and share that result with waiting readers to prevent a stampede. Checkout still verifies price and stock against current records.',
  'sd-scale':
    'Vertical scaling gives one server more memory or CPU. Horizontal scaling adds servers behind a load balancer. If login state lives only on server A, a request routed to B may appear signed out. I move sessions to a shared store and test a checkout while draining A.',
  'sd-ratelimit':
    'For an example login policy I limit repeated attempts over a short window. All app servers use an atomic shared counter with expiry, so changing servers cannot reset the rate. I combine account and network limits to avoid blocking a whole campus too easily. Excess requests receive 429 and a retry time.',
  'sd-shortener':
    'POST /links accepts a validated destination. I generate a random code, save it under a unique database constraint and retry on collision. GET /r/abc looks up the mapping in a cache or the database and sends a 302 redirect. Changing the destination invalidates that cache entry.',
  'cloud-models':
    'For IaaS I rent a virtual machine and patch the guest operating system myself. With PaaS I deploy the store code while the provider runs the platform. With SaaS I use a finished order-management product and configure staff access. In each case I still manage who can see customer data.',
  'cloud-iam':
    'A staff user identifies a person. The receipt worker assumes a role with temporary credentials. Its policy allows writes only to the receipt location. To test least privilege, I verify that it can save a receipt but cannot delete unrelated files.',
  'cloud-docker':
    'I build an image containing the checkout service and its dependencies, then run a container from that image. I promote the same image digest from staging to production and provide environment-specific settings at runtime. Each running instance has its own process state, so I store orders outside the container.',
  'cloud-k8s':
    'The scheduler assigns checkout pods to nodes. If a container crashes, the node can restart it according to policy. A Deployment maintains the desired replicas. A Service provides a stable address and normally sends traffic only to ready endpoints. I test that a starting pod passes readiness before taking orders.',
  'cloud-network':
    'The public load balancer receives HTTPS traffic. Only that entry point can reach the private app servers, and only the app tier can reach the database port. The database has no public address. Product images use shared object storage so every server can serve the same catalogue.',
  'qa-testcase':
    'Precondition: a verified test shopper is signed out. I enter the valid test credentials, submit once and open the cart. The expected result is that shopper’s saved cart. Then I sign out and repeat with a wrong password. The error should leave the account page inaccessible.',
  'qa-severity':
    'Severity measures impact and priority determines how soon we act. A crash that loses a saved return is high severity even if few shoppers encounter it. A spelling mistake on a campaign banner may be low severity but urgent before launch. I record reach, data loss and available workarounds.',
  'qa-bug':
    'On the staging build, Safari 17 on macOS 14 fails twice in three attempts. Steps to reproduce: add one mug, open checkout, choose the test card and press Pay once. Expected one confirmation. Actual result is a spinner for 30 seconds. I include the build ID, a redacted recording and the comparison browser version.',
  'qa-regression':
    'After a search fix I repeat the old failing query, open a result, add it to the cart and finish a test checkout. I also check the related empty-results flow and returning to the cart. A quick smoke test covers the critical path. Regression tests cover these previously working variations too.',
  'qa-api':
    'I send an authenticated POST for two test items and expect status 201. I check the JSON body for an order ID, quantity and server-calculated total, then retrieve that order. A negative quantity should get 400 under our contract. A missing session should get 401. Neither failure should create an order.',
  'qa-auto':
    'I automate a repeatable cart total check with fixed prices and locate checkout by its button role and accessible name. That selector survives a layout change. I use manual exploratory testing for a new mobile checkout to spot a keyboard covering the address field or confusing error wording.',
  'py-collections':
    'I use a mutable list for an ordered feed that may repeat items and a dict keyed by product ID for direct lookup. Looking up an ID in a dict is O(1) on average. Scanning the list can visit every item. I would check for duplicate IDs when building the dict.',
  'py-exceptions':
    'I put the file read inside try and catch FileNotFoundError in except so I can ask for a different path. The else branch processes a successful read. Finally runs on either path. A with block closes the file even if processing fails.',
  'py-decorator':
    'Writing @timed above a function replaces it with the result of timed(function). My decorator returns a wrapper that starts a timer, calls the original with *args and **kwargs, and returns its result. I log elapsed time in finally so errors still propagate. functools.wraps preserves the original name.',
  'py-env':
    'Each project gets its own environment via python -m venv .venv. I activate it, install pinned dependencies with python -m pip and check the interpreter path. Separate site-packages directories let two projects use different versions.',
  'java-pillars':
    'A User hides its private address and validates changes through an update method. That is encapsulation. Admin extends User through inheritance. If both implement permissions(), calling it on a User reference dispatches to the actual instance. That is polymorphism.',
  'java-abstract':
    'An interface Payable defines pay() for unrelated Card and Wallet implementations. An abstract class makes sense when related types need the same instance state, constructor checks and shared implementation. A class may implement multiple interfaces but extend only one class.',
  'java-map':
    'A HashMap uses a key’s hashCode to select a bucket, then checks equals for a matching key. Lookup is constant time on average. Equal keys with inconsistent hashes may enter different buckets, so a lookup can miss a stored user.',
  'java-exceptions':
    'A checked IOException must be caught or declared with throws. An unchecked IllegalArgumentException can propagate without a declaration. A custom InvalidCatalogException helps a caller distinguish invalid data from a missing file while preserving the cause.',
  'sql-keys':
    'Use users.id as the primary key and make users.email UNIQUE and NOT NULL if each account requires a unique address. Set orders.user_id as a foreign key referencing users.id. Now the database can reject orders pointing to nonexistent users.',
  'sql-join':
    'An INNER JOIN returns matching pairs only. A customer without orders disappears. Starting with customers and using LEFT JOIN orders keeps that customer with NULL order values. Start from orders instead to preserve orders without customers.',
  'sql-index':
    'A B-tree index on email can narrow a selective WHERE email = ? lookup without scanning every order. I compare query plans and execution time on similar data. Indexes also take space and each write must maintain the affected entries.',
  'sql-normal':
    'Separate products and order lines into two tables. If we repeat the current product name on each line, a partial update can leave inconsistent names. I store that name once and reference the product ID. Each line keeps the quantity and price paid because a later price change must not rewrite a receipt.',
  'sql-tx':
    'Begin a transaction, debit the source if funds suffice, check the affected row and credit the destination. Commit only when both succeed. Otherwise roll back. Atomicity prevents a partial transfer, while isolation controls what concurrent transactions can observe.',
}
