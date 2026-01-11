import { Router } from 'express';
import prisma from '../prismaClient';

const router = Router();

// Relatório de Quebra de Caixa (Cash Gap)
router.post('/cash-gap', async (req, res) => {
  const { declaredAmount, date } = req.body; // date format: YYYY-MM-DD

  if (declaredAmount === undefined || !date) {
    return res.status(400).json({ error: 'Missing declaredAmount or date' });
  }

  try {
    const startOfDay = new Date(`${date}T00:00:00.000Z`);
    const endOfDay = new Date(`${date}T23:59:59.999Z`);

    // Sum all BillConferences for the day
    const aggregations = await prisma.billConference.aggregate({
      _sum: {
        totalAmount: true
      },
      where: {
        createdAt: {
          gte: startOfDay,
          lte: endOfDay
        }
      }
    });

    const systemTotal = Number(aggregations._sum.totalAmount) || 0;
    const declared = Number(declaredAmount);
    const difference = declared - systemTotal;

    res.json({
      date,
      systemTotal,
      declaredAmount: declared,
      difference,
      status: difference === 0 ? 'MATCH' : (difference > 0 ? 'SURPLUS' : 'DEFICIT')
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to generate report' });
  }
});

// Relatório de Vendas (Substitui Faturamento Fiscal)
router.get('/sales-volume', async (req, res) => {
  try {
    // Get top selling products
    const topProducts = await prisma.orderItem.groupBy({
      by: ['productId'],
      _sum: {
        quantity: true
      },
      orderBy: {
        _sum: {
          quantity: 'desc'
        }
      },
      take: 5
    });

    // We need to fetch product names manually since groupBy doesn't include relations
    const productDetails = await Promise.all(topProducts.map(async (item) => {
      const product = await prisma.product.findUnique({ where: { id: item.productId } });
      return {
        name: product?.name || 'Unknown',
        quantity: item._sum.quantity
      };
    }));

    res.json({ topProducts: productDetails });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch sales volume' });
  }
});

export default router;
