import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { requireAuth, AuthRequest } from '../middleware/auth.js';

const prisma = new PrismaClient();
export const router = Router();

const teamSchema = z.object({ eventId: z.string().cuid(), name: z.string().min(2) });

router.post('/', requireAuth, async (req: AuthRequest, res) => {
  const parsed = teamSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const { eventId, name } = parsed.data;
  // create team and set user.teamId
  try {
    const team = await prisma.team.create({ data: { name, eventId } });
    await prisma.user.update({ where: { id: req.user!.id }, data: { teamId: team.id } });
    res.status(201).json(team);
  } catch (e: any) {
    if (e.code === 'P2002') return res.status(409).json({ error: 'Team name already exists for this event' });
    res.status(500).json({ error: 'Failed to create team' });
  }
});

const joinSchema = z.object({ eventId: z.string().cuid(), name: z.string().min(2) });
router.post('/join', requireAuth, async (req: AuthRequest, res) => {
  const parsed = joinSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const { eventId, name } = parsed.data;
  const team = await prisma.team.findFirst({ where: { eventId, name } });
  if (!team) return res.status(404).json({ error: 'Team not found' });
  await prisma.user.update({ where: { id: req.user!.id }, data: { teamId: team.id } });
  res.json({ ok: true, team });
});
