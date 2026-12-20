import mongoose from 'mongoose';
import { CATEGORIES, PRIORITIES, STATUSES } from '../lib/ticket.js';

const ticketSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 3, maxlength: 100 },
  description: { type: String, required: true, trim: true, minlength: 10, maxlength: 1000 },
  requester: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  assignee: { type: String, trim: true, maxlength: 80, default: '' },
  category: { type: String, required: true, enum: CATEGORIES },
  priority: { type: String, enum: PRIORITIES, default: 'Medium' },
  status: { type: String, enum: STATUSES, default: 'Open' },
}, { timestamps: true, versionKey: false });

export const Ticket = mongoose.model('Ticket', ticketSchema);
