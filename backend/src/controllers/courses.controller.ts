import { Request, Response } from 'express';
import {
  listCoursesSvc,
  getCourseByIdSvc,
  createCourseSvc,
  updateCourseSvc,
  deleteCourseSvc
} from '../services/courses.service';

export async function listCourses(_req: Request, res: Response) {
  const courses = await listCoursesSvc();
  return res.json(courses);
}

export async function getCourse(req: Request, res: Response) {
  const { id } = req.params;
  const course = await getCourseByIdSvc(id);
  if (!course) return res.status(404).json({ error: 'Course not found' });
  return res.json(course);
}

export async function createCourse(req: Request, res: Response) {
  try {
    const course = await createCourseSvc(req.body);
    return res.status(201).json(course);
  } catch (e: any) {
    const status = e?.status || 400;
    return res.status(status).json({ error: e?.message || 'Could not create course' });
  }
}

export async function updateCourse(req: Request, res: Response) {
  const { id } = req.params;
  try {
    const course = await updateCourseSvc(id, req.body);
    return res.json(course);
  } catch (e: any) {
    const status = e?.status || 404;
    return res.status(status).json({ error: e?.message || 'Course not found' });
  }
}

export async function deleteCourse(req: Request, res: Response) {
  const { id } = req.params;
  try {
    await deleteCourseSvc(id);
    return res.status(204).send();
  } catch (e: any) {
    const status = e?.status || 404;
    return res.status(status).json({ error: e?.message || 'Course not found' });
  }
}
