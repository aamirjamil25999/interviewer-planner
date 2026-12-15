import { test } from 'node:test'
import assert from 'node:assert/strict'
import { notifyInbox } from '../server/inboxAlert.js'

test('Only production submits a fixed inbox signal and never forwards user inputs', async () => {
  const calls = []
  const send = async (url, params) => {
    calls.push({ url, ...params })
    return { status: 303 }
  }
  assert.equal(await notifyInbox(false, 'preview', send), 'off')
  assert.equal(calls.length, 0)
  assert.equal(await notifyInbox(false, 'production', send), 'accepted')
  assert.equal(await notifyInbox(true, 'production', send), 'accepted')
  assert.equal(calls[0].url, 'https://interviewplanner.top/')
  assert.equal(calls[0].method, 'POST')
  assert.equal(calls[0].redirect, 'manual')
  const payload = Object.fromEntries(calls[0].body)
  assert.deepEqual(Object.keys(payload), ['form-name', 'notice', 'inbox', 'time'])
  assert.equal(payload['form-name'], 'inbox-alert')
  assert.equal(payload.inbox, 'https://interviewplanner.top/admin#contact')
  assert.match(calls[1].body.get('notice'), /Test/)
  assert.equal(await notifyInbox(false, 'production', async () => ({ status: 404 })), 'failed')
  assert.equal(
    await notifyInbox(false, 'production', async () => {
      throw Error('offline')
    }),
    'failed',
  )
})
