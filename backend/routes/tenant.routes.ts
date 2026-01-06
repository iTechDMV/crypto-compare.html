import { Router } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import * as tenantController from '../controllers/tenant.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

/**
 * @swagger
 * /api/tenants:
 *   get:
 *     summary: List all tenants
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of tenants
 */
router.get(
  '/',
  authenticate,
  authorize(['msp-admin', 'msp-tech']),
  asyncHandler(tenantController.listTenants)
);

/**
 * @swagger
 * /api/tenants:
 *   post:
 *     summary: Create a new tenant
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 */
router.post(
  '/',
  authenticate,
  authorize(['msp-admin']),
  asyncHandler(tenantController.createTenant)
);

/**
 * @swagger
 * /api/tenants/{id}:
 *   get:
 *     summary: Get tenant by ID
 *     tags: [Tenants]
 */
router.get(
  '/:id',
  authenticate,
  asyncHandler(tenantController.getTenant)
);

/**
 * @swagger
 * /api/tenants/{id}:
 *   put:
 *     summary: Update tenant
 *     tags: [Tenants]
 */
router.put(
  '/:id',
  authenticate,
  authorize(['msp-admin', 'client-admin']),
  asyncHandler(tenantController.updateTenant)
);

/**
 * @swagger
 * /api/tenants/{id}/white-label:
 *   put:
 *     summary: Update tenant white-label settings
 *     tags: [Tenants]
 */
router.put(
  '/:id/white-label',
  authenticate,
  authorize(['msp-admin']),
  asyncHandler(tenantController.updateWhiteLabel)
);

/**
 * @swagger
 * /api/tenants/{id}/usage:
 *   get:
 *     summary: Get tenant usage metrics
 *     tags: [Tenants]
 */
router.get(
  '/:id/usage',
  authenticate,
  asyncHandler(tenantController.getUsageMetrics)
);

export default router;
