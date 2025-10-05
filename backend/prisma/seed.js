import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const defaultCats = ['food','travel','bills','shopping','health','other'];
  for (const name of defaultCats) {
    await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name }
    });
  }
  // sample expenses
  const food = await prisma.category.findUnique({ where: { name: 'food' } });
  const travel = await prisma.category.findUnique({ where: { name: 'travel' } });

  await prisma.expense.createMany({
    data: [
      { amount: 250.0, date: new Date('2025-09-28'), note: 'Lunch with friends', categoryId: food?.id },
      { amount: 1200.0, date: new Date('2025-09-29'), note: 'Uber to airport', categoryId: travel?.id },
      { amount: 3999.0, date: new Date('2025-09-30'), note: 'Electricity bill', categoryId: null },
    ]
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });