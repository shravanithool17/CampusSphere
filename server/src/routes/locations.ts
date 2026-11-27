import { Router } from 'express';
import * as locationController from '../controllers/locationController';
import { authenticate, authorize } from '../middleware/auth';
import { validateCreateLocation, validateUpdateLocation } from '../middleware/validators';

const router = Router();

// Public: QR scan lookup (no auth) — returns display-safe fields only
router.get('/by-code/:code', locationController.getLocationByCode);

// Protected: list all accessible locations
router.get('/', authenticate, authorize('hostel_admin', 'college_admin'), locationController.getLocations);

// Protected: create / update (college_admin only for create; both admin roles can update)
router.post('/', authenticate, authorize('college_admin'), validateCreateLocation, locationController.createLocation);
router.put('/:id', authenticate, authorize('hostel_admin', 'college_admin'), validateUpdateLocation, locationController.updateLocation);

// QR code image download
router.get('/:id/qr', authenticate, authorize('hostel_admin', 'college_admin'), locationController.getLocationQr);

export default router;
