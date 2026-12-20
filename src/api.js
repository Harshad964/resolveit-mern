async function request(path = '', options = {}) {
  const response = await fetch('/api/tickets' + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.message || 'Unable to reach the support desk. Check the server.');
  if (data === null) throw new Error('Unexpected response from the server.');
  return data;
}

export const api = {
  list: () => request(),
  create: (ticket) => request('', { method: 'POST', body: JSON.stringify(ticket) }),
  update: (id, changes) => request('/' + id, { method: 'PATCH', body: JSON.stringify(changes) }),
  remove: (id) => request('/' + id, { method: 'DELETE' })
};
