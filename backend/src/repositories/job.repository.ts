import { Prisma, Job } from '@prisma/client';
import { prisma } from '../db/prisma';

export class JobRepository {
  async findById(id: string): Promise<Job | null> {
    return prisma.job.findUnique({ where: { id }, include: { executions: true, dlqEntry: true } });
  }

  async findMany(where: Prisma.JobWhereInput, skip?: number, take?: number): Promise<Job[]> {
    return prisma.job.findMany({ 
      where, 
      skip, 
      take,
      orderBy: { createdAt: 'desc' },
      include: {
        queue: { select: { name: true } }
      }
    });
  }

  async count(where: Prisma.JobWhereInput): Promise<number> {
    return prisma.job.count({ where });
  }

  async create(data: Prisma.JobCreateInput): Promise<Job> {
    return prisma.job.create({ data });
  }

  async update(id: string, data: Prisma.JobUpdateInput): Promise<Job> {
    return prisma.job.update({ where: { id }, data });
  }
}
