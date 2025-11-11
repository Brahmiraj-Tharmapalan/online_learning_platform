import { prisma } from '../lib/prisma';

export async function listEnrollmentsSvc() {
  return prisma.enrollment.findMany({
    orderBy: { enrolledAt: 'desc' },
    include: {
      user: { select: { id: true, name: true, email: true } },
      course: { select: { id: true, title: true, instructor: true } }
    }
  });
}

export async function getEnrollmentByIdSvc(id: string) {
  return prisma.enrollment.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, email: true } },
      course: { select: { id: true, title: true, instructor: true } }
    }
  });
}

export async function createEnrollmentSvc(input: {
  requesterRole: 'STUDENT' | 'ADMIN';
  requesterId: string;
  courseId: string;
  status?: 'ENROLLED' | 'COMPLETED' | 'CANCELLED';
}) {
  const { requesterRole, requesterId, courseId, status } = input;

  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) {
    throw Object.assign(new Error('Course not found'), { status: 404 });
  }

  if (requesterRole === 'STUDENT') {
    if (!course.published) {
      throw Object.assign(new Error('Course not open for enrollment'), { status: 403 });
    }
    if (course.endDate && new Date() > course.endDate) {
      throw Object.assign(new Error('Course enrollment period ended'), { status: 403 });
    }
  }

  if (course.capacity && course.capacity > 0) {
    const activeCount = await prisma.enrollment.count({ where: { courseId, status: 'ENROLLED' } });
    if (activeCount >= course.capacity) {
      throw Object.assign(new Error('Course at capacity'), { status: 409 });
    }
  }

  try {
    const enrollment = await prisma.enrollment.create({
      data: { userId: requesterId, courseId, status: (status as any) ?? 'ENROLLED' }
    });
    return enrollment;
  } catch (e: any) {
    if (e.code === 'P2002') {
      throw Object.assign(new Error('User already enrolled in course'), { status: 409 });
    }
    throw Object.assign(new Error('Could not create enrollment'), { status: 400 });
  }
}

export async function updateEnrollmentSvc(id: string, input: { status?: 'ENROLLED' | 'COMPLETED' | 'CANCELLED' }) {
  const { status } = input;
  const current = await prisma.enrollment.findUnique({ where: { id } });
  if (!current) {
    throw Object.assign(new Error('Enrollment not found'), { status: 404 });
  }

  if (status === 'ENROLLED' && current.status !== 'ENROLLED') {
    const course = await prisma.course.findUnique({ where: { id: current.courseId } });
    if (!course) {
      throw Object.assign(new Error('Course not found'), { status: 404 });
    }
    if (course.endDate && new Date() > course.endDate) {
      throw Object.assign(new Error('Course enrollment period ended'), { status: 403 });
    }
    if (course.capacity && course.capacity > 0) {
      const activeCount = await prisma.enrollment.count({
        where: { courseId: current.courseId, status: 'ENROLLED' }
      });
      if (activeCount >= course.capacity) {
        throw Object.assign(new Error('Course at capacity'), { status: 409 });
      }
    }
  }

  return prisma.enrollment.update({ where: { id }, data: { status } });
}

export async function deleteEnrollmentSvc(id: string) {
  await prisma.enrollment.delete({ where: { id } });
  return true;
}

export async function listMyEnrollmentsSvc(userId: string) {
  return prisma.enrollment.findMany({
    where: { userId },
    orderBy: { enrolledAt: 'desc' },
    include: { course: { select: { id: true, title: true, instructor: true } } }
  });
}
