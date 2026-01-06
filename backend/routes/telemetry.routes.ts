import { Router } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import * as telemetryController from '../controllers/telemetry.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

/**
 * @swagger
 * /api/telemetry/ingest:
 *   post:
 *     summary: Ingest telemetry data
 *     tags: [Telemetry]
 */
router.post(
  '/ingest',
  authenticate,
  asyncHandler(telemetryController.ingestData)
);

/**
 * @swagger
 * /api/telemetry/logs/{tenantId}:
 *   get:
 *     summary: Query logs for tenant
 *     tags: [Telemetry]
 */
router.get(
  '/logs/:tenantId',
  authenticate,
  asyncHandler(telemetryController.queryLogs)
);

/**
 * @swagger
 * /api/telemetry/metrics/{tenantId}:
 *   get:
 *     summary: Get metrics for tenant
 *     tags: [Telemetry]
 */
router.get(
  '/metrics/:tenantId',
  authenticate,
  asyncHandler(telemetryController.getMetrics)
);

/**
 * @swagger
 * /api/telemetry/search:
 *   post:
 *     summary: Unified search across all data sources
 *     tags: [Telemetry]
 */
router.post(
  '/search',
  authenticate,
  asyncHandler(telemetryController.unifiedSearch)
);

export default router;
