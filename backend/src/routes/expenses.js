import express from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();
const router = express.Router();

const expenseSchema = z.object({
  amount: z.number().nonnegative(),
  date: z.string().refine((v) => !Number.isNaN(Date.parse(v)), 'Invalid date'),
  note: z.string().optional().nullable(),
  categoryId: z.number().int().positive().optional().nullable(),
});

// Create
router.post('/', async (req, res, next) => {
  try {
    const parsed = expenseSchema.parse(req.body);
    const created = await prisma.expense.create({
      data: {
        amount: parsed.amount,
        date: new Date(parsed.date),
        note: parsed.note ?? null,
        categoryId: parsed.categoryId ?? null,
      },
      include: { category: true },
    });
    res.status(201).json(created);
  } catch (e) { next(e); }
});

// Read (list) with filters
router.get('/', async (req, res, next) => {
  try {
    const { categoryId, from, to } = req.query;
    const where = {};
    if (categoryId) where.categoryId = Number(categoryId);
    if (from || to) {
      where.date = {};
      if (from) where.date.gte = new Date(String(from));
      if (to) where.date.lte = new Date(String(to));
    }
    const items = await prisma.expense.findMany({
      where,
      orderBy: [{ date: 'desc' }, { id: 'desc' }],
      include: { category: true },
    });
    res.json(items);
  } catch (e) { next(e); }
});

// Update
router.put('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.status(400).json({ error: 'Invalid id' });
    const parsed = expenseSchema.parse(req.body);
    const updated = await prisma.expense.update({
      where: { id },
      data: {
        amount: parsed.amount,
        date: new Date(parsed.date),
        note: parsed.note ?? null,
        categoryId: parsed.categoryId ?? null,
      },
      include: { category: true },
    });
    res.json(updated);
  } catch (e) { next(e); }
});

// Delete
router.delete('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.status(400).json({ error: 'Invalid id' });
    await prisma.expense.delete({ where: { id } });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// Summary
router.get('/summary', async (req, res, next) => {
  try {
    const { group } = req.query; // 'category' | 'month'
    if (group === 'category') {
      const rows = await prisma.$queryRaw`
        SELECT COALESCE(c.name,'(none)') as name, SUM(e.amount) as total
        FROM Expense e LEFT JOIN Category c ON e.categoryId = c.id
        GROUP BY c.name
        ORDER BY total DESC;
      `;
      return res.json(rows);
    } else if (group === 'month') {
      const rows = await prisma.$queryRaw`
        SELECT strftime('%Y-%m', e.date) as month, SUM(e.amount) as total
        FROM Expense e
        GROUP BY month
        ORDER BY month ASC;
      `;
      return res.json(rows);
    }
    res.status(400).json({ error: "Invalid group param. Use 'category' or 'month'." });
  } catch (e) { next(e); }
});

export default router;