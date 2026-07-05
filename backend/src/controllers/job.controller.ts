import { Response, NextFunction } from 'express';
import { JobService } from '../services/job.service';
import { AuthRequest } from '../middlewares/auth.middleware';
import { z } from 'zod';
import { BadRequestError } from '../utils/errors';

const jobService = new JobService();

const createJobSchema = z.object({
  queueId: z.string().uuid(),
  payload: z.record(z.any()).default({}),
  priority: z.number().default(0),
  idempotencyKey: z.string().optional(),
  scheduledAt: z.string().datetime().optional(),
});

export const createJob = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const data = createJobSchema.parse(req.body);
    const job = await jobService.createJob(data, req.user!.id);
    res.status(201).json({ success: true, data: job });
  } catch (error) {
    if (error instanceof z.ZodError) {
      next(new BadRequestError(error.errors[0].message));
    } else {
      next(error);
    }
  }
};

export const getJobs = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { queueId } = req.params;
    const { status, page = '1', limit = '10' } = req.query;

    const result = await jobService.getJobs(
      queueId, 
      status as string, 
      parseInt(page as string), 
      parseInt(limit as string)
    );

    res.status(200).json({ 
      success: true, 
      data: result.jobs, 
      pagination: { total: result.total, page: result.page, limit: result.limit } 
    });
  } catch (error) {
    next(error);
  }
};

export const cancelJob = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { jobId } = req.params;
    const job = await jobService.cancelJob(jobId);
    res.status(200).json({ success: true, data: job });
  } catch (error) {
    next(error);
  }
};
