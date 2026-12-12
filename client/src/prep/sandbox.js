import { getQuickJS } from 'quickjs-emscripten'
import { cppShape } from './languages.js'
const quote = JSON.stringify
// Only the fixed problem inputs are encoded in Lua or C++ source.
function luaValue(value) {
  return Array.isArray(value) ? '{' + value.map(luaValue).join(',') + '}' : quote(value)
}
function cppProgram(code, input, shape) {
  const { pair, list, string } = shape
  const data = pair ? input : [input]
  const arrays = data
    .map((v, i) =>
      typeof v === 'number'
        ? ''
        : typeof v === 'string'
          ? 'char a' +
            i +
            '[' +
            (v.length + 1) +
            ']={' +
            [...v].map((c) => c.charCodeAt(0) + ',').join('') +
            '0};'
          : 'int a' + i + '[' + (v.length + 1) + ']={' + [...v, 0].join(',') + '};',
    )
    .join('')
  const args = data.map((v, i) => (typeof v === 'number' ? v : 'a' + i + ',' + v.length))
  if (list || string) args.push('out')
  const print =
    list || string
      ? 'if(k<0||k>128){cout<<"invalid length";return 0;}for(int i=0;i<k;i++){cout<<out[i]' +
        (list ? '<<" "' : '') +
        ';}'
      : 'cout<<k;'
  return (
    '#include <iostream>\nusing namespace std;\n' +
    code +
    '\nint main(){' +
    arrays +
    (string ? 'char' : 'int') +
    ' out[128];int k=solve(' +
    args.join(',') +
    ');' +
    print +
    'return 0;}'
  )
}
function guest(lang, code, input, expected, shape) {
  const call = '\n;JSON.stringify(solve(' + quote(input) + '))'
  switch (lang) {
    case 'js':
      return code + call
    case 'ts':
      return (
        'eval(Sucrase.transform(' +
        quote(code) +
        ',{transforms:["typescript"]}).code+' +
        quote(call) +
        ')'
      )
    case 'coffee':
      return 'eval(CoffeeScript.compile(' + quote(code) + ',{bare:true})+' + quote(call) + ')'
    case 'py':
      return (
        'Sk.configure({__future__:Sk.python3,output:()=>{},read:x=>Sk.builtinFiles.files[x]});try{const m=Sk.importMainWithBody("main",false,' +
        quote(code) +
        ',false);if(!m.$d.solve)throw Error("Define solve(input)");JSON.stringify(Sk.ffi.remapToJs(Sk.misceval.callsimArray(m.$d.solve,[Sk.ffi.remapToPy(' +
        quote(input) +
        ')])))}catch(e){throw Error(String(e))}'
      )
    case 'lua':
      return (
        'const r=fengari.load(' +
        quote(code + '\nreturn solve(' + luaValue(input) + ')') +
        ')();if(r && typeof r.get==="function"){const a=[];for(let i=1;i<=129&&r.get(i)!==undefined;i++)a.push(r.get(i));JSON.stringify(a)}else{JSON.stringify(r)}'
      )
    case 'cpp':
      return (
        'let s="";JSCPP.run(' +
        quote(cppProgram(code, input, shape)) +
        ',"",{stdio:{write:x=>{if(s.length>2048)throw Error("Output limit");s+=x}}});' +
        (shape.list
          ? 'JSON.stringify(s.trim()?s.trim().split(/\\s+/).map(Number):[])'
          : shape.string
            ? 'JSON.stringify(s)'
            : typeof expected === 'boolean'
              ? 's==="1"?"true":s==="0"?"false":s'
              : 's')
      )
    default:
      throw Error('Unsupported language')
  }
}
// Interpreters and student code run entirely inside QuickJS, without worker or browser bindings.
// A fresh VM per case prevents globals and module state from affecting subsequent tests.
export async function grade(lang, code, cases, runtime = '') {
  if (!code.trim() || code.length > 12500)
    throw Error('Enter a solution of up to 12,000 characters.')
  const vm = await getQuickJS()
  const shape = cppShape(cases[0])
  const shim =
    'var window=globalThis,self=window,console={log(){},warn(){},error(){}},setTimeout=()=>{},addEventListener=()=>{},process={env:{}};\n'
  return cases.map(([input, expected]) => {
    const source =
      (runtime ? shim + runtime + '\n' : '') + guest(lang, code, input, expected, shape)
    const until = Date.now() + (runtime ? 1800 : 300)
    const result = vm.evalCode(source, {
      memoryLimitBytes: (runtime ? 32 : 8) * 1024 * 1024,
      maxStackSizeBytes: 1024 * 1024,
      shouldInterrupt: () => Date.now() > until,
    })
    return { ok: result === quote(expected), actual: String(result).slice(0, 150) }
  })
}
