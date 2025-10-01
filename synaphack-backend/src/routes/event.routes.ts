import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { requireAdmin, requireAuth, AuthRequest } from '../middleware/auth.js';

const prisma = new PrismaClient();
export const router = Router();

router.get('/', async (_req, res) => {
  const events = await prisma.event.findMany({ orderBy: { startDate: 'asc' } });
  res.json(events);
});

router.get('/:id', async (req, res) => {
  const event = await prisma.event.findUnique({ where: { id: req.params.id } });
  if (!event) return res.status(404).json({ error: 'Event not found' });
  res.json(event);
});

const eventSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  location: z.string().optional(),
});

router.post('/', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const parsed = eventSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const e = await prisma.event.create({ data: { ...parsed.data, startDate: new Date(parsed.data.startDate), endDate: new Date(parsed.data.endDate) } });
  res.status(201).json(e);
});

router.put('/:id', requireAuth, requireAdmin, async (req, res) => {
  const parsed = eventSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const data: any = { ...parsed.data };
  if (data.startDate) data.startDate = new Date(data.startDate);
  if (data.endDate) data.endDate = new Date(data.endDate);
  const updated = await prisma.event.update({ where: { id: req.params.id }, data }).catch(() => null);
  if (!updated) return res.status(404).json({ error: 'Event not found' });
  res.json(updated);
});

router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  const del = await prisma.event.delete({ where: { id: req.params.id } }).catch(() => null);
  if (!del) return res.status(404).json({ error: 'Event not found' });
  res.json({ ok: true });
});
