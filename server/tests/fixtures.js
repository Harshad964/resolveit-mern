import { randomBytes } from 'node:crypto';
export const validTicket = {
  title: 'VPN unavailable', description: 'VPN connection fails on the office network.',
  requester: 'Test Employee', assignee: 'IT team', category: 'Network',
  priority: 'High', status: 'Open'
};

// A test double only: production always uses the MongoDB store.
export function makeMemoryStore() {
  const data = new Map();
  return {
    list: async () => Array.from(data.values()).reverse(),
    get: async id => data.get(id) ?? null,
    create: async fields => {
      const record = { ...fields, _id: randomBytes(12).toString('hex'), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
      data.set(record._id, record);
      return record;
    },
    update: async (id, fields) => {
      const record = data.get(id);
      if (!record) return null;
      const updated = { ...record, ...fields, updatedAt: new Date().toISOString() };
      data.set(id, updated);
      return updated;
    },
    remove: async id => data.delete(id)
  };
}
