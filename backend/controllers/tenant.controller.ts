import { Request, Response } from 'express';
import Tenant from '../models/tenant.model';
import { AppError } from '../middleware/error.middleware';

export async function listTenants(req: Request, res: Response): Promise<void> {
  const { mspId, status, page = 1, limit = 20 } = req.query;
  
  const query: any = {};
  if (mspId) query.mspId = mspId;
  if (status) query['subscription.status'] = status;
  
  const tenants = await Tenant.find(query)
    .limit(Number(limit))
    .skip((Number(page) - 1) * Number(limit))
    .sort({ createdAt: -1 });
  
  const total = await Tenant.countDocuments(query);
  
  res.json({
    status: 'success',
    data: {
      tenants,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    },
  });
}

export async function createTenant(req: Request, res: Response): Promise<void> {
  const tenantData = req.body;
  
  // Generate unique subdomain
  const subdomain = tenantData.name
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '-')
    .substring(0, 50);
  
  const tenant = await Tenant.create({
    ...tenantData,
    subdomain,
    subscription: {
      ...tenantData.subscription,
      status: 'active',
      startDate: new Date(),
      renewalDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    },
  });
  
  res.status(201).json({
    status: 'success',
    data: { tenant },
  });
}

export async function getTenant(req: Request, res: Response): Promise<void> {
  const tenant = await Tenant.findOne({ clientId: req.params.id });
  
  if (!tenant) {
    throw new AppError('Tenant not found', 404);
  }
  
  res.json({
    status: 'success',
    data: { tenant },
  });
}

export async function updateTenant(req: Request, res: Response): Promise<void> {
  const tenant = await Tenant.findOneAndUpdate(
    { clientId: req.params.id },
    req.body,
    { new: true, runValidators: true }
  );
  
  if (!tenant) {
    throw new AppError('Tenant not found', 404);
  }
  
  res.json({
    status: 'success',
    data: { tenant },
  });
}

export async function updateWhiteLabel(req: Request, res: Response): Promise<void> {
  const tenant = await Tenant.findOneAndUpdate(
    { clientId: req.params.id },
    { $set: { whiteLabel: req.body } },
    { new: true }
  );
  
  if (!tenant) {
    throw new AppError('Tenant not found', 404);
  }
  
  res.json({
    status: 'success',
    data: { whiteLabel: tenant.whiteLabel },
  });
}

export async function getUsageMetrics(req: Request, res: Response): Promise<void> {
  const tenant = await Tenant.findOne({ clientId: req.params.id });
  
  if (!tenant) {
    throw new AppError('Tenant not found', 404);
  }
  
  res.json({
    status: 'success',
    data: { usage: tenant.usage },
  });
}
