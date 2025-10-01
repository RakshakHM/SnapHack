import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const now = new Date();
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const nextWeekEnd = new Date(now.getTime() + 8 * 24 * 60 * 60 * 1000);
  const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const nextMonthEnd = new Date(now.getTime() + 31 * 24 * 60 * 60 * 1000);

  await prisma.event.createMany({
    data: [
      {
        title: 'SynapHack Sprint',
        description: 'A 24-hour hackathon focused on AI + DevTools.',
        startDate: nextWeek,
        endDate: nextWeekEnd,
        location: 'Bangalore',
      },
      {
        title: 'Open Innovation Challenge',
        description: 'Build solutions for real-world community problems.',
        startDate: nextMonth,
        endDate: nextMonthEnd,
        location: 'Remote',
      },
    ],
  });

  console.log('Seed complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
