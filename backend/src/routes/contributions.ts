import crypto from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { Router } from 'express';
import {
  formatEthiopianDate,
  getEthiopianMonthKey,
  toEthiopianDate,
  type ContributionType,
  type PaymentMethod,
} from '@eotc/shared';
import { requireAuth, requireRole, type AuthenticatedRequest } from '../auth/crypto.js';

const VALID_TYPES: ContributionType[] = ['TITHE', 'OFFERING', 'VOW', 'BUILDING'];
const VALID_METHODS: PaymentMethod[] = ['TELEBIRR', 'CBE_BIRR', 'CHAPA', 'BANK_TRANSFER'];

export function createContributionsRouter(db: DatabaseSync): Router {
  const router = Router();

  router.get('/my', requireAuth, (req: AuthenticatedRequest, res) => {
    const rows = db
      .prepare(
        `SELECT c.id, c.user_id AS userId, c.donor_name AS donorName, c.parish_id AS parishId,
                p.name AS parishName, p.name_am AS parishNameAm, d.name AS dioceseName,
                c.type, c.amount_etb AS amountEtb, c.payment_method AS paymentMethod,
                c.payment_reference AS paymentReference, c.receipt_code AS receiptCode,
                c.ethiopian_date AS ethiopianDate, c.ethiopian_month_key AS ethiopianMonthKey,
                c.vow_purpose AS vowPurpose, c.notes, c.proof_file_name AS proofFileName,
                c.proof_data_url AS proofDataUrl, c.status, c.created_at AS createdAt
         FROM contributions c
         JOIN parishes p ON p.id = c.parish_id
         JOIN dioceses d ON d.id = p.diocese_id
         WHERE c.user_id = ?
         ORDER BY c.created_at DESC`,
      )
      .all(req.user!.sub);

    const currentMonthKey = getEthiopianMonthKey();
    const summary = db
      .prepare(
        `SELECT
           COALESCE(SUM(CASE WHEN type = 'TITHE' THEN amount_etb ELSE 0 END), 0) AS totalTitheEtb,
           COALESCE(SUM(CASE WHEN type != 'TITHE' THEN amount_etb ELSE 0 END), 0) AS totalOfferingEtb,
           COALESCE(SUM(CASE WHEN type = 'TITHE' AND ethiopian_month_key = ? THEN amount_etb ELSE 0 END), 0) AS currentMonthTitheEtb,
           COUNT(DISTINCT CASE WHEN type = 'TITHE' THEN ethiopian_month_key END) AS titheMonthsCount
         FROM contributions
         WHERE user_id = ?`,
      )
      .get(currentMonthKey, req.user!.sub);

    res.json({ contributions: rows, summary, currentMonthKey });
  });

  router.get(
    '/ledger',
    requireAuth,
    requireRole('NATIONAL_ADMIN', 'DIOCESE_ADMIN', 'PARISH_ADMIN'),
    (req: AuthenticatedRequest, res) => {
      const { parishId, type } = req.query;
      const conditions: string[] = [];
      const params: string[] = [];

      if (req.user!.role === 'PARISH_ADMIN' && req.user!.parishId) {
        conditions.push('c.parish_id = ?');
        params.push(req.user!.parishId);
      } else if (parishId) {
        conditions.push('c.parish_id = ?');
        params.push(String(parishId));
      }

      if (type && VALID_TYPES.includes(type as ContributionType)) {
        conditions.push('c.type = ?');
        params.push(String(type));
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      const rows = db
        .prepare(
          `SELECT c.id, c.user_id AS userId, c.donor_name AS donorName, c.parish_id AS parishId,
                  p.name AS parishName, p.name_am AS parishNameAm, d.name AS dioceseName,
                  c.type, c.amount_etb AS amountEtb, c.payment_method AS paymentMethod,
                  c.payment_reference AS paymentReference, c.receipt_code AS receiptCode,
                  c.ethiopian_date AS ethiopianDate, c.ethiopian_month_key AS ethiopianMonthKey,
                  c.vow_purpose AS vowPurpose, c.notes, c.proof_file_name AS proofFileName,
                c.proof_data_url AS proofDataUrl, c.status, c.created_at AS createdAt
           FROM contributions c
           JOIN parishes p ON p.id = c.parish_id
           JOIN dioceses d ON d.id = p.diocese_id
           ${whereClause}
           ORDER BY c.created_at DESC
           LIMIT 100`,
        )
        .all(...params);

      res.json({ ledger: rows });
    },
  );

  router.post('/', requireAuth, (req: AuthenticatedRequest, res) => {
    const {
      parishId,
      type,
      amountEtb,
      paymentMethod,
      vowPurpose,
      notes,
      payerPhone,
      proofFileName,
      proofDataUrl,
    } = req.body ?? {};

    if (!parishId || !VALID_TYPES.includes(type) || !VALID_METHODS.includes(paymentMethod)) {
      res.status(400).json({ error: 'Valid parish, contribution type, and payment method are required.' });
      return;
    }

    const numericAmount = Number(amountEtb);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      res.status(400).json({ error: 'Contribution amount must be greater than 0 ETB.' });
      return;
    }

    const parish = db
      .prepare('SELECT id, name FROM parishes WHERE id = ?')
      .get(String(parishId)) as { id: string; name: string } | undefined;
    if (!parish) {
      res.status(404).json({ error: 'Selected parish was not found.' });
      return;
    }

    const user = db
      .prepare('SELECT id, full_name FROM users WHERE id = ?')
      .get(req.user!.sub) as { id: string; full_name: string } | undefined;
    if (!user) {
      res.status(404).json({ error: 'User account not found.' });
      return;
    }

    const nowDate = new Date();
    const etDate = toEthiopianDate(nowDate);
    const ethiopianDate = formatEthiopianDate(nowDate, 'am');
    const ethiopianMonthKey = getEthiopianMonthKey(nowDate);
    const suffix = crypto.randomInt(1000, 9999);
    const receiptCode = `EOTC-${etDate.year}-${suffix}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

    const prefixMap: Record<PaymentMethod, string> = {
      TELEBIRR: 'TB',
      CBE_BIRR: 'CBE',
      CHAPA: 'CHP',
      BANK_TRANSFER: 'BNK',
    };
    const paymentReference = `${prefixMap[paymentMethod as PaymentMethod]}-${Date.now().toString().slice(-7)}`;
    const id = `con-${crypto.randomUUID().slice(0, 8)}`;
    const createdAt = nowDate.toISOString();

    const fullNotes = payerPhone ? `${notes ? notes + ' · ' : ''}Account: ${payerPhone}` : notes ?? null;

    db.prepare(
      `INSERT INTO contributions (id, user_id, donor_name, parish_id, type, amount_etb, payment_method, payment_reference, receipt_code, ethiopian_date, ethiopian_month_key, vow_purpose, notes, proof_file_name, proof_data_url, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'COMPLETED', ?)`,
    ).run(
      id,
      user.id,
      user.full_name,
      parish.id,
      type,
      numericAmount,
      paymentMethod,
      paymentReference,
      receiptCode,
      ethiopianDate,
      ethiopianMonthKey,
      vowPurpose ? String(vowPurpose).trim() : null,
      fullNotes,
      proofFileName ? String(proofFileName).slice(0, 200) : null,
      proofDataUrl ? String(proofDataUrl) : null,
      createdAt,
    );

    const created = db
      .prepare(
        `SELECT c.id, c.user_id AS userId, c.donor_name AS donorName, c.parish_id AS parishId,
                p.name AS parishName, p.name_am AS parishNameAm, d.name AS dioceseName,
                c.type, c.amount_etb AS amountEtb, c.payment_method AS paymentMethod,
                c.payment_reference AS paymentReference, c.receipt_code AS receiptCode,
                c.ethiopian_date AS ethiopianDate, c.ethiopian_month_key AS ethiopianMonthKey,
                c.vow_purpose AS vowPurpose, c.notes, c.proof_file_name AS proofFileName,
                c.proof_data_url AS proofDataUrl, c.status, c.created_at AS createdAt
         FROM contributions c
         JOIN parishes p ON p.id = c.parish_id
         JOIN dioceses d ON d.id = p.diocese_id
         WHERE c.id = ?`,
      )
      .get(id);

    res.status(201).json({ contribution: created });
  });

  router.get('/verify/:receiptCode', (req, res) => {
    const code = String(req.params.receiptCode).trim().toUpperCase();
    const contribution = db
      .prepare(
        `SELECT c.id, c.donor_name AS donorName, c.parish_id AS parishId,
                p.name AS parishName, p.name_am AS parishNameAm, d.name AS dioceseName,
                c.type, c.amount_etb AS amountEtb, c.payment_method AS paymentMethod,
                c.payment_reference AS paymentReference, c.receipt_code AS receiptCode,
                c.ethiopian_date AS ethiopianDate, c.status, c.created_at AS createdAt
         FROM contributions c
         JOIN parishes p ON p.id = c.parish_id
         JOIN dioceses d ON d.id = p.diocese_id
         WHERE UPPER(c.receipt_code) = ?`,
      )
      .get(code);

    if (contribution) {
      res.json({ verified: true, kind: 'CONTRIBUTION', record: contribution });
      return;
    }

    const charityDonation = db
      .prepare(
        `SELECT cd.id, cd.donor_name AS donorName, cd.amount_etb AS amountEtb,
                cd.payment_method AS paymentMethod, cd.receipt_code AS receiptCode,
                cd.ethiopian_date AS ethiopianDate, cd.created_at AS createdAt,
                cc.title AS campaignTitle
         FROM charity_donations cd
         JOIN charity_campaigns cc ON cc.id = cd.campaign_id
         WHERE UPPER(cd.receipt_code) = ?`,
      )
      .get(code);

    if (charityDonation) {
      res.json({ verified: true, kind: 'CHARITY_DONATION', record: charityDonation });
      return;
    }

    res.status(404).json({ verified: false, error: 'No verified receipt matches this code.' });
  });

  return router;
}
