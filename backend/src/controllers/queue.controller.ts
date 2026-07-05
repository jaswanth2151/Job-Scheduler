import { Response, NextFunction } from 'express';
import { QueueService } from '../services/queue.service';
import { AuthRequest } from '../middlewares/auth.middleware';
import { z } from 'zod';
import { BadRequestError } from '../utils/errors';

const queueService = new QueueService();

const queueSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  priority: z.number().default(0),
  concurrencyLimit: z.number().min(1).default(1),
  projectId: z.string().uuid(),
});

export const createQueue = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const data = queueSchema.parse(req.body);
    const queue = await queueService.createQueue(data, req.user!.id);
    res.status(201).json({ success: true, data: queue });
  } catch (error) {
    if (error instanceof z.ZodError) {
      next(new BadRequestError(error.errors[0].message));
    } else {
      next(error);
    }
  }
};

export const getQueues = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { projectId } = req.params;
    const queues = await queueService.getQueues(projectId, req.user!.id);
    res.status(200).json({ success: true, data: queues });
  } catch (error) {
    next(error);
  }
};

export const updateQueue = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { queueId } = req.params;
    const { isPaused, concurrencyLimit, priority } = req.body;
    const queue = await queueService.updateQueue(queueId, { isPaused, concurrencyLimit, priority });
    res.status(200).json({ success: true, data: queue });
  } catch (error) {
    next(error);
  }
};
