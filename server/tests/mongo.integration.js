import 'dotenv/config';
import mongoose from 'mongoose';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mongoStore } from '../lib/mongoStore.js';
import { Ticket } from '../models/Ticket.js';
import { validTicket } from './fixtures.js';

test('MongoDB integration: persist, retrieve, update, validate and delete', async t => {
  if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI in .env to run the real database test.');
  const dbName = 'resolveit_test_' + Date.now();
  await mongoose.connect(process.env.MONGODB_URI, {dbName, serverSelectionTimeoutMS:10000});
  t.after(async () => {
    try { await mongoose.connection.dropDatabase(); }
    finally { await mongoose.disconnect(); }
  });
  const created = await mongoStore.create(validTicket);
  const id = created._id.toString();
  assert.equal((await mongoStore.get(id)).title,validTicket.title);
  assert.equal((await mongoStore.list()).length,1);
  assert.equal((await mongoStore.update(id,{status:'Resolved'})).status,'Resolved');
  await assert.rejects(() => Ticket.create({...validTicket,priority:'Invalid'}),{name:'ValidationError'});
  assert.ok(await mongoStore.remove(id));
  assert.equal(await mongoStore.get(id),null);
});
