import { Router } from 'express';
import { body } from 'express-validator';
import { listStudents, getStudent, createStudent, updateStudent, deleteStudent } from '../controllers/students.controller';
import { validate } from '../middleware/validate';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();

/**
 * @openapi
 * /students:
 *   get:
 *     tags: [Students]
 *     summary: List students (admin)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: OK
 */
router.get('/', requireAuth, requireRole('ADMIN'), listStudents);

/**
 * @openapi
 * /students/{id}:
 *   get:
 *     tags: [Students]
 *     summary: Get student by id (admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 */
router.get('/:id', requireAuth, requireRole('ADMIN'), getStudent);

/**
 * @openapi
 * /students:
 *   post:
 *     tags: [Students]
 *     summary: Create student (admin)
 *     security:
 *       - bearerAuth: []
 */
router.post(
  '/',
  requireAuth,
  requireRole('ADMIN'),
  [
    body('name').isString().isLength({ min: 2 }),
    body('email').isEmail(),
    body('password').isString().isLength({ min: 6 })
  ],
  validate,
  createStudent
);

/**
 * @openapi
 * /students/{id}:
 *   put:
 *     tags: [Students]
 *     summary: Update student (admin)
 *     security:
 *       - bearerAuth: []
 */
router.put(
  '/:id',
  requireAuth,
  requireRole('ADMIN'),
  [
    body('name').optional().isString().isLength({ min: 2 }),
    body('email').optional().isEmail(),
    body('password').optional().isString().isLength({ min: 6 })
  ],
  validate,
  updateStudent
);

/**
 * @openapi
 * /students/{id}:
 *   delete:
 *     tags: [Students]
 *     summary: Delete student (admin)
 *     security:
 *       - bearerAuth: []
 */
router.delete('/:id', requireAuth, requireRole('ADMIN'), deleteStudent);

export default router;
