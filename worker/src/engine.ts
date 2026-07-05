import { prisma } from './db/prisma';
import { logger } from './utils/logger';
import { Job, JobStatus, RetryStrategy, RetryPolicy, Queue } from '@prisma/client';
import dotenv from 'dotenv';

dotenv.config();

const WORKER_ID = process.env.WORKER_ID || `worker-${Math.random().toString(36).substr(2, 9)}`;
const CONCURRENCY = parseInt(process.env.WORKER_CONCURRENCY || '5', 10);
const POLL_INTERVAL = parseInt(process.env.POLL_INTERVAL || '1000', 10);

let isShuttingDown = false;
let activeJobs = 0;

export const startWorker = async () => {
  logger.info(`Starting worker ${WORKER_ID} with concurrency ${CONCURRENCY}`);

  // Register worker
  await prisma.worker.upsert({
    where: { id: WORKER_ID },
    update: { status: 'ACTIVE', lastHeartbeat: new Date() },
    create: { id: WORKER_ID, status: 'ACTIVE' }
  });

  // Start heartbeat
  setInterval(async () => {
    try {
      await prisma.worker.update({
        where: { id: WORKER_ID },
        data: { lastHeartbeat: new Date() }
      });
    } catch (error) {
      logger.error('Heartbeat failed', { error });
    }
  }, parseInt(process.env.HEARTBEAT_INTERVAL || '10000', 10));

  poll();
};

const poll = async () => {
  if (isShuttingDown) return;

  if (activeJobs >= CONCURRENCY) {
    setTimeout(poll, POLL_INTERVAL);
    return;
  }

  try {
    // Atomic Claim using FOR UPDATE SKIP LOCKED
    const claimedJobs: any[] = await prisma.$queryRaw`
      UPDATE "Job"
      SET status = 'CLAIMED', "updatedAt" = NOW()
      WHERE id = (
        SELECT j.id
        FROM "Job" j
        JOIN "Queue" q ON j."queueId" = q.id
        WHERE (j.status = 'QUEUED' OR (j.status = 'SCHEDULED' AND j."scheduledAt" <= NOW()))
          AND q."isPaused" = false
        ORDER BY j.priority DESC, j."scheduledAt" ASC
        FOR UPDATE SKIP LOCKED
        LIMIT 1
      )
      RETURNING *;
    `;

    if (claimedJobs && claimedJobs.length > 0) {
      const job = claimedJobs[0] as Job;
      activeJobs++;
      
      // We don't await processJob so we can fetch more concurrently
      processJob(job).finally(() => {
        activeJobs--;
      });

      // Poll again immediately if we found a job
      setImmediate(poll);
    } else {
      setTimeout(poll, POLL_INTERVAL);
    }
  } catch (error) {
    logger.error('Error during polling', { error });
    setTimeout(poll, POLL_INTERVAL);
  }
};

const processJob = async (job: Job) => {
  logger.info(`Executing job ${job.id}`);
  
  const execution = await prisma.jobExecution.create({
    data: {
      jobId: job.id,
      workerId: WORKER_ID,
      status: 'RUNNING',
    }
  });

  await prisma.job.update({ where: { id: job.id }, data: { status: 'RUNNING' } });

  try {
    // Simulated job execution logic - normally you'd route this to handlers based on queue/payload
    const delay = Math.random() * 2000;
    await new Promise(res => setTimeout(res, delay));
    
    // Simulate random failure (10% chance)
    if (Math.random() < 0.1) {
      throw new Error('Simulated random job failure');
    }

    await prisma.jobExecution.update({
      where: { id: execution.id },
      data: { status: 'COMPLETED', completedAt: new Date(), output: { result: 'success' } }
    });

    await prisma.job.update({
      where: { id: job.id },
      data: { status: 'COMPLETED' }
    });

    logger.info(`Job ${job.id} completed successfully`);

  } catch (error: any) {
    logger.error(`Job ${job.id} failed`, { error: error.message });
    
    await prisma.jobExecution.update({
      where: { id: execution.id },
      data: { status: 'FAILED', completedAt: new Date(), error: error.message }
    });

    await handleJobFailure(job, error.message);
  }
};

const handleJobFailure = async (job: Job, errorMessage: string) => {
  const queue = await prisma.queue.findUnique({
    where: { id: job.queueId },
    include: { retryPolicy: true }
  });

  const policy = queue?.retryPolicy;
  
  if (policy && job.retryCount < policy.maxRetries) {
    const nextRetryCount = job.retryCount + 1;
    let nextDelay = policy.baseDelay;

    if (policy.strategy === 'LINEAR') {
      nextDelay = policy.baseDelay * nextRetryCount;
    } else if (policy.strategy === 'EXPONENTIAL') {
      nextDelay = policy.baseDelay * Math.pow(2, nextRetryCount - 1);
    }

    const scheduledAt = new Date(Date.now() + nextDelay);

    await prisma.job.update({
      where: { id: job.id },
      data: { 
        status: 'SCHEDULED', 
        retryCount: nextRetryCount,
        scheduledAt
      }
    });
    
    logger.info(`Job ${job.id} scheduled for retry ${nextRetryCount} at ${scheduledAt}`);
  } else {
    // Move to DLQ
    await prisma.$transaction([
      prisma.job.update({
        where: { id: job.id },
        data: { status: 'FAILED' }
      }),
      prisma.deadLetterQueue.create({
        data: {
          jobId: job.id,
          reason: errorMessage
        }
      })
    ]);
    logger.info(`Job ${job.id} moved to DLQ`);
  }
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

const gracefulShutdown = async (signal: string) => {
  logger.info(`Received ${signal}. Starting graceful shutdown...`);
  isShuttingDown = true;
  
  const checkInterval = setInterval(async () => {
    if (activeJobs === 0) {
      clearInterval(checkInterval);
      logger.info('All jobs finished. Updating worker status to INACTIVE.');
      await prisma.worker.update({
        where: { id: WORKER_ID },
        data: { status: 'INACTIVE' }
      });
      process.exit(0);
    } else {
      logger.info(`Waiting for ${activeJobs} active jobs to finish...`);
    }
  }, 1000);
};
