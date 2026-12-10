import crypto from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { Router } from 'express';
import {
  formatEthiopianDate,
  toEthiopianDate,
  type CharityCategory,
  type PaymentMethod,
} from '@eotc/shared';
import {
  optionalAuth,
  requireAuth,
  requireRole,
  type AuthenticatedRequest,
} from '../auth/crypto.js';

const VALID_CATEGORIES: CharityCategory[] = [
  'CLERGY_ELDER_CARE',
  'ABINET_EDUCATION',
  'ORPHAN_FAMILY_AID',
  'EMERGENCY_RELIEF',
];
const VALID_METHODS: PaymentMethod[] = ['TELEBIRR', 'CBE_BIRR', 'CHAPA', 'BANK_TRANSFER'];

export function createCharityRouter(db: DatabaseSync): Router {
  const router = Router();

  router.get('/campaigns', requireAuth, (req: AuthenticatedRequest, res) => {
    const { category, status } = req.query;
    const conditions: string[] = [];
    const params: string[] = [];

    if (category && VALID_CATEGORIES.includes(category as CharityCategory)) {
      conditions.push('cc.category = ?');
      params.push(String(category));
    }
    if (status === 'ACTIVE' || status === 'COMPLETED') {
      conditions.push('cc.status = ?');
      params.push(status);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const campaigns = db
      .prepare(
        `SELECT cc.id, cc.parish_id AS parishId, p.name AS parishName,
                cc.diocese_id AS dioceseId, d.name AS dioceseName,
                cc.title, cc.title_am AS titleAm, cc.description, cc.description_am AS descriptionAm,
                cc.category, cc.target_amount_etb AS targetAmountEtb,
                cc.raised_amount_etb AS raisedAmountEtb, cc.disbursed_amount_etb AS disbursedAmountEtb,
                cc.beneficiary_count AS beneficiaryCount, cc.status, cc.verified_by AS verifiedBy,
                cc.created_at AS createdAt
         FROM charity_campaigns cc
         LEFT JOIN parishes p ON p.id = cc.parish_id
         LEFT JOIN dioceses d ON d.id = cc.diocese_id
         ${whereClause}
         ORDER BY cc.created_at DESC`,
      )
      .all(...params);

    const isStaff =
      req.user &&
      ['NATIONAL_ADMIN', 'DIOCESE_ADMIN', 'PARISH_ADMIN', 'TEACHER'].includes(req.user.role);

    const disbursements = isStaff
      ? db
          .prepare(
            `SELECT cd.id, cd.campaign_id AS campaignId, cc.title AS campaignTitle,
                    cd.amount_etb AS amountEtb, cd.recipient_group AS recipientGroup,
                    cd.purpose, cd.approved_by AS approvedBy, cd.reference_doc AS referenceDoc,
                    cd.ethiopian_date AS ethiopianDate, cd.created_at AS createdAt
             FROM charity_disbursements cd
             JOIN charity_campaigns cc ON cc.id = cd.campaign_id
             ORDER BY cd.created_at DESC
             LIMIT 25`,
          )
          .all()
      : [];

    res.json({ campaigns, disbursements });
  });

  router.get('/campaigns/:id', requireAuth, (req, res) => {
    const campaignId = String(req.params.id);
    const campaign = db
      .prepare(
        `SELECT cc.id, cc.parish_id AS parishId, p.name AS parishName,
                cc.diocese_id AS dioceseId, d.name AS dioceseName,
                cc.title, cc.title_am AS titleAm, cc.description, cc.description_am AS descriptionAm,
                cc.category, cc.target_amount_etb AS targetAmountEtb,
                cc.raised_amount_etb AS raisedAmountEtb, cc.disbursed_amount_etb AS disbursedAmountEtb,
                cc.beneficiary_count AS beneficiaryCount, cc.status, cc.verified_by AS verifiedBy,
                cc.created_at AS createdAt
         FROM charity_campaigns cc
         LEFT JOIN parishes p ON p.id = cc.parish_id
         LEFT JOIN dioceses d ON d.id = cc.diocese_id
         WHERE cc.id = ?`,
      )
      .get(campaignId);

    if (!campaign) {
      res.status(404).json({ error: 'Charity campaign not found.' });
      return;
    }

    const donations = db
      .prepare(
        `SELECT id, campaign_id AS campaignId, donor_name AS donorName,
                amount_etb AS amountEtb, payment_method AS paymentMethod,
                receipt_code AS receiptCode, ethiopian_date AS ethiopianDate,
                message, created_at AS createdAt
         FROM charity_donations
         WHERE campaign_id = ?
         ORDER BY created_at DESC
         LIMIT 20`,
      )
      .all(campaignId);

    const disbursements = db
      .prepare(
        `SELECT id, campaign_id AS campaignId, amount_etb AS amountEtb,
                recipient_group AS recipientGroup, purpose, approved_by AS approvedBy,
                reference_doc AS referenceDoc, ethiopian_date AS ethiopianDate,
                created_at AS createdAt
         FROM charity_disbursements
         WHERE campaign_id = ?
         ORDER BY created_at DESC`,
      )
      .all(campaignId);

    res.json({ campaign, donations, disbursements });
  });

  router.post(
    '/campaigns',
    requireAuth,
    requireRole('NATIONAL_ADMIN', 'DIOCESE_ADMIN', 'PARISH_ADMIN'),
    (req: AuthenticatedRequest, res) => {
      const {
        parishId,
        dioceseId,
        title,
        titleAm,
        description,
        descriptionAm,
        category,
        targetAmountEtb,
        beneficiaryCount = 50,
        verifiedBy,
      } = req.body ?? {};

      if (
        !title ||
        !titleAm ||
        !description ||
        !descriptionAm ||
        !VALID_CATEGORIES.includes(category) ||
        Number(targetAmountEtb) <= 0
      ) {
        res.status(400).json({ error: 'Valid bilingual campaign details, category, and target amount are required.' });
        return;
      }

      const id = `cam-${crypto.randomUUID().slice(0, 8)}`;
      const now = new Date().toISOString();

      db.prepare(
        `INSERT INTO charity_campaigns (id, parish_id, diocese_id, title, title_am, description, description_am, category, target_amount_etb, raised_amount_etb, disbursed_amount_etb, beneficiary_count, status, verified_by, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, ?, 'ACTIVE', ?, ?)`,
      ).run(
        id,
        parishId || req.user!.parishId || null,
        dioceseId || req.user!.dioceseId || null,
        String(title),
        String(titleAm),
        String(description),
        String(descriptionAm),
        category,
        Number(targetAmountEtb),
        Number(beneficiaryCount) || 50,
        verifiedBy ? String(verifiedBy) : 'Parish Charity Audit Committee',
        now,
      );

      const created = db
        .prepare(
          `SELECT id, parish_id AS parishId, diocese_id AS dioceseId, title, title_am AS titleAm,
                  description, description_am AS descriptionAm, category,
                  target_amount_etb AS targetAmountEtb, raised_amount_etb AS raisedAmountEtb,
                  disbursed_amount_etb AS disbursedAmountEtb, beneficiary_count AS beneficiaryCount,
                  status, verified_by AS verifiedBy, created_at AS createdAt
           FROM charity_campaigns WHERE id = ?`,
        )
        .get(id);
      res.status(201).json({ campaign: created });
    },
  );

  router.post('/campaigns/:id/donate', requireAuth, (req: AuthenticatedRequest, res) => {
    const campaignId = String(req.params.id);
    const { amountEtb, paymentMethod, donorName, message, proofFileName, proofDataUrl } =
      req.body ?? {};
    const campaign = db
      .prepare('SELECT id, title, target_amount_etb, raised_amount_etb FROM charity_campaigns WHERE id = ?')
      .get(campaignId) as
      | { id: string; title: string; target_amount_etb: number; raised_amount_etb: number }
      | undefined;

    if (!campaign) {
      res.status(404).json({ error: 'Charity campaign not found.' });
      return;
    }
    if (!VALID_METHODS.includes(paymentMethod)) {
      res.status(400).json({ error: 'Valid payment method is required.' });
      return;
    }

    const numericAmount = Number(amountEtb);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      res.status(400).json({ error: 'Donation amount must be greater than 0 ETB.' });
      return;
    }

    let resolvedDonor = donorName ? String(donorName).trim() : 'Anonymous Faithful';
    if (req.user) {
      const userRow = db
        .prepare('SELECT full_name FROM users WHERE id = ?')
        .get(req.user.sub) as { full_name: string } | undefined;
      if (userRow && !donorName) resolvedDonor = userRow.full_name;
    }

    const nowDate = new Date();
    const et = toEthiopianDate(nowDate);
    const ethiopianDate = formatEthiopianDate(nowDate, 'am');
    const receiptCode = `EOTC-CHR-${et.year}-${crypto.randomInt(1000, 9999)}`;
    const id = `don-${crypto.randomUUID().slice(0, 8)}`;
    const createdAt = nowDate.toISOString();

    db.prepare(
      `INSERT INTO charity_donations (id, campaign_id, user_id, donor_name, amount_etb, payment_method, receipt_code, ethiopian_date, message, proof_file_name, proof_data_url, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      id,
      campaign.id,
      req.user?.sub ?? null,
      resolvedDonor,
      numericAmount,
      paymentMethod,
      receiptCode,
      ethiopianDate,
      message ? String(message).trim() : null,
      proofFileName ? String(proofFileName).slice(0, 200) : null,
      proofDataUrl ? String(proofDataUrl) : null,
      createdAt,
    );

    const newRaised = campaign.raised_amount_etb + numericAmount;
    const nextStatus = newRaised >= campaign.target_amount_etb ? 'COMPLETED' : 'ACTIVE';
    db.prepare(
      'UPDATE charity_campaigns SET raised_amount_etb = ?, status = ? WHERE id = ?',
    ).run(newRaised, nextStatus, campaign.id);

    const donation = db
      .prepare(
        `SELECT id, campaign_id AS campaignId, donor_name AS donorName, amount_etb AS amountEtb,
                payment_method AS paymentMethod, receipt_code AS receiptCode,
                ethiopian_date AS ethiopianDate, message, proof_file_name AS proofFileName,
                proof_data_url AS proofDataUrl, created_at AS createdAt
         FROM charity_donations WHERE id = ?`,
      )
      .get(id);

    res.status(201).json({
      donation,
      campaignTitle: campaign.title,
      raisedAmountEtb: newRaised,
    });
  });

  router.post(
    '/campaigns/:id/disburse',
    requireAuth,
    requireRole('NATIONAL_ADMIN', 'DIOCESE_ADMIN', 'PARISH_ADMIN'),
    (req: AuthenticatedRequest, res) => {
      const campaignId = String(req.params.id);
      const { amountEtb, recipientGroup, purpose, referenceDoc } = req.body ?? {};
      const campaign = db
        .prepare('SELECT id, raised_amount_etb, disbursed_amount_etb FROM charity_campaigns WHERE id = ?')
        .get(campaignId) as
        | { id: string; raised_amount_etb: number; disbursed_amount_etb: number }
        | undefined;

      if (!campaign) {
        res.status(404).json({ error: 'Campaign not found.' });
        return;
      }

      const numericAmount = Number(amountEtb);
      if (!Number.isFinite(numericAmount) || numericAmount <= 0 || !recipientGroup || !purpose) {
        res.status(400).json({ error: 'Valid amount, recipient group, and purpose are required.' });
        return;
      }

      if (campaign.disbursed_amount_etb + numericAmount > campaign.raised_amount_etb) {
        res.status(400).json({ error: 'Disbursement exceeds available raised funds for this campaign.' });
        return;
      }

      const approver = db
        .prepare('SELECT full_name FROM users WHERE id = ?')
        .get(req.user!.sub) as { full_name: string } | undefined;

      const nowDate = new Date();
      const ethiopianDate = formatEthiopianDate(nowDate, 'am');
      const id = `dis-${crypto.randomUUID().slice(0, 8)}`;
      const ref = referenceDoc ? String(referenceDoc).trim() : `AUD-${Date.now().toString().slice(-6)}`;

      db.prepare(
        `INSERT INTO charity_disbursements (id, campaign_id, amount_etb, recipient_group, purpose, approved_by, reference_doc, ethiopian_date, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        id,
        campaign.id,
        numericAmount,
        String(recipientGroup).trim(),
        String(purpose).trim(),
        approver?.full_name ?? 'Parish Administrator',
        ref,
        ethiopianDate,
        nowDate.toISOString(),
      );

      db.prepare('UPDATE charity_campaigns SET disbursed_amount_etb = ? WHERE id = ?').run(
        campaign.disbursed_amount_etb + numericAmount,
        campaign.id,
      );

      const created = db
        .prepare(
          `SELECT id, campaign_id AS campaignId, amount_etb AS amountEtb,
                  recipient_group AS recipientGroup, purpose, approved_by AS approvedBy,
                  reference_doc AS referenceDoc, ethiopian_date AS ethiopianDate, created_at AS createdAt
           FROM charity_disbursements WHERE id = ?`,
        )
        .get(id);

      res.status(201).json({ disbursement: created });
    },
  );

  return router;
}
