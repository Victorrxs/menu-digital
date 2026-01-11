import { Router } from 'express';
import prisma from '../prismaClient';

const router = Router();

router.get('/', async (req, res) => {
  const products = await prisma.product.findMany({
    where: { is_available: true },
    orderBy: { name: 'asc' }
  });
  res.json(products);
});

export default router;
