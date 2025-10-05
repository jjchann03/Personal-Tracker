import express from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();
const router = express.Router();

const categorySchema = z.object({
  name: z.string().min(1),
});

router.get('/', async (_req, res, next) => {
  try {
    const cats = await prisma.category.findMany({ orderBy: { name: 'asc' } });
    res.json(cats);
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const parsed = categorySchema.parse(req.body);
    const created = await prisma.category.create({ data: { name: parsed.name } });
    res.status(201).json(created);
  } catch (e) { next(e); }
});

export default router;