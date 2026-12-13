import {test} from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {createHandler} from '../netlify/adapter.mjs'
test('pilot consent is per account, reversible and private to admin', async()=>{
 delete process.env.PREVIEW_DATABASE_URL
 process.env.DATABASE_URL='invalid-production-url'
 const handler=createHandler(false)
 async function call(path,cookie='',body,status=200){
  const res=await handler({path:'/api/'+path,httpMethod:body?'POST':'GET',headers:{host:'preview.example',cookie,origin:'https://preview.example','content-type':'application/json'},body:body&&JSON.stringify(body)},{})
  assert.equal(res.statusCode,status,path+' '+res.body.slice(0,120))
  assert.match(res.headers['cache-control'],/no-store/)
  return {...JSON.parse(res.body),cookie:res.headers['set-cookie']?.split(';')[0]}
 }
 const signup=(name)=>call('auth/signup','',{name,email:name+'@example.test',password:randomUUID()},201)
 const a=await signup('april'),b=await signup('bob')
 await call('pilots','',null,401)
 const token=(await call('pilots',a.cookie)).guard
 const data={token,offer:'college',action:'request',consent:true}
 await call('pilots',a.cookie,{...data,consent:false},400)
 await call('pilots',b.cookie,data,409)
 await call('pilots',a.cookie,{...data,offer:'random'},400)
 await call('pilots',a.cookie,data)
 assert.equal((await call('pilots',a.cookie,data)).items.length,1)
 assert.equal((await call('pilots',b.cookie)).items.length,0)
 await call('admin/pilots',a.cookie,null,403)
 process.env.ADMIN_USER_IDS=b.user.id
 const list=await call('admin/pilots',b.cookie)
 assert.equal(list.items[0].email,'april@example.test')
 const marked=await call('admin/pilots',b.cookie,{...list.items[0],reviewed:true,token:list.guard})
 assert.equal(marked.items[0].reviewed,true)
 await call('pilots',a.cookie,{...data,action:'withdraw'})
 assert.equal((await call('admin/pilots',b.cookie)).items.length,0)
 delete process.env.ADMIN_USER_IDS
})
