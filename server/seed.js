import 'dotenv/config';
import mongoose from 'mongoose';
import { Ticket } from './models/Ticket.js';

const data = [
  { title: 'VPN connection unavailable', description: 'VPN fails when connecting to the internal network from home.', requester: 'Aarav Patil', assignee: 'Network team', category: 'Network', priority: 'High', status: 'Open' },
  { title: 'Cloud storage access request', description: 'New developer needs access to the shared cloud storage workspace.', requester: 'Meera Joshi', assignee: 'Cloud team', category: 'Cloud', priority: 'Medium', status: 'In Progress' },
  { title: 'Printer not detected', description: 'The office printer is not visible in the device list.', requester: 'Rohan Shah', category: 'Hardware', priority: 'Low', status: 'Resolved' },
  { title: 'Build pipeline fails', description: 'The staging build exits with an error after dependency installation.', requester: 'Isha Kale', assignee: 'DevOps team', category: 'Software', priority: 'High', status: 'In Progress' },
  { title: 'Email notifications delayed', description: 'Internal team notifications arrive ten minutes late.', requester: 'Neha Desai', category: 'Software', priority: 'Medium', status: 'Open' },
  { title: 'Monitor flickering', description: 'The secondary display occasionally becomes blank.', requester: 'Aditya Rao', category: 'Hardware', priority: 'Low', status: 'Resolved' }
];
try {
  if (!process.env.MONGODB_URI) throw new Error('Configure .env first.');
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  if (await Ticket.countDocuments()) console.log('Database already contains tickets; no sample data added.');
  else { await Ticket.insertMany(data); console.log('Inserted six fictional demonstration tickets.'); }
} catch (error) {
  console.error('Seed failed:', error.name);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
