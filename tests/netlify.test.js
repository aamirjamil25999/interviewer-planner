import test from 'node:test'
import assert from 'node:assert/strict'
import { createHandler } from '../netlify/adapter.mjs'
import { publishing } from '../client/publishing.js'

test('Netlify preview never verifies ads or uses production accounts', async () => {
  const site = {
    SITE_ENV: 'preview', SITE_URL: 'https://example.test',
    COMMERCIAL_HOSTING_CONFIRMED: 'yes', ADSENSE_CLIENT: 'ca-pub-1234567890123456',
  }
  assert.equal(publishing(site).adsTxt, '')
  assert.ok(publishing({ ...site, SITE_ENV: 'production' }).adsTxt)
  delete process.env.PREVIEW_DATABASE_URL
  process.env.DATABASE_URL = 'invalid-production-url'
  const handler = createHandler(false)
  const call = (path, headers = {}, body) => handler({
    path, httpMethod: body ? 'POST' : 'GET', headers: { host: 'preview.example', ...headers },
    body: body && JSON.stringify(body),
  }, {})
  for (const path of ['/api/health', '/.netlify/functions/api/health']) {
    const result = await call(path)
    assert.equal(result.statusCode, 200)
    assert.equal(JSON.parse(result.body).temporary, true)
    assert.equal(JSON.parse(result.body).ai, false)
  }
  assert.equal((await call('/api/interviews', { origin: 'https://other.example' }, {})).statusCode, 403)
  const mock = await call('/api/interviews', {
    origin: 'https://preview.example', 'content-type': 'application/json',
  }, { candidateName:'Demo',role:'Developer',level:'beginner',goal:'job',experienceId:'1',skills:['javascript'],round:'technical' })
  assert.equal(mock.statusCode, 201)
  const cookie = mock.headers['set-cookie'] ?? mock.multiValueHeaders['set-cookie']?.[0]
  assert.match(cookie, /HttpOnly/)
  assert.match(cookie, /Secure/)
  const path = '/api/interviews/' + JSON.parse(mock.body).id
  assert.equal((await call(path)).statusCode, 404)
  assert.equal((await call(path, { cookie: cookie.split(';')[0] })).statusCode, 200)
})

test('library routes keep drafts private, isolate admins and preserve older published versions',async()=>{
  delete process.env.PREVIEW_DATABASE_URL
  process.env.DATABASE_URL = 'invalid-production-url'
  const handler=createHandler(false)
  const call=(path,cookie='',data)=>handler({path,httpMethod:data?'POST':'GET',headers:{host:'preview.example',cookie,origin:'https://preview.example','content-type':'application/json'},body:data&&JSON.stringify(data)},{})
  const url='/api/admin/library'
  assert.equal((await call(url)).statusCode,401)
  const newUser=await call('/api/auth/signup','',{email:'editor@example.test',name:'Editor',password:crypto.randomUUID()})
  const cookie=(newUser.headers['set-cookie']??newUser.multiValueHeaders['set-cookie'][0]).split(';')[0]
  const item={slug:'demo-entry',kind:'question',title:'What is an example?',body:'A concrete answer with a test case. '.repeat(5),description:'One example',seo:'An example',action:'save',revision:0}
  assert.equal((await call(url,cookie,item)).statusCode,403)
  process.env.ADMIN_USER_IDS=JSON.parse(newUser.body).user.id
  assert.equal((await call(url,cookie,item)).statusCode,200)
  assert.equal((await call('/library/demo-entry')).statusCode,404)
  assert.doesNotMatch((await call('/library')).body,/demo-entry/)
  assert.equal((await call(url,cookie,item)).statusCode,409)
  assert.equal((await call(url,cookie,{...item,action:'publish',revision:1})).statusCode,200)
  assert.match((await call('/library')).body,/demo-entry/)
  const edited={...item,revision:2,body:'Hidden edit. '.repeat(12)}
  assert.equal((await call(url,cookie,edited)).statusCode,200)
  assert.match((await call('/library/demo-entry')).body,/concrete answer/)
  assert.doesNotMatch((await call('/library/demo-entry')).body,/Hidden edit/)
  assert.match((await call(url+'/demo-entry',cookie)).body,/Hidden edit/)
  assert.equal((await call(url,cookie,{...item,revision:3,action:'unpublish'})).statusCode,200)
  assert.equal((await call('/library/demo-entry')).statusCode,404)
  assert.equal((await call('/library/sitemap.xml')).statusCode,404)
  assert.equal((await call(url,cookie,{...item,revision:4,action:'publish',title:'Angle <tag> & text'})).statusCode,200)
  const published=await call('/library/demo-entry')
  assert.equal(published.statusCode,200)
  assert.match(published.body,/Angle &lt;tag&gt; &amp; text/)
  assert.match(published.headers['x-robots-tag'],/noindex/)
  assert.equal((await call('/.netlify/functions/api/library/demo-entry')).statusCode,200)
  delete process.env.ADMIN_USER_IDS
})
