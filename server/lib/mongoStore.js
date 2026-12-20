import { Ticket } from '../models/Ticket.js';

export const mongoStore = {
  list: () => Ticket.find().sort({ createdAt: -1 }).lean(),
  get: (id) => Ticket.findById(id).lean(),
  create: (data) => Ticket.create(data),
  update: (id, data) => Ticket.findByIdAndUpdate(
    id, { $set: data }, { returnDocument: 'after', runValidators: true }
  ).lean(),
  remove: (id) => Ticket.findByIdAndDelete(id).lean()
};
