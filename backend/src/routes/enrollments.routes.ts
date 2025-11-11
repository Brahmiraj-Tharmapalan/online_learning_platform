import { Router } from 'express';
import { body } from 'express-validator';
import {
  listEnrollments,
  getEnrollment,
  createEnrollment,
  updateEnrollment,
  deleteEnrollment,
  myEnrollments
} from '../controllers/enrollments.controller';
import { validate } from '../middleware/validate';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();

/**
 * @openapi
 * /enrollments:
 *   get:
 *     tags: [Enrollments]
 *     summary: List enrollments (admin)
 *     security:
 *       - bearerAuth: []
 */
router.get('/', requireAuth, requireRole('ADMIN'), listEnrollments);

/**
 * @openapi
 * /enrollments/me:
 *   get:
 *     tags: [Enrollments]
 *     summary: List my enrollments (student)
 *     security:
 *       - bearerAuth: []
 */
router.get('/me', requireAuth, myEnrollments);

/**
 * @openapi
 * /enrollments/{id}:
 *   get:
 *     tags: [Enrollments]
 *     summary: Get enrollment by id (admin)
 *     security:
 *       - bearerAuth: []
 */
router.get('/:id', requireAuth, requireRole('ADMIN'), getEnrollment);

/**
 * @openapi
 * /enrollments:
 *   post:
 *     tags: [Enrollments]
 *     summary: Create enrollment (admin or student self-enroll)
 *     security:
 *       - bearerAuth: []
 */
router.post(
  '/',
  requireAuth,
  [
    body('userId').optional().isString().isUUID(),
    body('courseId').isString().isUUID(),
    body('status').optional().isIn(['ENROLLED', 'COMPLETED', 'CANCELLED'])
  ],
  validate,
  createEnrollment
);

/**
 * @openapi
 * /enrollments/{id}:
 *   put:
 *     tags: [Enrollments]
 *     summary: Update enrollment (admin)
 *     security:
 *       - bearerAuth: []
 */
router.put(
  '/:id',
  requireAuth,
  requireRole('ADMIN'),
  [body('status').optional().isIn(['ENROLLED', 'COMPLETED', 'CANCELLED'])],
  validate,
  updateEnrollment
);

/**
 * @openapi
 * /enrollments/{id}:
 *   delete:
 *     tags: [Enrollments]
 *     summary: Delete enrollment (admin)
 *     security:
 *       - bearerAuth: []
 */
router.delete('/:id', requireAuth, requireRole('ADMIN'), deleteEnrollment);

export default router;
