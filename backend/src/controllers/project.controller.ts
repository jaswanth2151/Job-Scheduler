import { Response, NextFunction } from 'express';
import { prisma } from '../db/prisma';
import { AuthRequest } from '../middlewares/auth.middleware';
import { z } from 'zod';
import { BadRequestError } from '../utils/errors';

const projectSchema = z.object({
  name: z.string().min(2),
  organizationId: z.string().uuid(),
});

export const createProject = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { name, organizationId } = projectSchema.parse(req.body);

    // Verify user belongs to org
    const org = await prisma.organization.findFirst({
      where: { id: organizationId, users: { some: { id: req.user!.id } } }
    });

    if (!org) {
      throw new BadRequestError('Invalid organization');
    }

    const project = await prisma.project.create({
      data: { name, organizationId }
    });

    res.status(201).json({ success: true, data: project });
  } catch (error) {
    if (error instanceof z.ZodError) {
      next(new BadRequestError(error.errors[0].message));
    } else {
      next(error);
    }
  }
};

export const getProjects = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const projects = await prisma.project.findMany({
      where: { organization: { users: { some: { id: req.user!.id } } } }
    });
    res.status(200).json({ success: true, data: projects });
  } catch (error) {
    next(error);
  }
};
