import { body, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';

export function handleValidation(req: Request, res: Response, next: NextFunction) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, error: errors.array()[0].msg });
  }
  next();
}

export const validateRegister = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password')
    .isLength({ min: 8 })
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must be 8+ chars with upper, lower and number'),
  body('fullName').trim().isLength({ min: 2 }).withMessage('Full name required'),
  body('hostel').optional().trim(),
  body('roomNumber').optional().trim(),
  handleValidation,
];

export const validateLogin = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password required'),
  handleValidation,
];

export const validateCreateAnnouncement = [
  body('title').trim().isLength({ min: 3, max: 200 }).withMessage('Title must be 3–200 chars'),
  body('content').trim().isLength({ min: 10 }).withMessage('Content must be at least 10 chars'),
  body('category')
    .isIn(['Academic', 'Hostel', 'General', 'Exam', 'Events'])
    .withMessage('Invalid category'),
  handleValidation,
];

export const validateCreateComplaint = [
  body('category')
    .isIn(['Plumbing', 'Electricity', 'Furniture', 'Cleanliness', 'Other'])
    .withMessage('Invalid category'),
  body('hostel').trim().notEmpty().withMessage('Hostel is required'),
  body('roomNumber').trim().notEmpty().withMessage('Room number is required'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be 10–1000 chars'),
  handleValidation,
];

export const validateUpdateComplaint = [
  body('status')
    .optional()
    .isIn(['Submitted', 'Under Review', 'In Progress', 'Resolved'])
    .withMessage('Invalid status'),
  body('priority').optional().isIn(['Low', 'Medium', 'High']).withMessage('Invalid priority'),
  body('resolutionNotes').optional().trim().isLength({ max: 1000 }),
  handleValidation,
];

export const validateCreateLocation = [
  body('name').trim().isLength({ min: 3, max: 200 }).withMessage('Name must be 3–200 chars'),
  body('hostel').trim().notEmpty().withMessage('Hostel is required'),
  body('facilityType')
    .isIn(['Washroom', 'Common Room', 'Corridor', 'Laundry', 'Parking', 'Gym', 'Cafeteria', 'Library', 'Lab', 'Classroom', 'Other'])
    .withMessage('Invalid facility type'),
  body('building').optional().trim(),
  body('floor').optional().trim(),
  body('description').optional().trim().isLength({ max: 500 }),
  handleValidation,
];

export const validateUpdateLocation = [
  body('name').optional().trim().isLength({ min: 3, max: 200 }),
  body('hostel').optional().trim().notEmpty(),
  body('facilityType')
    .optional()
    .isIn(['Washroom', 'Common Room', 'Corridor', 'Laundry', 'Parking', 'Gym', 'Cafeteria', 'Library', 'Lab', 'Classroom', 'Other']),
  body('isActive').optional().isBoolean(),
  handleValidation,
];
