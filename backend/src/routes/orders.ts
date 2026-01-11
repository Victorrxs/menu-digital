import { Router } from 'express';
import { Server } from 'socket.io';
import prisma from '../prismaClient';

export default (io: Server) => {
  const router = Router();

  router.post('/', async (req, res) => {
    /* Expected body: { tableId: number, items: [{ productId, quantity, observation }], total: string }
       Creates order and order items, emits to 'cozinha' and the table room. */
    const { tableId, items, total } = req.body;
    if (!tableId || !items || !items.length) return res.status(400).json({ error: 'Invalid payload' });

    try {
      const created = await prisma.order.create({
        data: {
          tableId,
          total: total || '0.00',
          items: {
            create: items.map((it: any) => ({
              productId: it.productId,
              quantity: it.quantity || 1,
              observation: it.observation || null
            }))
          }
        },
        include: { items: true }
      });

      io.to('cozinha').emit('kitchen_update', created);
      io.to(`mesa_${tableId}`).emit('order_status_changed', created);

      res.status(201).json(created);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
  });

  router.get('/table/:tableId', async (req, res) => {
    const tableId = Number(req.params.tableId);
    const orders = await prisma.order.findMany({
      where: { tableId },
      include: { items: { include: { product: true } } },
      orderBy: { created_at: 'desc' }
    });
    res.json(orders);
  });

  router.patch('/:id/status', async (req, res) => {
    const id = String(req.params.id);
    const { status } = req.body;
    try {
      const updated = await prisma.order.update({ where: { id }, data: { status } });
      // notify table
      const order = await prisma.order.findUnique({ where: { id } });
      if (order) io.to(`mesa_${order.tableId}`).emit('order_status_changed', updated);
      res.json(updated);
    } catch (err) {
      res.status(500).json({ error: 'Could not update status' });
    }
  });

  return router;
};
