import { Router } from 'express';
import { Server } from 'socket.io';
import prisma from '../prismaClient';

export default (io: Server) => {
  const router = Router();

  router.put('/:id/close', async (req, res) => {
    const id = Number(req.params.id);
    try {
      const table = await prisma.table.update({ where: { id }, data: { status: 'livre', session_token: '' } });
      io.to(`mesa_${id}`).emit('order_status_changed', { message: 'Mesa fechada' });
      res.json(table);
    } catch (err) {
      res.status(500).json({ error: 'Could not close table' });
    }
  });

  // New Checkout Endpoint (Non-Fiscal Conference)
  router.post('/:id/checkout', async (req, res) => {
    const tableId = Number(req.params.id);
    const { totalAmount, paymentMethod, closedBy, isFiscalGenerated } = req.body;

    if (!totalAmount || !paymentMethod || !closedBy) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    try {
      // 1. Create Bill Conference Record
      const bill = await prisma.billConference.create({
        data: {
          tableId,
          totalAmount,
          paymentMethod,
          closedBy,
          isFiscalGenerated: !!isFiscalGenerated
        }
      });

      // 2. Create Audit Log
      await prisma.auditLog.create({
        data: {
          action: 'CLOSE_TABLE',
          performedBy: closedBy,
          details: `Table ${tableId} closed. Total: ${totalAmount}. Method: ${paymentMethod}. Fiscal: ${isFiscalGenerated}`
        }
      });

      // 3. Update Table Status
      const table = await prisma.table.update({
        where: { id: tableId },
        data: { 
          status: 'livre', 
          session_token: '' // Clear session
        }
      });

      // 4. Notify Frontend
      io.to(`mesa_${tableId}`).emit('table_closed', { message: 'Mesa fechada com sucesso' });
      
      res.json({ success: true, bill });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to process checkout' });
    }
  });

  return router;
};
