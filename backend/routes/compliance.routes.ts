import { Router } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import * as complianceController from '../controllers/compliance.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

/**
 * @swagger
 * /api/compliance/reports/{tenantId}:
 *   get:
 *     summary: Get compliance reports
 *     tags: [Compliance]
 */
router.get(
  '/reports/:tenantId',
  authenticate,
  asyncHandler(complianceController.getComplianceReports)
);

/**
 * @swagger
 * /api/compliance/generate:
 *   post:
 *     summary: Generate compliance report
 *     tags: [Compliance]
 */
router.post(
  '/generate',
  authenticate,
  asyncHandler(complianceController.generateReport)
);

/**
 * @swagger
 * /api/compliance/mitre-heatmap/{tenantId}:
 *   get:
 *     summary: Get MITRE ATT&CK heatmap
 *     tags: [Compliance]
 */
router.get(
  '/mitre-heatmap/:tenantId',
  authenticate,
  asyncHandler(complianceController.getMitreHeatmap)
);

/**
 * @swagger
 * /api/compliance/export:
 *   post:
 *     summary: Export compliance report (PDF, DOCX, PPT)
 *     tags: [Compliance]
 */
router.post(
  '/export',
  authenticate,
  asyncHandler(complianceController.exportReport)
);

export default router;
