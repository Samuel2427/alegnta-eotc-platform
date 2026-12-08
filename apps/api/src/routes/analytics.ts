import type { DatabaseSync } from 'node:sqlite';
import { Router } from 'express';
import { requireAuth, requireRole } from '../auth/crypto.js';

export function createAnalyticsRouter(db: DatabaseSync): Router {
  const router = Router();

  router.get(
    '/overview',
    requireAuth,
    requireRole('NATIONAL_ADMIN', 'DIOCESE_ADMIN', 'PARISH_ADMIN', 'TEACHER'),
    (_req, res) => {
    const titheRow = db
      .prepare("SELECT COALESCE(SUM(amount_etb), 0) AS total FROM contributions WHERE type = 'TITHE'")
      .get() as { total: number };
    const offeringRow = db
      .prepare("SELECT COALESCE(SUM(amount_etb), 0) AS total FROM contributions WHERE type != 'TITHE'")
      .get() as { total: number };
    const charityRow = db
      .prepare(
        `SELECT COALESCE(SUM(raised_amount_etb), 0) AS raised,
                COALESCE(SUM(disbursed_amount_etb), 0) AS disbursed,
                COUNT(CASE WHEN status = 'ACTIVE' THEN 1 END) AS activeCount
         FROM charity_campaigns`,
      )
      .get() as { raised: number; disbursed: number; activeCount: number };
    const parishCount = db.prepare('SELECT COUNT(*) AS count FROM parishes').get() as { count: number };
    const dioceseCount = db.prepare('SELECT COUNT(*) AS count FROM dioceses').get() as { count: number };
    const enrollStats = db
      .prepare(
        `SELECT COUNT(*) AS students,
                COUNT(CASE WHEN certificate_code IS NOT NULL THEN 1 END) AS certs
         FROM enrollments`,
      )
      .get() as { students: number; certs: number };

    const byContributionType = db
      .prepare(
        `SELECT type, COALESCE(SUM(amount_etb), 0) AS totalEtb, COUNT(*) AS count
         FROM contributions
         GROUP BY type
         ORDER BY totalEtb DESC`,
      )
      .all();

    const byPaymentMethod = db
      .prepare(
        `SELECT payment_method AS method, COALESCE(SUM(amount_etb), 0) AS totalEtb, COUNT(*) AS count
         FROM contributions
         GROUP BY payment_method
         ORDER BY totalEtb DESC`,
      )
      .all();

    const monthlyTrends = db
      .prepare(
        `SELECT ethiopian_month_key AS monthKey,
                COALESCE(SUM(CASE WHEN type = 'TITHE' THEN amount_etb ELSE 0 END), 0) AS titheEtb,
                COALESCE(SUM(CASE WHEN type != 'TITHE' THEN amount_etb ELSE 0 END), 0) AS offeringEtb
         FROM contributions
         GROUP BY ethiopian_month_key
         ORDER BY ethiopian_month_key ASC`,
      )
      .all() as Array<{ monthKey: string; titheEtb: number; offeringEtb: number }>;

    const topParishes = db
      .prepare(
        `SELECT p.id AS parishId, p.name AS parishName,
                COALESCE(SUM(c.amount_etb), 0) AS totalEtb,
                COUNT(c.id) AS contributionCount
         FROM parishes p
         LEFT JOIN contributions c ON c.parish_id = p.id
         GROUP BY p.id
         ORDER BY totalEtb DESC
         LIMIT 6`,
      )
      .all();

    res.json({
      totals: {
        totalTitheEtb: titheRow.total,
        totalOfferingEtb: offeringRow.total,
        totalCharityRaisedEtb: charityRow.raised,
        totalCharityDisbursedEtb: charityRow.disbursed,
        activeCampaigns: charityRow.activeCount,
        totalParishes: parishCount.count,
        totalDioceses: dioceseCount.count,
        totalStudentsEnrolled: enrollStats.students,
        certificatesIssued: enrollStats.certs,
      },
      byContributionType,
      byPaymentMethod,
      monthlyTrends: monthlyTrends.map((m) => ({ ...m, charityEtb: 0 })),
      topParishes,
    });
    },
  );

  return router;
}
