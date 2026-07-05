import { Router } from 'express';
import { createOrg, getOrgs } from '../controllers/org.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

router.post('/', createOrg);
router.get('/', getOrgs);

export default router;
