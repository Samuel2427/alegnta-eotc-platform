import crypto from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { Router } from 'express';
import { requireAuth, requireRole } from '../auth/crypto.js';

export function createChurchesRouter(db: DatabaseSync): Router {
  const router = Router();

  router.get(
    '/dioceses',
    requireAuth,
    requireRole('NATIONAL_ADMIN', 'DIOCESE_ADMIN', 'PARISH_ADMIN', 'TEACHER'),
    (_req, res) => {
      const rows = db
        .prepare(
          `SELECT d.id, d.name, d.name_am AS nameAm, d.region, d.archbishop_name AS archbishopName,
                  COUNT(p.id) AS parishCount
           FROM dioceses d
           LEFT JOIN parishes p ON p.diocese_id = d.id
           GROUP BY d.id
           ORDER BY d.name ASC`,
        )
        .all();
      res.json({ dioceses: rows });
    },
  );

  router.get('/parishes', (req, res) => {
    const { dioceseId, search } = req.query;
    const conditions: string[] = [];
    const params: string[] = [];

    if (dioceseId) {
      conditions.push('p.diocese_id = ?');
      params.push(String(dioceseId));
    }
    if (search) {
      conditions.push('(LOWER(p.name) LIKE ? OR p.name_am LIKE ? OR LOWER(p.city) LIKE ?)');
      const term = `%${String(search).trim().toLowerCase()}%`;
      params.push(term, `%${String(search).trim()}%`, term);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = db
      .prepare(
        `SELECT p.id, p.diocese_id AS dioceseId, d.name AS dioceseName,
                p.name, p.name_am AS nameAm, p.city, p.tabot_name AS tabotName,
                p.priest_in_charge AS priestInCharge, p.member_count AS memberCount
         FROM parishes p
         JOIN dioceses d ON d.id = p.diocese_id
         ${whereClause}
         ORDER BY p.member_count DESC`,
      )
      .all(...params);

    res.json({ parishes: rows });
  });

  router.get(
    '/parishes/:id/summary',
    requireAuth,
    requireRole('NATIONAL_ADMIN', 'DIOCESE_ADMIN', 'PARISH_ADMIN', 'TEACHER'),
    (req, res) => {
      const parish = db
        .prepare(
          `SELECT p.id, p.diocese_id AS dioceseId, d.name AS dioceseName,
                  p.name, p.name_am AS nameAm, p.city, p.tabot_name AS tabotName,
                  p.priest_in_charge AS priestInCharge, p.member_count AS memberCount
           FROM parishes p
           JOIN dioceses d ON d.id = p.diocese_id
           WHERE p.id = ?`,
        )
        .get(String(req.params.id));

      if (!parish) {
        res.status(404).json({ error: 'Parish not found' });
        return;
      }

      const totals = db
        .prepare(
          `SELECT COALESCE(SUM(amount_etb), 0) AS totalContributionsEtb,
                  COUNT(*) AS contributionCount
           FROM contributions
           WHERE parish_id = ?`,
        )
        .get(String(req.params.id));

      res.json({ parish, totals });
    },
  );

  router.post(
    '/parishes',
    requireAuth,
    requireRole('NATIONAL_ADMIN', 'DIOCESE_ADMIN'),
    (req, res) => {
      const { dioceseId, name, nameAm, city, tabotName, priestInCharge, memberCount = 100 } =
        req.body ?? {};
      if (!dioceseId || !name || !nameAm || !city || !tabotName || !priestInCharge) {
        res.status(400).json({ error: 'All parish fields are required.' });
        return;
      }
      const diocese = db.prepare('SELECT id FROM dioceses WHERE id = ?').get(String(dioceseId));
      if (!diocese) {
        res.status(404).json({ error: 'Diocese not found.' });
        return;
      }
      const id = `par-${crypto.randomUUID().slice(0, 8)}`;
      db.prepare(
        `INSERT INTO parishes (id, diocese_id, name, name_am, city, tabot_name, priest_in_charge, member_count, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        id,
        String(dioceseId),
        String(name),
        String(nameAm),
        String(city),
        String(tabotName),
        String(priestInCharge),
        Number(memberCount) || 100,
        new Date().toISOString(),
      );
      const created = db
        .prepare(
          `SELECT id, diocese_id AS dioceseId, name, name_am AS nameAm, city, tabot_name AS tabotName,
                  priest_in_charge AS priestInCharge, member_count AS memberCount
           FROM parishes WHERE id = ?`,
        )
        .get(id);
      res.status(201).json({ parish: created });
    },
  );

  router.get('/announcements', (_req, res) => {
    const announcements = db
      .prepare(
        `SELECT id, title, title_am AS titleAm, summary, summary_am AS summaryAm,
                category, ethiopian_date AS ethiopianDate, image_url AS imageUrl, created_at AS createdAt
         FROM announcements
         ORDER BY created_at DESC`,
      )
      .all();
    res.json({ announcements });
  });

  return router;
}
