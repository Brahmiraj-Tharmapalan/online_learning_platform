import { Router } from 'express';
import authRoutes from './auth.routes';
import coursesRoutes from './courses.routes';
import studentsRoutes from './students.routes';
import enrollmentsRoutes from './enrollments.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/courses', coursesRoutes);
router.use('/students', studentsRoutes);
router.use('/enrollments', enrollmentsRoutes);

export default router;
