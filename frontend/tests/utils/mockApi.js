import { vi } from 'vitest';

/**
 * Replaces fetch with fake backend replies, keyed by method and path:
 * mockApi({ 'POST /api/users/login': [200, { user }] })
 * Anything not listed replies 401, like the backend does when nobody is logged in.
 */
export function mockApi(replies) {
  const fetchMock = vi.fn(async (url, { method = 'GET' } = {}) => {
    const [status, body] = replies[`${method} ${url}`] ?? [401, { error: 'Please log in first' }];
    return new Response(body ? JSON.stringify(body) : null, { status });
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

/** The JSON body sent to a path, or undefined if it was never called. */
export function sentBody(fetchMock, path) {
  const call = fetchMock.mock.calls.find(([url]) => url === path);
  return call && JSON.parse(call[1].body);
}
