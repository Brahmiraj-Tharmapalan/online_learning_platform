import { Request, Response } from 'express';
import { AuthedRequest } from '../middleware/auth';
import {
  listEnrollmentsSvc,
  getEnrollmentByIdSvc,
  createEnrollmentSvc,
  updateEnrollmentSvc,
  deleteEnrollmentSvc,
  listMyEnrollmentsSvc
} from '../services/enrollments.service';

export async function listEnrollments(_req: Request, res: Response) {
  const enrollments = await listEnrollmentsSvc();
  return res.json(enrollments);
}

export async function getEnrollment(req: Request, res: Response) {
  const { id } = req.params;
  const enrollment = await getEnrollmentByIdSvc(id);
  if (!enrollment) return res.status(404).json({ error: 'Enrollment not found' });
  return res.json(enrollment);
}

export async function createEnrollment(req: AuthedRequest, res: Response) {
  const { userId: bodyUserId, courseId, status } = req.body as {
    userId?: string;
    courseId: string;
    status?: 'ENROLLED' | 'COMPLETED' | 'CANCELLED';
  };

  const userId = req.user?.role === 'STUDENT' ? req.user.sub : bodyUserId;
  if (!userId) return res.status(400).json({ error: 'userId is required' });

  try {
    const enrollment = await createEnrollmentSvc({
      requesterRole: req.user?.role || 'ADMIN',
      requesterId: userId,
      courseId,
      status
    });
    return res.status(201).json(enrollment);
  } catch (e: any) {
    const statusCode = e?.status || 400;
    return res.status(statusCode).json({ error: e?.message || 'Could not create enrollment' });
  }
}

export async function updateEnrollment(req: Request, res: Response) {
  const { id } = req.params;
  const { status } = req.body as { status?: 'ENROLLED' | 'COMPLETED' | 'CANCELLED' };
  try {
    const enrollment = await updateEnrollmentSvc(id, { status });
    return res.json(enrollment);
  } catch (e: any) {
    const statusCode = e?.status || 400;
    return res.status(statusCode).json({ error: e?.message || 'Could not update enrollment' });
  }
}

export async function deleteEnrollment(req: Request, res: Response) {
  const { id } = req.params;
  try {
    await deleteEnrollmentSvc(id);
    return res.status(204).send();
  } catch (e: any) {
    const status = e?.status || 404;
    return res.status(status).json({ error: e?.message || 'Enrollment not found' });
  }
}

export async function myEnrollments(req: AuthedRequest, res: Response) {
  const userId = req.user!.sub;
  const enrollments = await listMyEnrollmentsSvc(userId);
  return res.json(enrollments);
}
