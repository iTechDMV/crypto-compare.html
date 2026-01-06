import express from 'express';
import { AuthRequest } from '../middleware/auth';

const router = express.Router();

// Billing & usage metering, ConnectWise/Autotask integration
router.get('/', async (req: AuthRequest, res) => {
  res.json({ billingRecords: [], message: 'Billing records - to be implemented' });
});

router.get('/usage', async (req: AuthRequest, res) => {
  res.json({ usage: {}, message: 'Usage metering (endpoints, GB, playbooks) - to be implemented' });
});

router.post('/sync-psa', async (req: AuthRequest, res) => {
  res.json({ message: 'ConnectWise/Autotask sync - to be implemented' });
});

router.post('/generate-executive-summary', async (req: AuthRequest, res) => {
  res.json({ message: 'Executive summary PDF for QBR - to be implemented' });
});

export default router;
