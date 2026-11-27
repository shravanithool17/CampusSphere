import { Router } from 'express';
import { getPresignedUrl } from '../controllers/uploadController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/presigned', authenticate, getPresignedUrl);

export default router;
