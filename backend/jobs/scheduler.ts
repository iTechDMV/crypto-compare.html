import cron from 'node-cron';
import { logger } from '../utils/logger';
import { addJob } from '../config/queue';
import Tenant from '../models/tenant.model';

/**
 * Scheduled jobs for the MSP platform
 */

// Hourly billing sync to PSA
const billingSync = cron.schedule('0 * * * *', async () => {
  logger.info('Running hourly billing sync job');
  
  try {
    const tenants = await Tenant.find({ 
      isActive: true,
      'integrations.psa.enabled': true 
    });

    for (const tenant of tenants) {
      await addJob('billing', 'syncToPSA', {
        tenantId: tenant.clientId,
        timestamp: new Date(),
      });
    }
    
    logger.info(`Billing sync queued for ${tenants.length} tenants`);
  } catch (error) {
    logger.error('Billing sync job failed', { error });
  }
});

// Hourly usage calculation
const usageCalculation = cron.schedule('15 * * * *', async () => {
  logger.info('Running usage calculation job');
  
  try {
    const tenants = await Tenant.find({ isActive: true });

    for (const tenant of tenants) {
      await addJob('billing', 'calculateUsage', {
        tenantId: tenant.clientId,
        startDate: new Date(Date.now() - 3600000), // Last hour
        endDate: new Date(),
      });
    }
    
    logger.info(`Usage calculation queued for ${tenants.length} tenants`);
  } catch (error) {
    logger.error('Usage calculation job failed', { error });
  }
});

// Monthly compliance report generation
const monthlyReports = cron.schedule('0 2 1 * *', async () => {
  logger.info('Running monthly compliance report generation');
  
  try {
    const tenants = await Tenant.find({ isActive: true });

    for (const tenant of tenants) {
      await addJob('reports', 'generateExecutiveSummary', {
        tenantId: tenant.clientId,
        month: new Date().toISOString().substring(0, 7),
      });
    }
    
    logger.info(`Monthly reports queued for ${tenants.length} tenants`);
  } catch (error) {
    logger.error('Monthly report generation failed', { error });
  }
});

// Daily hygiene playbook
const dailyHygiene = cron.schedule('0 3 * * *', async () => {
  logger.info('Running daily hygiene playbook');
  
  try {
    const tenants = await Tenant.find({ 
      isActive: true,
      'subscription.plan': { $in: ['professional', 'enterprise'] }
    });

    for (const tenant of tenants) {
      await addJob('playbooks', 'monthlyHygiene', {
        tenantId: tenant.clientId,
      });
    }
    
    logger.info(`Daily hygiene playbook queued for ${tenants.length} tenants`);
  } catch (error) {
    logger.error('Daily hygiene playbook failed', { error });
  }
});

// Log retention cleanup
const logRetention = cron.schedule('0 4 * * *', async () => {
  logger.info('Running log retention cleanup');
  
  try {
    const tenants = await Tenant.find({ isActive: true });

    for (const tenant of tenants) {
      const retentionDays = tenant.settings.logRetentionDays || 90;
      const cutoffDate = new Date(Date.now() - (retentionDays * 24 * 60 * 60 * 1000));
      
      // This would be handled by the telemetry service
      logger.info(`Log cleanup for tenant ${tenant.clientId}`, {
        retentionDays,
        cutoffDate,
      });
    }
  } catch (error) {
    logger.error('Log retention cleanup failed', { error });
  }
});

export function startScheduledJobs(): void {
  logger.info('Starting scheduled jobs');
  
  billingSync.start();
  usageCalculation.start();
  monthlyReports.start();
  dailyHygiene.start();
  logRetention.start();
  
  logger.info('All scheduled jobs started successfully');
}

export function stopScheduledJobs(): void {
  logger.info('Stopping scheduled jobs');
  
  billingSync.stop();
  usageCalculation.stop();
  monthlyReports.stop();
  dailyHygiene.stop();
  logRetention.stop();
  
  logger.info('All scheduled jobs stopped');
}
