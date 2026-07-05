import { Response, NextFunction } from 'express';
import { prisma } from '../db/prisma';
import { AuthRequest } from '../middlewares/auth.middleware';
import { z } from 'zod';
import { BadRequestError } from '../utils/errors';

const orgSchema = z.object({
  name: z.string().min(2),
});

export const createOrg = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { name } = orgSchema.parse(req.body);
    const userId = req.user!.id;

    const org = await prisma.organization.create({
      data: {
        name,
        users: {
          connect: { id: userId }
        }
      }
    });

    // Update user's org
    await prisma.user.update({
      where: { id: userId },
      data: { organizationId: org.id }
    });

    res.status(201).json({ success: true, data: org });
  } catch (error) {
    if (error instanceof z.ZodError) {
      next(new BadRequestError(error.errors[0].message));
    } else {
      next(error);
    }
  }
};

export const getOrgs = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const orgs = await prisma.organization.findMany({
      where: { users: { some: { id: req.user!.id } } }
    });
    res.status(200).json({ success: true, data: orgs });
  } catch (error) {
    next(error);
  }
};
