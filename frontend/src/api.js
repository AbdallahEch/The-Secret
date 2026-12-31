// Sends a request to the backend and returns its JSON reply.
// Throws an Error with a message that can be shown to the user.
export async function api(path, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: body && { 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error('Could not reach the server. Please try again.');
  }

  const data = await res.json().catch(() => null); // logout has no reply body
  if (!res.ok) {
    throw new Error(data?.error ?? 'Something went wrong. Please try again.');
  }
  return data;
}
