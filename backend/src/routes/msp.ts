import express from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { AuthRequest, requireRole } from '../middleware/auth';
import { logger } from '../lib/logger';

const router = express.Router();

// Validation schemas
const createMSPSchema = z.object({
  name: z.string().min(1),
  domain: z.string().min(1).regex(/^[a-z0-9-]+$/),
  logoUrl: z.string().url().optional(),
  primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  secondaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  emailSender: z.string().email().optional(),
});

const updateMSPSchema = createMSPSchema.partial();

// GET /api/msp - Get all MSPs (Super Admin only)
router.get('/', requireRole('SUPER_ADMIN'), async (req: AuthRequest, res) => {
  try {
    const msps = await prisma.mSP.findMany({
      include: {
        _count: {
          select: { clients: true, users: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ msps });
  } catch (error) {
    logger.error('Error fetching MSPs', { error });
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/msp/:id - Get MSP by ID
router.get('/:id', async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    // Check permissions
    if (req.user?.role !== 'SUPER_ADMIN' && req.user?.mspId !== id) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    const msp = await prisma.mSP.findUnique({
      where: { id },
      include: {
        clients: {
          select: {
            id: true,
            name: true,
            domain: true,
            isActive: true,
            slaLevel: true,
          },
        },
        subscriptions: {
          where: { status: 'active' },
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
        _count: {
          select: { clients: true, users: true, playbooks: true },
        },
      },
    });

    if (!msp) {
      return res.status(404).json({ error: 'MSP not found' });
    }

    res.json({ msp });
  } catch (error) {
    logger.error('Error fetching MSP', { error });
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/msp - Create new MSP (Super Admin only)
router.post('/', requireRole('SUPER_ADMIN'), async (req: AuthRequest, res) => {
  try {
    const data = createMSPSchema.parse(req.body);

    // Check if domain is unique
    const existing = await prisma.mSP.findUnique({
      where: { domain: data.domain },
    });

    if (existing) {
      return res.status(409).json({ error: 'Domain already exists' });
    }

    const msp = await prisma.mSP.create({
      data,
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        userId: req.user?.id,
        action: 'create',
        resource: 'msp',
        resourceId: msp.id,
        details: { name: msp.name, domain: msp.domain },
      },
    });

    logger.info('MSP created', { mspId: msp.id, name: msp.name });

    res.status(201).json({ msp });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    logger.error('Error creating MSP', { error });
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PATCH /api/msp/:id - Update MSP
router.patch('/:id', requireRole('SUPER_ADMIN', 'MSP_ADMIN'), async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const data = updateMSPSchema.parse(req.body);

    // Check permissions
    if (req.user?.role !== 'SUPER_ADMIN' && req.user?.mspId !== id) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    const msp = await prisma.mSP.update({
      where: { id },
      data,
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        userId: req.user?.id,
        action: 'update',
        resource: 'msp',
        resourceId: msp.id,
        details: data,
      },
    });

    logger.info('MSP updated', { mspId: msp.id });

    res.json({ msp });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    logger.error('Error updating MSP', { error });
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/msp/:id - Delete MSP (Super Admin only)
router.delete('/:id', requireRole('SUPER_ADMIN'), async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    await prisma.mSP.delete({
      where: { id },
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        userId: req.user?.id,
        action: 'delete',
        resource: 'msp',
        resourceId: id,
      },
    });

    logger.info('MSP deleted', { mspId: id });

    res.json({ message: 'MSP deleted successfully' });
  } catch (error) {
    logger.error('Error deleting MSP', { error });
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/msp/:id/stats - Get MSP statistics
router.get('/:id/stats', async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    // Check permissions
    if (req.user?.role !== 'SUPER_ADMIN' && req.user?.mspId !== id) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    const [
      clientCount,
      activeAlerts,
      totalEndpoints,
      monthlyRevenue,
    ] = await Promise.all([
      prisma.client.count({ where: { mspId: id, isActive: true } }),
      prisma.alert.count({
        where: {
          client: { mspId: id },
          status: 'open',
        },
      }),
      prisma.endpoint.count({
        where: {
          client: { mspId: id },
          status: 'active',
        },
      }),
      prisma.billingRecord.aggregate({
        where: {
          mspId: id,
          billingMonth: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
          },
        },
        _sum: { totalCost: true },
      }),
    ]);

    res.json({
      stats: {
        clientCount,
        activeAlerts,
        totalEndpoints,
        monthlyRevenue: monthlyRevenue._sum.totalCost || 0,
      },
    });
  } catch (error) {
    logger.error('Error fetching MSP stats', { error });
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
