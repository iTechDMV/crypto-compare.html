import { Router } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import * as billingController from '../controllers/billing.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

/**
 * @swagger
 * /api/billing/usage/{tenantId}:
 *   get:
 *     summary: Get usage metrics for tenant
 *     tags: [Billing]
 */
router.get(
  '/usage/:tenantId',
  authenticate,
  asyncHandler(billingController.getUsageMetrics)
);

/**
 * @swagger
 * /api/billing/calculate/{tenantId}:
 *   post:
 *     summary: Calculate billing for tenant
 *     tags: [Billing]
 */
router.post(
  '/calculate/:tenantId',
  authenticate,
  authorize(['msp-admin']),
  asyncHandler(billingController.calculateBilling)
);

/**
 * @swagger
 * /api/billing/invoices/{tenantId}:
 *   get:
 *     summary: Get invoices for tenant
 *     tags: [Billing]
 */
router.get(
  '/invoices/:tenantId',
  authenticate,
  asyncHandler(billingController.getInvoices)
);

/**
 * @swagger
 * /api/billing/invoices/{invoiceId}:
 *   get:
 *     summary: Get invoice details
 *     tags: [Billing]
 */
router.get(
  '/invoice/:invoiceId',
  authenticate,
  asyncHandler(billingController.getInvoiceDetails)
);

/**
 * @swagger
 * /api/billing/sync-psa:
 *   post:
 *     summary: Sync billing data to PSA
 *     tags: [Billing]
 */
router.post(
  '/sync-psa',
  authenticate,
  authorize(['msp-admin']),
  asyncHandler(billingController.syncToPSA)
);

export default router;
