import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import requireAuth from '../src/middleware/require-auth.js';

function fakeResponse() {
  const res = {};
  res.status = mock.fn(() => res);
  res.json = mock.fn(() => res);
  return res;
}

test('requireAuth lets a logged-in user through', () => {
  const res = fakeResponse();
  const next = mock.fn();

  requireAuth({ session: { userId: 1 } }, res, next);

  assert.equal(next.mock.callCount(), 1);
  assert.equal(res.status.mock.callCount(), 0);
});

test('requireAuth stops a visitor who is not logged in', () => {
  const res = fakeResponse();
  const next = mock.fn();

  requireAuth({ session: {} }, res, next);

  assert.equal(next.mock.callCount(), 0);
  assert.deepEqual(res.status.mock.calls[0].arguments, [401]);
});
