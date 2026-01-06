import Bull, { Queue, Job } from 'bull';
import { logger } from '../utils/logger';
import { getRedisClient } from './redis';

// Define queue types
export interface QueueJobs {
  billing: {
    calculateUsage: { tenantId: string; startDate: Date; endDate: Date };
    generateInvoice: { tenantId: string; billingPeriod: string };
    syncToPSA: { tenantId: string; invoiceId: string };
  };
  reports: {
    generateCompliance: { tenantId: string; reportType: string; format: string };
    generateExecutiveSummary: { tenantId: string; month: string };
    exportMitreHeatmap: { tenantId: string; format: string };
  };
  telemetry: {
    ingestLogs: { tenantId: string; source: string; data: any };
    aggregateMetrics: { tenantId: string; timeWindow: string };
  };
  soc: {
    escalateIncident: { tenantId: string; incidentId: string; severity: string };
    notifyOnCall: { tenantId: string; alertId: string };
  };
  playbooks: {
    executePlaybook: { tenantId: string; playbookId: string; context: any };
    onboardCustomer: { tenantId: string; config: any };
    monthlyHygiene: { tenantId: string };
  };
}

// Queue instances
let queues: {
  billing: Queue;
  reports: Queue;
  telemetry: Queue;
  soc: Queue;
  playbooks: Queue;
};

export async function initializeQueues(): Promise<void> {
  try {
    const redis = getRedisClient();
    
    const redisConfig = {
      createClient: () => redis.duplicate(),
    };

    // Initialize all queues
    queues = {
      billing: new Bull('billing', { redis: redisConfig }),
      reports: new Bull('reports', { redis: redisConfig }),
      telemetry: new Bull('telemetry', { redis: redisConfig }),
      soc: new Bull('soc', { redis: redisConfig }),
      playbooks: new Bull('playbooks', { redis: redisConfig }),
    };

    // Set up queue event handlers
    Object.entries(queues).forEach(([name, queue]) => {
      queue.on('completed', (job: Job) => {
        logger.info(`Job completed in queue ${name}`, {
          jobId: job.id,
          data: job.data,
        });
      });

      queue.on('failed', (job: Job, err: Error) => {
        logger.error(`Job failed in queue ${name}`, {
          jobId: job.id,
          error: err.message,
          data: job.data,
        });
      });

      queue.on('stalled', (job: Job) => {
        logger.warn(`Job stalled in queue ${name}`, {
          jobId: job.id,
          data: job.data,
        });
      });
    });

    logger.info('Job queues initialized successfully');
  } catch (error) {
    logger.error('Failed to initialize queues', { error });
    throw error;
  }
}

export function getQueue(name: keyof typeof queues): Queue {
  if (!queues || !queues[name]) {
    throw new Error(`Queue ${name} not initialized. Call initializeQueues() first.`);
  }
  return queues[name];
}

export async function addJob<K extends keyof QueueJobs>(
  queueName: K,
  jobType: keyof QueueJobs[K],
  data: any,
  options?: Bull.JobOptions
): Promise<Job> {
  const queue = getQueue(queueName);
  return queue.add(jobType as string, data, {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: true,
    ...options,
  });
}

export function getQueues() {
  return queues;
}
