/* eslint-disable @typescript-eslint/no-require-imports */
import * as bcrypt from 'bcrypt';

// Dynamic import to avoid build errors before prisma generate
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const hashedAdmin = await bcrypt.hash('Admin@123', 10);
  const hashedUser = await bcrypt.hash('User@123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@todo.local' },
    update: {},
    create: { email: 'admin@todo.local', password: hashedAdmin, name: 'System Admin', role: 'ADMIN' },
  });

  const user = await prisma.user.upsert({
    where: { email: 'user@todo.local' },
    update: {},
    create: { email: 'user@todo.local', password: hashedUser, name: 'Demo User', role: 'USER' },
  });

  const tasks = [
    { title: 'Set up project structure', status: 'COMPLETED', priority: 'HIGH', category: 'Work', tags: ['setup'] },
    { title: 'Write unit tests', status: 'IN_PROGRESS', priority: 'MEDIUM', category: 'Work', tags: ['testing'] },
    { title: 'Deploy to production', status: 'PENDING', priority: 'URGENT', category: 'Work', dueDate: new Date('2026-04-01') },
    { title: 'Read a book', status: 'PENDING', priority: 'LOW', category: 'Personal', tags: ['reading'] },
  ];

  for (const task of tasks) {
    await prisma.task.create({ data: { ...task, userId: user.id } });
  }

  console.log('Seeded:', { admin: admin.email, user: user.email });
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
