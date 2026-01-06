import { Router } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import * as reportController from '../controllers/report.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

/**
 * @swagger
 * /api/reports/executive-summary:
 *   post:
 *     summary: Generate executive summary report
 *     tags: [Reports]
 */
router.post(
  '/executive-summary',
  authenticate,
  asyncHandler(reportController.generateExecutiveSummary)
);

/**
 * @swagger
 * /api/reports/qbr:
 *   post:
 *     summary: Generate QBR report
 *     tags: [Reports]
 */
router.post(
  '/qbr',
  authenticate,
  asyncHandler(reportController.generateQBR)
);

/**
 * @swagger
 * /api/reports/{tenantId}/list:
 *   get:
 *     summary: List reports for tenant
 *     tags: [Reports]
 */
router.get(
  '/:tenantId/list',
  authenticate,
  asyncHandler(reportController.listReports)
);

/**
 * @swagger
 * /api/reports/{reportId}/download:
 *   get:
 *     summary: Download report
 *     tags: [Reports]
 */
router.get(
  '/:reportId/download',
  authenticate,
  asyncHandler(reportController.downloadReport)
);

export default router;
