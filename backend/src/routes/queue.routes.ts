import { Router } from 'express';
import { createQueue, getQueues, updateQueue } from '../controllers/queue.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

router.post('/', createQueue);
router.get('/:projectId', getQueues);
router.patch('/:queueId', updateQueue);

export default router;
