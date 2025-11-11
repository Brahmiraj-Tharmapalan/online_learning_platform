import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';
import 'dotenv/config';

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';

  const passwordHash = await bcrypt.hash(adminPassword, 10);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: 'Admin',
      email: adminEmail,
      passwordHash,
      role: Role.ADMIN
    }
  });

  console.log('Seeded admin user:', { email: admin.email });

  const coursesData = [
    {
      title: 'Introduction to Web Development',
      description: 'Learn HTML, CSS, and JavaScript fundamentals by building real pages.',
      instructor: 'Jane Doe',
      startDate: new Date('2025-01-15T09:00:00Z'),
      endDate: new Date('2025-03-15T09:00:00Z'),
      capacity: 100,
      published: true
    },
    {
      title: 'TypeScript for Beginners',
      description: 'Strongly-typed JavaScript made easy. Types, generics, tooling, and patterns.',
      instructor: 'John Smith',
      startDate: new Date('2025-02-01T09:00:00Z'),
      endDate: new Date('2025-12-01T09:00:00Z'),
      capacity: 80,
      published: true
    },
    {
      title: 'Backend APIs with Express',
      description: 'Design and build RESTful APIs with Express, Prisma, and PostgreSQL.',
      instructor: 'Alex Johnson',
      startDate: new Date('2025-03-10T09:00:00Z'),
      endDate: new Date('2025-12-20T09:00:00Z'),
      capacity: 60,
      published: false
    },
    {
      title: 'Advanced React Patterns',
      description: 'Hooks, context, performance, and architectural patterns for large apps.',
      instructor: 'Priya Gupta',
      startDate: new Date('2025-04-01T09:00:00Z'),
      endDate: new Date('2025-12-15T09:00:00Z'),
      capacity: 75,
      published: true
    },
    {
      title: 'Database Design Fundamentals',
      description: 'Normalization, indexing, relations, and schema evolution best practices.',
      instructor: 'Mohammed Ali',
      startDate: new Date('2025-05-05T09:00:00Z'),
      endDate: new Date('2025-12-10T09:00:00Z'),
      capacity: 50,
      published: true
    }
  ];

  const courseCount = await prisma.course.count();
  if (courseCount === 0) {
    await prisma.course.createMany({ data: coursesData });
    console.log('Seeded courses:', coursesData.length);
  } else {
    console.log(`Courses already present (${courseCount}), skipping course seeding.`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
