import { Prisma, Queue } from '@prisma/client';
import { prisma } from '../db/prisma';

export class QueueRepository {
  async findById(id: string): Promise<Queue | null> {
    return prisma.queue.findUnique({ where: { id }, include: { retryPolicy: true } });
  }

  async findMany(where: Prisma.QueueWhereInput, skip?: number, take?: number): Promise<Queue[]> {
    return prisma.queue.findMany({ 
      where, 
      skip, 
      take,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { jobs: true }
        }
      }
    });
  }

  async count(where: Prisma.QueueWhereInput): Promise<number> {
    return prisma.queue.count({ where });
  }

  async create(data: Prisma.QueueCreateInput): Promise<Queue> {
    return prisma.queue.create({ data });
  }

  async update(id: string, data: Prisma.QueueUpdateInput): Promise<Queue> {
    return prisma.queue.update({ where: { id }, data });
  }
}
