import { prisma } from '../lib/prisma';

export async function listCoursesSvc() {
  return prisma.course.findMany({ orderBy: { createdAt: 'desc' } });
}

export async function getCourseByIdSvc(id: string) {
  return prisma.course.findUnique({ where: { id } });
}

export async function createCourseSvc(input: {
  title: string;
  description?: string | null;
  instructor?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  capacity?: number | null;
  published?: boolean | null;
}) {
  const { title, description, instructor, startDate, endDate, capacity, published } = input;
  return prisma.course.create({
    data: {
      title,
      description: (description ?? '').toString(),
      instructor: (instructor ?? '').toString(),
      startDate: startDate ? new Date(startDate) : null,
      endDate: endDate ? new Date(endDate) : null,
      capacity: capacity ?? null,
      published: Boolean(published)
    }
  });
}

export async function updateCourseSvc(id: string, input: {
  title?: string;
  description?: string | null;
  instructor?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  capacity?: number | null;
  published?: boolean | null;
}) {
  const { title, description, instructor, startDate, endDate, capacity, published } = input;
  return prisma.course.update({
    where: { id },
    data: {
      title,
      description: description !== undefined ? (description ?? '').toString() : undefined,
      instructor: instructor !== undefined ? (instructor ?? '').toString() : undefined,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      capacity: capacity ?? undefined,
      published: published ?? undefined
    }
  });
}

export async function deleteCourseSvc(id: string) {
  await prisma.course.delete({ where: { id } });
  return true;
}
