import { Router } from 'express';
import { body } from 'express-validator';
import { listCourses, getCourse, createCourse, updateCourse, deleteCourse } from '../controllers/courses.controller';
import { validate } from '../middleware/validate';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();

/**
 * @openapi
 * /courses:
 *   get:
 *     tags: [Courses]
 *     summary: List courses
 *     responses:
 *       200:
 *         description: OK
 */
router.get('/', listCourses);

/**
 * @openapi
 * /courses/{id}:
 *   get:
 *     tags: [Courses]
 *     summary: Get course by id
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: OK
 *       404:
 *         description: Not Found
 */
router.get('/:id', getCourse);

/**
 * @openapi
 * /courses:
 *   post:
 *     tags: [Courses]
 *     summary: Create course (admin)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, description, instructor]
 *             properties:
 *               title: { type: string }
 *               description: { type: string }
 *               instructor: { type: string }
 *               startDate: { type: string, format: date-time }
 *               endDate: { type: string, format: date-time }
 *               capacity: { type: integer }
 *               published: { type: boolean }
 *     responses:
 *       201:
 *         description: Created
 */
router.post(
  '/',
  requireAuth,
  requireRole('ADMIN'),
  [
    body('title').isString().isLength({ min: 2 }),
    body('description').isString().isLength({ min: 2 }),
    body('instructor').isString().isLength({ min: 2 }),
    body('startDate').optional().isISO8601(),
    body('endDate').optional().isISO8601(),
    body('capacity').optional().isInt({ min: 1 }),
    body('published').optional().isBoolean()
  ],
  validate,
  createCourse
);

/**
 * @openapi
 * /courses/{id}:
 *   put:
 *     tags: [Courses]
 *     summary: Update course (admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: OK
 */
router.put(
  '/:id',
  requireAuth,
  requireRole('ADMIN'),
  [
    body('title').optional().isString().isLength({ min: 2 }),
    body('description').optional().isString().isLength({ min: 2 }),
    body('instructor').optional().isString().isLength({ min: 2 }),
    body('startDate').optional().isISO8601(),
    body('endDate').optional().isISO8601(),
    body('capacity').optional().isInt({ min: 1 }),
    body('published').optional().isBoolean()
  ],
  validate,
  updateCourse
);

/**
 * @openapi
 * /courses/{id}:
 *   delete:
 *     tags: [Courses]
 *     summary: Delete course (admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: No Content
 */
router.delete('/:id', requireAuth, requireRole('ADMIN'), deleteCourse);

export default router;
