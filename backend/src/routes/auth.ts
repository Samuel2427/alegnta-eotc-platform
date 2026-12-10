import crypto from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { Router } from 'express';
import type { User } from '@eotc/shared';
import {
  hashPassword,
  requireAuth,
  signToken,
  verifyPassword,
  type AuthenticatedRequest,
} from '../auth/crypto.js';

interface UserRow {
  id: string;
  full_name: string;
  full_name_am: string | null;
  email: string;
  phone: string;
  password_hash: string;
  role: User['role'];
  diocese_id: string | null;
  parish_id: string | null;
  parish_name: string | null;
  diocese_name: string | null;
  preferred_language: 'en' | 'am';
  age: number | null;
  knowledge_level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | null;
  monthly_tithe_commitment_etb: number;
  created_at: string;
}

function mapUser(row: UserRow): User {
  return {
    id: row.id,
    fullName: row.full_name,
    fullNameAm: row.full_name_am ?? undefined,
    email: row.email,
    phone: row.phone,
    role: row.role,
    dioceseId: row.diocese_id,
    parishId: row.parish_id,
    parishName: row.parish_name,
    dioceseName: row.diocese_name,
    preferredLanguage: row.preferred_language,
    age: row.age,
    knowledgeLevel: row.knowledge_level ?? 'BEGINNER',
    monthlyTitheCommitmentEtb: row.monthly_tithe_commitment_etb,
    createdAt: row.created_at,
  };
}

export function getUserById(db: DatabaseSync, id: string): User | null {
  const row = db
    .prepare(
      `SELECT u.*, p.name AS parish_name, d.name AS diocese_name
       FROM users u
       LEFT JOIN parishes p ON p.id = u.parish_id
       LEFT JOIN dioceses d ON d.id = u.diocese_id
       WHERE u.id = ?`,
    )
    .get(id) as UserRow | undefined;
  return row ? mapUser(row) : null;
}

export function createAuthRouter(db: DatabaseSync): Router {
  const router = Router();

  router.post('/register', (req, res) => {
    const {
      fullName,
      fullNameAm,
      email,
      phone,
      password,
      parishId,
      preferredLanguage = 'am',
      monthlyTitheCommitmentEtb = 0,
    } = req.body ?? {};

    if (!fullName || !email || !phone || !password) {
      res.status(400).json({ error: 'Full name, email, phone, and password are required.' });
      return;
    }
    if (String(password).length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters.' });
      return;
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = db
      .prepare('SELECT id FROM users WHERE email = ?')
      .get(normalizedEmail) as { id: string } | undefined;
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    let resolvedParishId: string | null = parishId ? String(parishId) : 'par-trinity';
    let resolvedDioceseId: string | null = 'dio-addis';
    const parish = db
      .prepare('SELECT id, diocese_id FROM parishes WHERE id = ?')
      .get(resolvedParishId) as { id: string; diocese_id: string } | undefined;
    if (!parish) {
      resolvedParishId = null;
      resolvedDioceseId = null;
    } else {
      resolvedDioceseId = parish.diocese_id;
    }

    const id = `usr-${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();
    const hash = hashPassword(String(password));

    db.prepare(
      `INSERT INTO users (id, full_name, full_name_am, email, phone, password_hash, role, diocese_id, parish_id, preferred_language, monthly_tithe_commitment_etb, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 'MEMBER', ?, ?, ?, ?, ?)`,
    ).run(
      id,
      String(fullName).trim(),
      fullNameAm ? String(fullNameAm).trim() : null,
      normalizedEmail,
      String(phone).trim(),
      hash,
      resolvedDioceseId,
      resolvedParishId,
      preferredLanguage === 'en' ? 'en' : 'am',
      Number(monthlyTitheCommitmentEtb) || 0,
      now,
    );

    const user = getUserById(db, id)!;
    const token = signToken({
      sub: user.id,
      email: user.email,
      role: user.role,
      parishId: user.parishId,
      dioceseId: user.dioceseId,
    });

    res.status(201).json({ token, user });
  });

  router.post('/login', (req, res) => {
    const { email, password } = req.body ?? {};
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const row = db
      .prepare(
        `SELECT u.*, p.name AS parish_name, d.name AS diocese_name
         FROM users u
         LEFT JOIN parishes p ON p.id = u.parish_id
         LEFT JOIN dioceses d ON d.id = u.diocese_id
         WHERE u.email = ?`,
      )
      .get(normalizedEmail) as UserRow | undefined;

    if (!row || !verifyPassword(String(password), row.password_hash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const user = mapUser(row);
    const token = signToken({
      sub: user.id,
      email: user.email,
      role: user.role,
      parishId: user.parishId,
      dioceseId: user.dioceseId,
    });

    res.json({ token, user });
  });

  router.get('/me', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = getUserById(db, req.user!.sub);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    res.json({ user });
  });

  router.patch('/me', requireAuth, (req: AuthenticatedRequest, res) => {
    const { preferredLanguage, parishId, monthlyTitheCommitmentEtb, age, knowledgeLevel } =
      req.body ?? {};
    const current = getUserById(db, req.user!.sub);
    if (!current) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    const nextLang = preferredLanguage === 'en' || preferredLanguage === 'am'
      ? preferredLanguage
      : current.preferredLanguage;
    let nextParishId = current.parishId ?? null;
    let nextDioceseId = current.dioceseId ?? null;

    if (parishId) {
      const parish = db
        .prepare('SELECT id, diocese_id FROM parishes WHERE id = ?')
        .get(String(parishId)) as { id: string; diocese_id: string } | undefined;
      if (!parish) {
        res.status(400).json({ error: 'Selected parish does not exist.' });
        return;
      }
      nextParishId = parish.id;
      nextDioceseId = parish.diocese_id;
    }

    const nextCommitment =
      monthlyTitheCommitmentEtb !== undefined
        ? Math.max(0, Number(monthlyTitheCommitmentEtb) || 0)
        : current.monthlyTitheCommitmentEtb ?? 0;

    const nextAge =
      age !== undefined && age !== null && age !== ''
        ? Math.max(4, Math.min(120, Math.round(Number(age))))
        : current.age ?? null;

    const nextKnowledge =
      knowledgeLevel === 'BEGINNER' ||
      knowledgeLevel === 'INTERMEDIATE' ||
      knowledgeLevel === 'ADVANCED'
        ? knowledgeLevel
        : current.knowledgeLevel ?? 'BEGINNER';

    db.prepare(
      `UPDATE users
       SET preferred_language = ?, parish_id = ?, diocese_id = ?, monthly_tithe_commitment_etb = ?,
           age = ?, knowledge_level = ?
       WHERE id = ?`,
    ).run(nextLang, nextParishId, nextDioceseId, nextCommitment, nextAge, nextKnowledge, current.id);

    const updated = getUserById(db, current.id)!;
    res.json({ user: updated });
  });

  return router;
}
