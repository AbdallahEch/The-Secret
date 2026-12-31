import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { startDatabase } from './helpers/backend.js';

let database;

before(async () => {
  database = await startDatabase();
});

after(() => database.stop());

test('db:schema creates the tables and is safe to run again', async () => {
  assert.match(await database.runSchema(), /Tables: session, users/);
  assert.match(await database.runSchema(), /Tables: session, users/);
});
