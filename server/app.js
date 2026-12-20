import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ticketRoutes } from './routes/tickets.js';
import { HttpError } from './lib/ticket.js';

const dist = fileURLToPath(new URL('../dist', import.meta.url));

export function createApp(store, isReady = () => true) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (_req, res) => {
    const ready = isReady();
    res.status(ready ? 200 : 503).json({ database: ready ? 'connected' : 'unavailable' });
  });
  app.use('/api/tickets', (_req, _res, next) => {
    if (!isReady()) return next(new HttpError(503, 'Database is unavailable. Try again.'));
    next();
  }, ticketRoutes(store));
  app.use('/api', (_req, res) => res.status(404).json({ message: 'API endpoint not found.' }));
  app.use(express.static(dist));
  app.get('/', (_req, res, next) => res.sendFile(path.join(dist, 'index.html'), (err) => err && next(err)));

  app.use((error, _req, res, _next) => {
    if (error instanceof HttpError) return res.status(error.status).json({ message: error.message });
    if (error.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON.' });
    if (error.type === 'entity.too.large') return res.status(413).json({ message: 'Request is too large.' });
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid ticket data.' });
    }
    if (error.code === 'ENOENT') return res.status(404).json({ message: 'Run npm run build, or use npm run dev.' });
    console.error('Request failed:', error.name);
    res.status(500).json({ message: 'Something went wrong. Please try again.' });
  });
  return app;
}
