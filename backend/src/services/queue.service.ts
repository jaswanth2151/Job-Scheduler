import { QueueRepository } from '../repositories/queue.repository';
import { prisma } from '../db/prisma';
import { BadRequestError } from '../utils/errors';
import { io } from '../index';

export class QueueService {
  private queueRepository = new QueueRepository();

  async createQueue(data: any, userId: string) {
    const project = await prisma.project.findFirst({
      where: { id: data.projectId, organization: { users: { some: { id: userId } } } }
    });

    if (!project) {
      throw new BadRequestError('Invalid project');
    }

    const queue = await this.queueRepository.create(data);
    io.emit('queue_created', queue);
    return queue;
  }

  async getQueues(projectId: string, userId: string) {
    return this.queueRepository.findMany({
      projectId,
      project: { organization: { users: { some: { id: userId } } } }
    });
  }

  async updateQueue(queueId: string, data: any) {
    const queue = await this.queueRepository.update(queueId, data);
    io.emit('queue_updated', queue);
    return queue;
  }
}
