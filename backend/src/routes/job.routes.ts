import { Router } from 'express';
import { createJob, getJobs, cancelJob } from '../controllers/job.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

router.post('/', createJob);
router.get('/:queueId', getJobs);
router.post('/:jobId/cancel', cancelJob);

export default router;
