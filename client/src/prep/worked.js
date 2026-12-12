export const worked = {
  'py-collections':
    'I use a list for an ordered feed that may repeat items and a dict keyed by product ID for direct lookup. Looking up an ID in a dict is O(1) on average. Scanning the list can visit every item. I would check for duplicate IDs when building the dict.',
  'py-exceptions':
    'I put the file read inside try and catch FileNotFoundError in except so I can ask for a different path. The else branch processes a successful read. Finally runs on either path. A with block closes the file even if processing fails.',
  'py-decorator':
    'A decorator receives a function and returns a wrapper. The wrapper starts a timer, calls the original with *args and **kwargs, and returns its result. I log elapsed time in finally so errors still propagate. functools.wraps preserves the original name.',
  'py-env':
    'Each project gets its own environment via python -m venv .venv. I activate it, install pinned dependencies with python -m pip and check the interpreter path. Separate site-packages directories let two projects use different versions.',
  'java-pillars':
    'A User hides its private address and validates changes through an update method. That is encapsulation. Admin extends User through inheritance. If both implement permissions(), calling it on a User reference dispatches to the actual instance. That is polymorphism.',
  'java-abstract':
    'An interface Payable defines pay() for unrelated Card and Wallet implementations. An abstract class makes sense when related types need the same instance state, constructor checks and shared implementation. A class may implement several interfaces but extend only one class.',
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
    'Use products for the current name and price. Each order line references the product ID and keeps a quantity. Store the actual unit price paid on that line as a historical fact, so future price changes cannot rewrite a receipt.',
  'sql-tx':
    'Begin a transaction, debit the source if funds suffice, check the affected row and credit the destination. Commit only when both succeed. Otherwise roll back. Atomicity prevents a partial transfer, while isolation controls what concurrent transactions can observe.',
}
