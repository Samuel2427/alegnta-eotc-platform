import type { DatabaseSync } from 'node:sqlite';
import cors from 'cors';
import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import { createDatabase } from './db/database.js';
import { seedDatabase } from './db/seed.js';
import { createAnalyticsRouter } from './routes/analytics.js';
import { createAuthRouter } from './routes/auth.js';
import { createCharityRouter } from './routes/charity.js';
import { createChurchesRouter } from './routes/churches.js';
import { createContributionsRouter } from './routes/contributions.js';
import { createPaymentsRouter } from './routes/payments.js';
import { createSundaySchoolRouter } from './routes/sundaySchool.js';

export function createApp(options?: { dbPath?: string }): { app: Express; db: DatabaseSync } {
  const db = createDatabase(options?.dbPath);
  seedDatabase(db);

  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '6mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'alegnta-eotc-api', timestamp: new Date().toISOString() });
  });

  app.use('/api/auth', createAuthRouter(db));
  app.use('/api/churches', createChurchesRouter(db));
  app.use('/api/contributions', createContributionsRouter(db));
  app.use('/api/payments', createPaymentsRouter(db));
  app.use('/api/charity', createCharityRouter(db));
  app.use('/api/sunday-school', createSundaySchoolRouter(db));
  app.use('/api/analytics', createAnalyticsRouter(db));

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[API Error]', err);
    res.status(500).json({ error: 'Internal server error' });
  });

  return { app, db };
}
