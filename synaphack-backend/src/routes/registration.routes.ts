import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { requireAuth, requireAdmin, AuthRequest } from '../middleware/auth.js';

const prisma = new PrismaClient();
export const router = Router();

const registrationSchema = z.object({
  eventId: z.string().cuid(),
  phone: z.string().min(7).max(20),
  college: z.string().min(2),
  teamName: z.string().min(2),
});

router.post('/', requireAuth, async (req: AuthRequest, res) => {
  const parsed = registrationSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  let { eventId, phone, college, teamName } = parsed.data;

  // ensure event exists
  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) return res.status(404).json({ error: 'Event not found' });

  // update user profile details
  await prisma.user.update({ where: { id: req.user!.id }, data: { phone, college } });

  // normalize team name (trim + lowercase) for case-insensitive uniqueness
  teamName = teamName.trim().toLowerCase();
  // handle team creation/join via normalized name
  let teamId: string | undefined = undefined;
  {
    const existing = await prisma.team.findFirst({ where: { eventId, name: teamName } });
    if (existing) {
      teamId = existing.id;
      await prisma.user.update({ where: { id: req.user!.id }, data: { teamId } });
    } else {
      const created = await prisma.team.create({ data: { eventId, name: teamName } });
      teamId = created.id;
      await prisma.user.update({ where: { id: req.user!.id }, data: { teamId } });
    }
  }

  // Enforce: only one registration per team for an event
  if (teamId) {
    const existingTeamReg = await prisma.registration.findFirst({ where: { eventId, teamId } });
    if (existingTeamReg) {
      return res.status(409).json({ error: 'This team is already registered for the event' });
    }
  }

  try {
    const reg = await prisma.registration.create({ data: { userId: req.user!.id, eventId, teamId } });
    res.status(201).json(reg);
  } catch (e: any) {
    if (e.code === 'P2002') return res.status(409).json({ error: 'Already registered for this event' });
    res.status(500).json({ error: 'Failed to register' });
  }
});

// Admin: list registrations for event
router.get('/event/:eventId', requireAuth, requireAdmin, async (req, res) => {
  const regs = await prisma.registration.findMany({
    where: { eventId: req.params.eventId },
    include: { user: true, team: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json(regs);
});
