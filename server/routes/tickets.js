import express from 'express';
import { validateTicket, validateId, HttpError } from '../lib/ticket.js';

export function ticketRoutes(store) {
  const router = express.Router();

  router.get('/', async (_req, res) => {
    res.json(await store.list());
  });

  router.post('/', async (req, res) => {
    res.status(201).json(await store.create(validateTicket(req.body)));
  });

  router.get('/:id', async (req, res) => {
    validateId(req.params.id);
    const ticket = await store.get(req.params.id);
    if (!ticket) throw new HttpError(404, 'Ticket not found.');
    res.json(ticket);
  });

  router.patch('/:id', async (req, res) => {
    validateId(req.params.id);
    const ticket = await store.update(req.params.id, validateTicket(req.body, true));
    if (!ticket) throw new HttpError(404, 'Ticket not found.');
    res.json(ticket);
  });

  router.delete('/:id', async (req, res) => {
    validateId(req.params.id);
    if (!await store.remove(req.params.id)) throw new HttpError(404, 'Ticket not found.');
    res.status(204).end();
  });

  return router;
}
