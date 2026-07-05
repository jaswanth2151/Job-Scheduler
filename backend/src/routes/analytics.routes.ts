import { Router, Response, NextFunction } from 'express';
import { prisma } from '../db/prisma';
import { authenticate, AuthRequest } from '../middlewares/auth.middleware';

const router = Router();
router.use(authenticate);

router.get('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [totalJobs, completedJobs, failedJobs, activeWorkers, activeQueues] = await Promise.all([
      prisma.job.count(),
      prisma.job.count({ where: { status: 'COMPLETED' } }),
      prisma.job.count({ where: { status: 'FAILED' } }),
      prisma.worker.count({ where: { status: 'ACTIVE' } }),
      prisma.queue.count({ where: { isPaused: false } })
    ]);

    const successRate = totalJobs > 0 ? ((completedJobs / totalJobs) * 100).toFixed(2) : 0;
    const failureRate = totalJobs > 0 ? ((failedJobs / totalJobs) * 100).toFixed(2) : 0;

    res.status(200).json({
      success: true,
      data: {
        totalJobs,
        completedJobs,
        failedJobs,
        activeWorkers,
        activeQueues,
        successRate,
        failureRate
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;
