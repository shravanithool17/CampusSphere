import { Router } from 'express';
import { pulse } from '../controllers/analyticsController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.get('/pulse', authenticate, authorize('hostel_admin', 'college_admin'), pulse);

export default router;
