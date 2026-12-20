import 'dotenv/config';
import mongoose from 'mongoose';
import { createApp } from './app.js';
import { mongoStore } from './lib/mongoStore.js';

const uri = process.env.MONGODB_URI;
const port = Number(process.env.PORT || 5000);

if (!uri) {
  console.error('Missing MONGODB_URI. Copy .env.example to .env and configure MongoDB.');
  process.exit(1);
}
try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  const server = createApp(mongoStore, () => mongoose.connection.readyState === 1)
    .listen(port, '127.0.0.1', () => console.log('ResolveIT running at http://localhost:' + port));
  const shutdown = () => server.close(async () => { await mongoose.disconnect(); process.exit(0); });
  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
} catch (error) {
  console.error('MongoDB connection failed. Check your URI, credentials and network access.', error.name);
  process.exit(1);
}
