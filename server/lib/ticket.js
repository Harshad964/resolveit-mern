export const CATEGORIES = ['Software', 'Hardware', 'Network', 'Cloud', 'Other'];
export const PRIORITIES = ['Low', 'Medium', 'High'];
export const STATUSES = ['Open', 'In Progress', 'Resolved'];

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Build a new object explicitly, rather than trusting arbitrary request fields.
export function validateTicket(body, partial = false) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'A ticket object is required.');
  }
  const result = {};
  const defaults = { priority: 'Medium', status: 'Open', assignee: '' };
  const texts = { title: [3, 100], description: [10, 1000], requester: [2, 80], assignee: [0, 80] };
  const choices = { category: CATEGORIES, priority: PRIORITIES, status: STATUSES };
  for (const [field, [min, max]] of Object.entries(texts)) {
    if (partial && !Object.hasOwn(body, field)) continue;
    const raw = Object.hasOwn(body, field) ? body[field] : defaults[field];
    if (typeof raw !== 'string' || raw.trim().length < min || raw.trim().length > max) {
      throw new HttpError(400, field + ' must be between ' + min + ' and ' + max + ' characters.');
    }
    result[field] = raw.trim();
  }
  for (const [field, values] of Object.entries(choices)) {
    if (partial && !Object.hasOwn(body, field)) continue;
    const value = Object.hasOwn(body, field) ? body[field] : defaults[field];
    if (!values.includes(value)) throw new HttpError(400, 'Invalid ' + field + '.');
    result[field] = value;
  }
  if (partial && !Object.keys(result).length) throw new HttpError(400, 'No supported fields to update.');
  return result;
}

export function validateId(id) {
  if (typeof id !== 'string' || !/^[a-f0-9]{24}$/i.test(id)) {
    throw new HttpError(400, 'Invalid ticket ID.');
  }
}
