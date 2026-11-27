import { Router } from 'express';
import * as announcementController from '../controllers/announcementController';
import { authenticate, authorize } from '../middleware/auth';
import { validateCreateAnnouncement } from '../middleware/validators';

const router = Router();

router.get('/', authenticate, announcementController.getAnnouncements);
router.get('/:id', authenticate, announcementController.getAnnouncementById);
router.post('/', authenticate, authorize('college_admin'), validateCreateAnnouncement, announcementController.createAnnouncement);
router.put('/:id', authenticate, authorize('college_admin'), announcementController.updateAnnouncement);
router.delete('/:id', authenticate, authorize('college_admin'), announcementController.deleteAnnouncement);

export default router;
