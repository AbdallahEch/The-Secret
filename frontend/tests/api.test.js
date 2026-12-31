import { describe, it, expect, vi } from 'vitest';
import { api } from '../src/api.js';
import { mockApi, sentBody } from './utils/mockApi.js';

describe('api', () => {
  it('sends the body as JSON and returns the reply', async () => {
    const fetchMock = mockApi({ 'POST /api/things': [200, { ok: true }] });

    await expect(api('/things', { method: 'POST', body: { a: 1 } })).resolves.toEqual({ ok: true });
    expect(sentBody(fetchMock, '/api/things')).toEqual({ a: 1 });
  });

  it('accepts a reply without a body', async () => {
    mockApi({ 'POST /api/things': [204] });

    await expect(api('/things', { method: 'POST' })).resolves.toBeNull();
  });

  it('throws the message sent by the backend', async () => {
    mockApi({ 'GET /api/things': [400, { error: 'Bad thing' }] });

    await expect(api('/things')).rejects.toThrow('Bad thing');
  });

  it('throws a general message when the backend sends none', async () => {
    mockApi({ 'GET /api/things': [500] });

    await expect(api('/things')).rejects.toThrow('Something went wrong');
  });

  it('throws a clear message when the server cannot be reached', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    await expect(api('/things')).rejects.toThrow('Could not reach the server');
  });
});
