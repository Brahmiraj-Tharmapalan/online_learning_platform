import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma';

export async function listStudentsSvc() {
  return prisma.user.findMany({
    where: { role: 'STUDENT' },
    orderBy: { createdAt: 'desc' },
    select: { id: true, name: true, email: true, role: true, createdAt: true }
  });
}

export async function getStudentByIdSvc(id: string) {
  return prisma.user.findFirst({
    where: { id, role: 'STUDENT' },
    select: { id: true, name: true, email: true, role: true, createdAt: true }
  });
}

export async function createStudentSvc(input: { name: string; email: string; password: string }) {
  const { name, email, password } = input;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw Object.assign(new Error('Email already in use'), { status: 409 });
  }
  const passwordHash = await bcrypt.hash(password, 10);
  return prisma.user.create({
    data: { name, email, passwordHash, role: 'STUDENT' },
    select: { id: true, name: true, email: true, role: true, createdAt: true }
  });
}

export async function updateStudentSvc(id: string, input: { name?: string; email?: string; password?: string }) {
  const data: any = {};
  if (input.name) data.name = input.name;
  if (input.email) data.email = input.email;
  if (input.password) data.passwordHash = await bcrypt.hash(input.password, 10);
  const updated = await prisma.user.update({
    where: { id },
    data,
    select: { id: true, name: true, email: true, role: true, createdAt: true }
  });
  if (updated.role !== 'STUDENT') {
    throw Object.assign(new Error('Not a student'), { status: 400 });
  }
  return updated;
}

export async function deleteStudentSvc(id: string) {
  const user = await prisma.user.delete({ where: { id } });
  if (user.role !== 'STUDENT') {
    throw Object.assign(new Error('Not a student'), { status: 400 });
  }
  return true;
}
