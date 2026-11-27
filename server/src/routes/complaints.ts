import { Router } from 'express';
import * as complaintController from '../controllers/complaintController';
import { authenticate, authorize } from '../middleware/auth';
import { validateCreateComplaint, validateUpdateComplaint } from '../middleware/validators';

const router = Router();

router.get('/stats', authenticate, complaintController.getStats);
router.get('/', authenticate, complaintController.getComplaints);
router.get('/:id', authenticate, complaintController.getComplaintById);
router.post('/', authenticate, authorize('student'), validateCreateComplaint, complaintController.createComplaint);
router.put('/:id', authenticate, authorize('hostel_admin', 'college_admin'), validateUpdateComplaint, complaintController.updateComplaint);
router.delete('/:id', authenticate, authorize('hostel_admin', 'college_admin'), complaintController.deleteComplaint);

export default router;
