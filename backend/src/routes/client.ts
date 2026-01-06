import express from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { AuthRequest, requireMSPAccess } from '../middleware/auth';
import { logger } from '../lib/logger';

const router = express.Router();

const createClientSchema = z.object({
  mspId: z.string().uuid(),
  name: z.string().min(1),
  domain: z.string().min(1).regex(/^[a-z0-9-]+$/),
  contactEmail: z.string().email(),
  contactPhone: z.string().optional(),
  industry: z.string().optional(),
  slaLevel: z.enum(['standard', 'premium', 'enterprise']).default('standard'),
  responseTimeSLA: z.number().int().positive().default(60),
});

// GET /api/clients - List clients (MSP can see theirs, Super Admin sees all)
router.get('/', requireMSPAccess, async (req: AuthRequest, res) => {
  try {
    const where = req.user?.role === 'SUPER_ADMIN' 
      ? {} 
      : { mspId: req.user?.mspId };

    const clients = await prisma.client.findMany({
      where,
      include: {
        msp: {
          select: { id: true, name: true, domain: true },
        },
        _count: {
          select: { endpoints: true, alerts: true, users: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ clients });
  } catch (error) {
    logger.error('Error fetching clients', { error });
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/clients/:id - Get client by ID
router.get('/:id', async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const client = await prisma.client.findUnique({
      where: { id },
      include: {
        msp: true,
        users: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
            isActive: true,
          },
        },
        endpoints: {
          select: {
            id: true,
            hostname: true,
            ipAddress: true,
            osType: true,
            status: true,
            lastSeenAt: true,
          },
        },
        _count: {
          select: { alerts: true, incidents: true, policies: true },
        },
      },
    });

    if (!client) {
      return res.status(404).json({ error: 'Client not found' });
    }

    // Check permissions
    if (
      req.user?.role !== 'SUPER_ADMIN' &&
      req.user?.mspId !== client.mspId &&
      req.user?.clientId !== client.id
    ) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    res.json({ client });
  } catch (error) {
    logger.error('Error fetching client', { error });
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/clients - Create new client
router.post('/', requireMSPAccess, async (req: AuthRequest, res) => {
  try {
    const data = createClientSchema.parse(req.body);

    // Verify MSP access
    if (req.user?.role !== 'SUPER_ADMIN' && req.user?.mspId !== data.mspId) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    // Check domain uniqueness
    const existing = await prisma.client.findUnique({
      where: { domain: data.domain },
    });

    if (existing) {
      return res.status(409).json({ error: 'Domain already exists' });
    }

    const client = await prisma.client.create({
      data,
      include: { msp: true },
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        userId: req.user?.id,
        action: 'create',
        resource: 'client',
        resourceId: client.id,
        details: { name: client.name, domain: client.domain },
      },
    });

    logger.info('Client created', { clientId: client.id, name: client.name });

    res.status(201).json({ client });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    logger.error('Error creating client', { error });
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PATCH /api/clients/:id - Update client
router.patch('/:id', requireMSPAccess, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    
    const existingClient = await prisma.client.findUnique({
      where: { id },
    });

    if (!existingClient) {
      return res.status(404).json({ error: 'Client not found' });
    }

    // Check permissions
    if (
      req.user?.role !== 'SUPER_ADMIN' &&
      req.user?.mspId !== existingClient.mspId
    ) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    const data = createClientSchema.partial().parse(req.body);

    const client = await prisma.client.update({
      where: { id },
      data,
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        userId: req.user?.id,
        action: 'update',
        resource: 'client',
        resourceId: client.id,
        details: data,
      },
    });

    logger.info('Client updated', { clientId: client.id });

    res.json({ client });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    logger.error('Error updating client', { error });
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/clients/:id - Delete client
router.delete('/:id', requireMSPAccess, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const existingClient = await prisma.client.findUnique({
      where: { id },
    });

    if (!existingClient) {
      return res.status(404).json({ error: 'Client not found' });
    }

    // Check permissions
    if (
      req.user?.role !== 'SUPER_ADMIN' &&
      req.user?.mspId !== existingClient.mspId
    ) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    await prisma.client.delete({
      where: { id },
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        userId: req.user?.id,
        action: 'delete',
        resource: 'client',
        resourceId: id,
      },
    });

    logger.info('Client deleted', { clientId: id });

    res.json({ message: 'Client deleted successfully' });
  } catch (error) {
    logger.error('Error deleting client', { error });
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
