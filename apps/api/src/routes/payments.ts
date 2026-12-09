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
import { requireAuth, type AuthenticatedRequest } from '../auth/crypto.js';

const VALID_TYPES: ContributionType[] = ['TITHE', 'OFFERING', 'VOW', 'BUILDING'];
const VALID_METHODS: PaymentMethod[] = ['TELEBIRR', 'CBE_BIRR', 'CHAPA', 'BANK_TRANSFER'];

function normalizeEthiopianPhone(raw: string): string | null {
  const digits = raw.replace(/[^\d+]/g, '');
  if (/^\+251[79]\d{8}$/.test(digits)) return `0${digits.slice(4)}`;
  if (/^251[79]\d{8}$/.test(digits)) return `0${digits.slice(3)}`;
  if (/^0[79]\d{8}$/.test(digits)) return digits;
  return null;
}

export function createPaymentsRouter(db: DatabaseSync): Router {
  const router = Router();

  router.get('/config', (_req, res) => {
    const chapaConfigured = Boolean(process.env.CHAPA_SECRET_KEY?.trim());
    res.json({
      chapaConfigured,
      mode: chapaConfigured ? 'LIVE_CHAPA' : 'SANDBOX',
    });
  });

  router.post('/chapa/initiate', requireAuth, async (req: AuthenticatedRequest, res) => {
    const {
      kind = 'CONTRIBUTION',
      parishId,
      campaignId,
      type = 'TITHE',
      amountEtb,
      paymentMethod = 'TELEBIRR',
      phone,
      vowPurpose,
      notes,
      proofFileName,
      proofDataUrl,
    } = req.body ?? {};

    const numericAmount = Number(amountEtb);
    if (!Number.isFinite(numericAmount) || numericAmount < 10) {
      res.status(400).json({ error: 'Amount must be at least 10 ETB.' });
      return;
    }

    if (!VALID_METHODS.includes(paymentMethod)) {
      res.status(400).json({ error: 'Invalid payment method.' });
      return;
    }

    const normalizedPhone = phone ? normalizeEthiopianPhone(String(phone)) : null;
    if ((paymentMethod === 'TELEBIRR' || paymentMethod === 'CBE_BIRR') && !normalizedPhone) {
      res.status(400).json({
        error: 'Enter a valid Ethiopian phone number (e.g. 0911223344 or +251911223344).',
      });
      return;
    }

    const user = db
      .prepare('SELECT id, full_name, email, phone FROM users WHERE id = ?')
      .get(req.user!.sub) as
      | { id: string; full_name: string; email: string; phone: string }
      | undefined;
    if (!user) {
      res.status(404).json({ error: 'User account not found.' });
      return;
    }

    const txRef = `ALEGNTA-${Date.now()}-${crypto.randomInt(1000, 9999)}`;
    const nowDate = new Date();
    const etDate = toEthiopianDate(nowDate);
    const ethiopianDate = formatEthiopianDate(nowDate, 'am');
    const ethiopianMonthKey = getEthiopianMonthKey(nowDate);
    const receiptCode =
      kind === 'CHARITY'
        ? `EOTC-CHR-${etDate.year}-${crypto.randomInt(1000, 9999)}`
        : `EOTC-${etDate.year}-${crypto.randomInt(1000, 9999)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

    if (kind === 'CHARITY') {
      const campaign = db
        .prepare('SELECT id, title FROM charity_campaigns WHERE id = ?')
        .get(String(campaignId || '')) as { id: string; title: string } | undefined;
      if (!campaign) {
        res.status(404).json({ error: 'Charity campaign not found.' });
        return;
      }

      const id = `don-${crypto.randomUUID().slice(0, 8)}`;
      db.prepare(
        `INSERT INTO charity_donations (id, campaign_id, user_id, donor_name, amount_etb, payment_method, receipt_code, ethiopian_date, message, proof_file_name, proof_data_url, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        id,
        campaign.id,
        user.id,
        user.full_name,
        numericAmount,
        paymentMethod,
        receiptCode,
        ethiopianDate,
        `tx_ref:${txRef}${notes ? ` · ${notes}` : ''}`,
        proofFileName ? String(proofFileName).slice(0, 200) : null,
        proofDataUrl ? String(proofDataUrl) : null,
        nowDate.toISOString(),
      );
    } else {
      const resolvedType = VALID_TYPES.includes(type) ? type : 'TITHE';
      const parish = db
        .prepare('SELECT id FROM parishes WHERE id = ?')
        .get(String(parishId || '')) as { id: string } | undefined;
      if (!parish) {
        res.status(404).json({ error: 'Selected parish was not found.' });
        return;
      }

      const id = `con-${crypto.randomUUID().slice(0, 8)}`;
      db.prepare(
        `INSERT INTO contributions (id, user_id, donor_name, parish_id, type, amount_etb, payment_method, payment_reference, receipt_code, ethiopian_date, ethiopian_month_key, vow_purpose, notes, proof_file_name, proof_data_url, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', ?)`,
      ).run(
        id,
        user.id,
        user.full_name,
        parish.id,
        resolvedType,
        numericAmount,
        paymentMethod,
        txRef,
        receiptCode,
        ethiopianDate,
        ethiopianMonthKey,
        vowPurpose ? String(vowPurpose).trim() : null,
        notes ? String(notes).trim() : `Phone: ${normalizedPhone || user.phone}`,
        proofFileName ? String(proofFileName).slice(0, 200) : null,
        proofDataUrl ? String(proofDataUrl) : null,
        nowDate.toISOString(),
      );
    }

    const chapaSecret = process.env.CHAPA_SECRET_KEY?.trim();
    if (!chapaSecret) {
      res.status(201).json({
        mode: 'SANDBOX',
        txRef,
        receiptCode,
        phone: normalizedPhone,
        checkoutUrl: null,
        message:
          'Sandbox mode: payment request created locally. Add CHAPA_SECRET_KEY in apps/api/.env to push real Telebirr/Chapa prompts to your phone.',
      });
      return;
    }

    try {
      const [firstName, ...rest] = user.full_name.split(' ');
      const lastName = rest.join(' ') || 'Member';
      const publicWeb = process.env.PUBLIC_WEB_URL || 'http://localhost:5173';
      const publicApi = process.env.PUBLIC_API_URL || 'http://localhost:4000';

      // Chapa Direct Charge for Telebirr / CBE Birr phone push when mobile wallet selected
      if ((paymentMethod === 'TELEBIRR' || paymentMethod === 'CBE_BIRR') && normalizedPhone) {
        const channelType = paymentMethod === 'TELEBIRR' ? 'telebirr' : 'cbebirr';
        const chargeRes = await fetch(
          `https://api.chapa.co/v1/charges?type=${channelType}`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${chapaSecret}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              amount: String(numericAmount),
              currency: 'ETB',
              mobile: normalizedPhone,
              tx_ref: txRef,
              email: user.email,
              first_name: firstName,
              last_name: lastName,
              callback_url: `${publicApi}/api/payments/chapa/webhook`,
            }),
          },
        );
        const chargeJson = (await chargeRes.json()) as {
          status?: string;
          message?: string;
          data?: { checkout_url?: string };
        };
        if (chargeRes.ok && chargeJson.status === 'success') {
          res.status(201).json({
            mode: 'LIVE_CHAPA',
            txRef,
            receiptCode,
            phone: normalizedPhone,
            checkoutUrl: chargeJson.data?.checkout_url ?? null,
            message: `Payment prompt sent to ${normalizedPhone}. Enter your ${paymentMethod} PIN on your phone to confirm.`,
          });
          return;
        }
      }

      // Standard Chapa Hosted Checkout (supports Telebirr, CBE Birr, Amole, Cards)
      const initRes = await fetch('https://api.chapa.co/v1/transaction/initialize', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${chapaSecret}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: String(numericAmount),
          currency: 'ETB',
          email: user.email,
          first_name: firstName,
          last_name: lastName,
          phone_number: normalizedPhone || user.phone,
          tx_ref: txRef,
          callback_url: `${publicApi}/api/payments/chapa/webhook`,
          return_url: `${publicWeb}/?verify=${encodeURIComponent(receiptCode)}`,
          customization: {
            title: 'Alegnta EOTC',
            description: kind === 'CHARITY' ? 'Church Charity Support' : 'Tithe & Offering',
          },
        }),
      });

      const initJson = (await initRes.json()) as {
        status?: string;
        message?: string;
        data?: { checkout_url?: string };
      };

      if (!initRes.ok || initJson.status !== 'success') {
        res.status(502).json({
          error: initJson.message || 'Chapa gateway rejected the payment initialization.',
        });
        return;
      }

      res.status(201).json({
        mode: 'LIVE_CHAPA',
        txRef,
        receiptCode,
        phone: normalizedPhone,
        checkoutUrl: initJson.data?.checkout_url ?? null,
        message: 'Chapa checkout initialized. Complete payment and verify.',
      });
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Unable to reach Chapa payment gateway.',
      });
    }
  });

  router.post('/chapa/verify/:txRef', requireAuth, async (req: AuthenticatedRequest, res) => {
    const txRef = String(req.params.txRef);
    const chapaSecret = process.env.CHAPA_SECRET_KEY?.trim();

    if (chapaSecret) {
      try {
        const verifyRes = await fetch(
          `https://api.chapa.co/v1/transaction/verify/${encodeURIComponent(txRef)}`,
          {
            headers: { Authorization: `Bearer ${chapaSecret}` },
          },
        );
        const verifyJson = (await verifyRes.json()) as {
          status?: string;
          data?: { status?: string };
          message?: string;
        };
        if (!verifyRes.ok || verifyJson.status !== 'success' || verifyJson.data?.status !== 'success') {
          res.status(402).json({
            verified: false,
            error: verifyJson.message || 'Payment has not been completed on your phone yet.',
          });
          return;
        }
      } catch (err) {
        res.status(502).json({
          error: err instanceof Error ? err.message : 'Failed to verify with Chapa.',
        });
        return;
      }
    }

    const contrib = db
      .prepare('SELECT id, receipt_code AS receiptCode FROM contributions WHERE payment_reference = ?')
      .get(txRef) as { id: string; receiptCode: string } | undefined;

    if (contrib) {
      db.prepare("UPDATE contributions SET status = 'COMPLETED' WHERE id = ?").run(contrib.id);
      const record = db
        .prepare(
          `SELECT c.id, c.user_id AS userId, c.donor_name AS donorName, c.parish_id AS parishId,
                  p.name AS parishName, p.name_am AS parishNameAm,
                  c.type, c.amount_etb AS amountEtb, c.payment_method AS paymentMethod,
                  c.payment_reference AS paymentReference, c.receipt_code AS receiptCode,
                  c.ethiopian_date AS ethiopianDate, c.notes, c.proof_file_name AS proofFileName,
                  c.proof_data_url AS proofDataUrl, c.status, c.created_at AS createdAt
           FROM contributions c
           JOIN parishes p ON p.id = c.parish_id
           WHERE c.id = ?`,
        )
        .get(contrib.id);
      res.json({ verified: true, kind: 'CONTRIBUTION', record });
      return;
    }

    const donation = db
      .prepare(
        `SELECT cd.id, cd.campaign_id AS campaignId, cd.donor_name AS donorName, cd.amount_etb AS amountEtb,
                cd.payment_method AS paymentMethod, cd.receipt_code AS receiptCode,
                cd.ethiopian_date AS ethiopianDate, cd.message, cd.proof_file_name AS proofFileName,
                cd.proof_data_url AS proofDataUrl, cc.title AS campaignTitle,
                cc.raised_amount_etb AS raisedAmountEtb, cc.target_amount_etb AS targetAmountEtb
         FROM charity_donations cd
         JOIN charity_campaigns cc ON cc.id = cd.campaign_id
         WHERE cd.message LIKE ?`,
      )
      .get(`tx_ref:${txRef}%`) as Record<string, unknown> | undefined;

    if (donation) {
      const newRaised = Number(donation.raisedAmountEtb) + Number(donation.amountEtb);
      const nextStatus = newRaised >= Number(donation.targetAmountEtb) ? 'COMPLETED' : 'ACTIVE';
      db.prepare('UPDATE charity_campaigns SET raised_amount_etb = ?, status = ? WHERE id = ?').run(
        newRaised,
        nextStatus,
        String(donation.campaignId),
      );
      res.json({ verified: true, kind: 'CHARITY_DONATION', record: donation });
      return;
    }

    res.status(404).json({ verified: false, error: 'Transaction reference not found.' });
  });

  router.post('/chapa/webhook', (req, res) => {
    const webhookSecret = process.env.CHAPA_WEBHOOK_SECRET?.trim();
    if (webhookSecret) {
      const signature = req.headers['x-chapa-signature'];
      const hash = crypto
        .createHmac('sha256', webhookSecret)
        .update(JSON.stringify(req.body ?? {}))
        .digest('hex');
      if (signature !== hash) {
        res.status(401).json({ error: 'Invalid webhook signature' });
        return;
      }
    }

    const txRef = String(req.body?.tx_ref || '');
    if (txRef) {
      db.prepare("UPDATE contributions SET status = 'COMPLETED' WHERE payment_reference = ?").run(
        txRef,
      );
    }
    res.json({ received: true });
  });

  return router;
}
