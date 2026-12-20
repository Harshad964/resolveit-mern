import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../app.js';
import { makeMemoryStore, validTicket } from './fixtures.js';

async function start(t, store = makeMemoryStore(), ready = () => true) {
  const server = createApp(store, ready).listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  return (path, method = 'GET', body) => fetch('http://127.0.0.1:' + server.address().port + '/api' + path, {
    method, headers: {'Content-Type':'application/json'},
    ...(body !== undefined ? { body: JSON.stringify(body) } : {})
  });
}
test('API: create, list, view, update and delete ticket', async t => {
  const call = await start(t);
  const response = await call('/tickets','POST',validTicket);
  assert.equal(response.status, 201);
  const ticket = await response.json();
  assert.equal(ticket.title, validTicket.title);
  assert.equal((await (await call('/tickets')).json()).length, 1);
  assert.equal((await call('/tickets/' + ticket._id)).status, 200);
  const update = await call('/tickets/' + ticket._id, 'PATCH', {status:'Resolved'});
  assert.equal(update.status, 200);
  assert.equal((await update.json()).status, 'Resolved');
  assert.equal((await call('/tickets/'+ticket._id,'DELETE')).status, 204);
  assert.equal((await call('/tickets/'+ticket._id)).status, 404);
  assert.equal((await (await call('/tickets')).json()).length, 0);
});
test('API: invalid title, category and non-string inputs are rejected', async t => {
  const call = await start(t);
  for (const bad of [{title:''}, {category:'invalid'}, {priority:{$ne:'Low'}}, {description:'short'}]) {
    assert.equal((await call('/tickets','POST',{...validTicket,...bad})).status, 400);
  }
  assert.equal((await (await call('/tickets')).json()).length,0);
});
test('API: missing and malformed ticket IDs return appropriate errors', async t => {
  const call = await start(t);
  assert.equal((await call('/tickets/not-an-id')).status,400);
  assert.equal((await call('/tickets/' + 'a'.repeat(24))).status,404);
  assert.equal((await call('/tickets/' + 'a'.repeat(24),'DELETE')).status,404);
  assert.equal((await call('/tickets/' + 'a'.repeat(24),'PATCH',{status:'Open'})).status,404);
});
test('API: invalid update and unknown fields do not change stored ticket', async t => {
  const call = await start(t);
  const created = await (await call('/tickets','POST',validTicket)).json();
  const path = '/tickets/' + created._id;
  assert.equal((await call(path,'PATCH',{status:'Bad'})).status,400);
  assert.equal((await call(path,'PATCH',{unrecognized:true})).status,400);
  assert.equal((await call(path,'PATCH',{_id:'changed',status:'In Progress'})).status,200);
  const after = await (await call(path)).json();
  assert.equal(after._id,created._id);
  assert.equal(after.status,'In Progress');
});
test('API: unavailable database returns 503 and unknown API returns 404', async t => {
  const call = await start(t, makeMemoryStore(), () => false);
  assert.equal((await call('/health')).status,503);
  assert.equal((await call('/tickets')).status,503);
  assert.equal((await call('/missing')).status,404);
});
test('API: unexpected storage error does not leak internals', async t => {
  const store = makeMemoryStore();
  store.list = async () => {throw new Error('private connection details')};
  const call = await start(t, store);
  const result = await call('/tickets');
  assert.equal(result.status,500);
  assert.equal((await result.json()).message,'Something went wrong. Please try again.');
});
