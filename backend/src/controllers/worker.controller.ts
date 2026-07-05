import { Response, NextFunction } from 'express';
import { prisma } from '../db/prisma';
import { AuthRequest } from '../middlewares/auth.middleware';

export const getWorkers = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const workers = await prisma.worker.findMany({
      orderBy: { lastHeartbeat: 'desc' }
    });
    res.status(200).json({ success: true, data: workers });
  } catch (error) {
    next(error);
  }
};

export const getDeadLetterQueue = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { page = '1', limit = '10' } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const [dlq, total] = await Promise.all([
      prisma.deadLetterQueue.findMany({
        skip,
        take: parseInt(limit as string),
        orderBy: { movedAt: 'desc' },
        include: {
          job: {
            select: { id: true, payload: true, queue: { select: { name: true } } }
          }
        }
      }),
      prisma.deadLetterQueue.count()
    ]);

    res.status(200).json({ 
      success: true, 
      data: dlq, 
      pagination: { total, page: parseInt(page as string), limit: parseInt(limit as string) } 
    });
  } catch (error) {
    next(error);
  }
};
