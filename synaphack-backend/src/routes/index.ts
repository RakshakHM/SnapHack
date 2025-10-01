import { Router } from 'express';
import { router as auth } from './auth.routes.js';
import { router as events } from './event.routes.js';
import { router as registrations } from './registration.routes.js';
import { router as teams } from './team.routes.js';

export const router = Router();
router.use('/auth', auth);
router.use('/events', events);
router.use('/registrations', registrations);
router.use('/teams', teams);
