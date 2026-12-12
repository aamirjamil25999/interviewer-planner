export const languages = {
  js: ['JavaScript', 'Standard JavaScript. Return the answer from solve.'],
  py: ['Python 3', 'Skulpt subset. Use built-ins or bundled modules. No pip or file access.'],
  cpp: [
    'C / C++ basics',
    'JSCPP subset. Use loops, fixed arrays and functions. No STL, main or headers.',
  ],
  ts: ['TypeScript', 'Types are stripped before execution. No type checking or imports.'],
  lua: ['Lua', 'Use 1-based tables for lists. Return a dense table for a list result.'],
  coffee: ['CoffeeScript', 'CoffeeScript 2. The last expression is returned.'],
}
export function cppShape([input, expected]) {
  const array = Array.isArray(input)
  const pair = array && Array.isArray(input[0])
  const list = Array.isArray(expected)
  const string = typeof expected === 'string'
  const args = pair
    ? 'int a[], int n, int b[], int m'
    : array
      ? 'int input[], int n'
      : typeof input === 'string'
        ? 'char input[], int n'
        : 'int input'
  const output = list ? ', int output[]' : string ? ', char output[]' : ''
  return {
    args: args + output,
    pair,
    list,
    string,
    help: output
      ? 'Write values to output from index 0 and return the count.'
      : typeof expected === 'boolean'
        ? 'Return 1 for true or 0 for false.'
        : 'Return the integer result.',
  }
}
export function starter(lang, example) {
  const shape = cppShape(example)
  return {
    js: 'function solve(input) {\n  // Return your answer\n}',
    ts:
      'function solve(input: ' +
      tsType(example[0]) +
      '): ' +
      tsType(example[1]) +
      ' {\n  // Return your answer\n}',
    py: 'def solve(input):\n    # Return your answer\n    pass',
    lua: 'function solve(input)\n  -- Return your answer\nend',
    coffee: 'solve = (input) ->\n  # Return your answer\n  null',
    cpp: 'int solve(' + shape.args + ') {\n  // ' + shape.help + '\n  return 0;\n}',
  }[lang]
}
function tsType(v) {
  return Array.isArray(v) ? tsType(v[0]) + '[]' : typeof v
}
export const firstExample = {
  js: 'function solve(input){return [...new Set(input)]}',
  ts: 'function solve(input:number[]):number[]{return [...new Set(input)]}',
  py: 'def solve(input):\n    return list(dict.fromkeys(input))',
  lua: 'function solve(input)\n  local s,r={},{}\n  for _,x in ipairs(input) do\n    if not s[x] then\n      table.insert(r,x)\n      s[x]=true\n    end\n  end\n  return r\nend',
  coffee: 'solve = (input) -> Array.from(new Set(input))',
  cpp: 'int solve(int input[],int n,int output[]){\n  int count=0;\n  for(int i=0;i<n;i++){\n    int found=0;\n    for(int j=0;j<count;j++){\n      if(output[j]==input[i])found=1;\n    }\n    if(!found){output[count]=input[i];count++;}\n  }\n  return count;\n}',
}
