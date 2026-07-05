import { Router } from 'express';
import { getWorkers, getDeadLetterQueue } from '../controllers/worker.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', getWorkers);
router.get('/dlq', getDeadLetterQueue);

export default router;
