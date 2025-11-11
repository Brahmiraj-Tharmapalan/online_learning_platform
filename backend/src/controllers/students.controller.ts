import { Request, Response } from 'express';
import {
  listStudentsSvc,
  getStudentByIdSvc,
  createStudentSvc,
  updateStudentSvc,
  deleteStudentSvc
} from '../services/students.service';

export async function listStudents(_req: Request, res: Response) {
  const students = await listStudentsSvc();
  return res.json(students);
}

export async function getStudent(req: Request, res: Response) {
  const { id } = req.params;
  const student = await getStudentByIdSvc(id);
  if (!student) return res.status(404).json({ error: 'Student not found' });
  return res.json(student);
}

export async function createStudent(req: Request, res: Response) {
  try {
    const student = await createStudentSvc(req.body as { name: string; email: string; password: string });
    return res.status(201).json(student);
  } catch (e: any) {
    const status = e?.status || 400;
    return res.status(status).json({ error: e?.message || 'Could not create student' });
  }
}

export async function updateStudent(req: Request, res: Response) {
  const { id } = req.params;
  try {
    const student = await updateStudentSvc(id, req.body as { name?: string; email?: string; password?: string });
    return res.json(student);
  } catch (e: any) {
    const status = e?.status || 404;
    return res.status(status).json({ error: e?.message || 'Student not found' });
  }
}

export async function deleteStudent(req: Request, res: Response) {
  const { id } = req.params;
  try {
    await deleteStudentSvc(id);
    return res.status(204).send();
  } catch (e: any) {
    const status = e?.status || 404;
    return res.status(status).json({ error: e?.message || 'Student not found' });
  }
}
