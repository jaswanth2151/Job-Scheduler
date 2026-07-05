import { JobRepository } from '../repositories/job.repository';
import { prisma } from '../db/prisma';
import { BadRequestError } from '../utils/errors';
import { io } from '../index';

export class JobService {
  private jobRepository = new JobRepository();

  async createJob(data: any, userId: string) {
    const queue = await prisma.queue.findFirst({
      where: { id: data.queueId, project: { organization: { users: { some: { id: userId } } } } }
    });

    if (!queue) {
      throw new BadRequestError('Invalid queue');
    }

    const status = data.scheduledAt ? 'SCHEDULED' : 'QUEUED';

    const job = await this.jobRepository.create({
      queue: { connect: { id: data.queueId } },
      payload: data.payload,
      priority: data.priority,
      idempotencyKey: data.idempotencyKey,
      scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : new Date(),
      status
    });

    io.emit('job_created', job);
    return job;
  }

  async getJobs(queueId: string, status?: any, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    
    const where: any = { queueId };
    if (status) where.status = status;

    const [jobs, total] = await Promise.all([
      this.jobRepository.findMany(where, skip, limit),
      this.jobRepository.count(where)
    ]);

    return { jobs, total, page, limit };
  }

  async cancelJob(jobId: string) {
    const job = await this.jobRepository.update(jobId, { status: 'CANCELLED' });
    io.emit('job_updated', job);
    return job;
  }
}
