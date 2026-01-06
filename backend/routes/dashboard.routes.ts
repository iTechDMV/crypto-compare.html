import { Router } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import * as dashboardController from '../controllers/dashboard.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

/**
 * @swagger
 * /api/dashboards/{tenantId}:
 *   get:
 *     summary: Get dashboard data for tenant
 *     tags: [Dashboard]
 */
router.get(
  '/:tenantId',
  authenticate,
  asyncHandler(dashboardController.getDashboard)
);

/**
 * @swagger
 * /api/dashboards/{tenantId}/widgets:
 *   get:
 *     summary: Get dashboard widgets
 *     tags: [Dashboard]
 */
router.get(
  '/:tenantId/widgets',
  authenticate,
  asyncHandler(dashboardController.getWidgets)
);

/**
 * @swagger
 * /api/dashboards/{tenantId}/alerts:
 *   get:
 *     summary: Get recent alerts
 *     tags: [Dashboard]
 */
router.get(
  '/:tenantId/alerts',
  authenticate,
  asyncHandler(dashboardController.getAlerts)
);

export default router;
