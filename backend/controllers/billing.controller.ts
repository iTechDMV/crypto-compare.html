import { Request, Response } from 'express';
import Tenant from '../models/tenant.model';
import { AppError } from '../middleware/error.middleware';
import { addJob } from '../config/queue';

export async function getUsageMetrics(req: Request, res: Response): Promise<void> {
  const tenant = await Tenant.findOne({ clientId: req.params.tenantId });
  
  if (!tenant) {
    throw new AppError('Tenant not found', 404);
  }
  
  res.json({
    status: 'success',
    data: {
      usage: tenant.usage,
      period: {
        start: tenant.usage.lastCalculated,
        end: new Date(),
      },
    },
  });
}

export async function calculateBilling(req: Request, res: Response): Promise<void> {
  const { tenantId } = req.params;
  const { startDate, endDate } = req.body;
  
  await addJob('billing', 'calculateUsage', {
    tenantId,
    startDate: new Date(startDate),
    endDate: new Date(endDate),
  });
  
  res.json({
    status: 'success',
    message: 'Billing calculation queued',
  });
}

export async function getInvoices(req: Request, res: Response): Promise<void> {
  res.json({
    status: 'success',
    data: {
      invoices: [],
      total: 0,
    },
  });
}

export async function getInvoiceDetails(req: Request, res: Response): Promise<void> {
  res.json({
    status: 'success',
    data: {
      invoice: {
        id: req.params.invoiceId,
        status: 'paid',
        total: 0,
      },
    },
  });
}

export async function syncToPSA(req: Request, res: Response): Promise<void> {
  const { tenantId, invoiceId } = req.body;
  
  await addJob('billing', 'syncToPSA', {
    tenantId,
    invoiceId,
  });
  
  res.json({
    status: 'success',
    message: 'PSA sync queued',
  });
}
