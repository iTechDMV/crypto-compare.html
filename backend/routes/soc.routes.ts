import { Router } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import * as socController from '../controllers/soc.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

/**
 * @swagger
 * /api/soc/incidents/{tenantId}:
 *   get:
 *     summary: List incidents for tenant
 *     tags: [SOC]
 */
router.get(
  '/incidents/:tenantId',
  authenticate,
  asyncHandler(socController.getIncidents)
);

/**
 * @swagger
 * /api/soc/incidents/{id}/escalate:
 *   post:
 *     summary: Escalate incident to SOC
 *     tags: [SOC]
 */
router.post(
  '/incidents/:id/escalate',
  authenticate,
  asyncHandler(socController.escalateIncident)
);

/**
 * @swagger
 * /api/soc/on-call/status:
 *   get:
 *     summary: Get on-call status
 *     tags: [SOC]
 */
router.get(
  '/on-call/status',
  authenticate,
  asyncHandler(socController.getOnCallStatus)
);

/**
 * @swagger
 * /api/soc/bridge/create:
 *   post:
 *     summary: Create incident bridge
 *     tags: [SOC]
 */
router.post(
  '/bridge/create',
  authenticate,
  asyncHandler(socController.createIncidentBridge)
);

export default router;
