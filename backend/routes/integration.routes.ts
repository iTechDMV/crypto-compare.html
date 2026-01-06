import { Router } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import * as integrationController from '../controllers/integration.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

/**
 * @swagger
 * /api/integrations/psa/connect:
 *   post:
 *     summary: Connect to PSA (ConnectWise/Autotask/Datto)
 *     tags: [Integrations]
 */
router.post(
  '/psa/connect',
  authenticate,
  authorize(['msp-admin', 'client-admin']),
  asyncHandler(integrationController.connectPSA)
);

/**
 * @swagger
 * /api/integrations/cloud/oauth:
 *   post:
 *     summary: OAuth for cloud providers (AWS/Azure/GCP)
 *     tags: [Integrations]
 */
router.post(
  '/cloud/oauth',
  authenticate,
  asyncHandler(integrationController.cloudOAuth)
);

/**
 * @swagger
 * /api/integrations/saas/connect:
 *   post:
 *     summary: Connect SaaS providers (O365/Google Workspace)
 *     tags: [Integrations]
 */
router.post(
  '/saas/connect',
  authenticate,
  asyncHandler(integrationController.connectSaaS)
);

/**
 * @swagger
 * /api/integrations/{tenantId}/list:
 *   get:
 *     summary: List all integrations for tenant
 *     tags: [Integrations]
 */
router.get(
  '/:tenantId/list',
  authenticate,
  asyncHandler(integrationController.listIntegrations)
);

/**
 * @swagger
 * /api/integrations/slack/webhook:
 *   post:
 *     summary: Configure Slack webhook
 *     tags: [Integrations]
 */
router.post(
  '/slack/webhook',
  authenticate,
  asyncHandler(integrationController.configureSlack)
);

/**
 * @swagger
 * /api/integrations/teams/webhook:
 *   post:
 *     summary: Configure Teams webhook
 *     tags: [Integrations]
 */
router.post(
  '/teams/webhook',
  authenticate,
  asyncHandler(integrationController.configureTeams)
);

export default router;
