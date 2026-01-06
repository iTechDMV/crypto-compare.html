import { Router } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import * as playbookController from '../controllers/playbook.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

/**
 * @swagger
 * /api/playbooks:
 *   get:
 *     summary: List available playbooks
 *     tags: [Playbooks]
 */
router.get(
  '/',
  authenticate,
  asyncHandler(playbookController.listPlaybooks)
);

/**
 * @swagger
 * /api/playbooks/{id}:
 *   get:
 *     summary: Get playbook details
 *     tags: [Playbooks]
 */
router.get(
  '/:id',
  authenticate,
  asyncHandler(playbookController.getPlaybook)
);

/**
 * @swagger
 * /api/playbooks:
 *   post:
 *     summary: Create custom playbook
 *     tags: [Playbooks]
 */
router.post(
  '/',
  authenticate,
  authorize(['msp-admin', 'client-admin']),
  asyncHandler(playbookController.createPlaybook)
);

/**
 * @swagger
 * /api/playbooks/{id}/execute:
 *   post:
 *     summary: Execute playbook
 *     tags: [Playbooks]
 */
router.post(
  '/:id/execute',
  authenticate,
  asyncHandler(playbookController.executePlaybook)
);

/**
 * @swagger
 * /api/playbooks/marketplace:
 *   get:
 *     summary: Browse playbook marketplace
 *     tags: [Playbooks]
 */
router.get(
  '/marketplace/browse',
  authenticate,
  asyncHandler(playbookController.browseMarketplace)
);

/**
 * @swagger
 * /api/playbooks/marketplace/purchase:
 *   post:
 *     summary: Purchase premium playbook
 *     tags: [Playbooks]
 */
router.post(
  '/marketplace/purchase',
  authenticate,
  authorize(['msp-admin', 'client-admin']),
  asyncHandler(playbookController.purchasePlaybook)
);

export default router;
