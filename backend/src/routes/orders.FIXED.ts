/**
 * 🔒 ORDERS ROUTER - CORRIGIDO PARA MVP
 * 
 * CORREÇÕES CRÍTICAS:
 * - [x] Recalcula total no backend (anti-fraude)
 * - [x] Valida que mesa pertence ao restaurante
 * - [x] Isolamento multi-tenant
 * - [x] Fila de notificações offline
 */

import { Router } from 'express';
import { Server } from 'socket.io';
import prisma from '../prismaClient';

export default (io: Server) => {
  const router = Router();

  /**
   * POST /api/:restaurantSlug/orders
   * Cria pedido com RECALCULO DE PREÇO no backend
   */
  router.post('/', async (req, res) => {
    try {
      const restaurantId = (req as any).restaurantId;
      const { tableId, items } = req.body;

      // ✅ Validação de entrada
      if (!restaurantId) {
        return res.status(400).json({ error: 'Restaurant ID obrigatório' });
      }
      
      if (!tableId || !items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ 
          error: 'Mesa e itens são obrigatórios' 
        });
      }

      // ✅ CRÍTICO: Valida que mesa pertence ao restaurante
      const table = await prisma.table.findFirst({
        where: { 
          id: Number(tableId),
          restaurantId 
        }
      });

      if (!table) {
        return res.status(404).json({ 
          error: 'Mesa não encontrada neste restaurante' 
        });
      }

      // ✅ ANTI-FRAUDE: Busca preços reais do banco
      const productIds = items.map((item: any) => item.productId);
      const productsFromDB = await prisma.product.findMany({
        where: {
          id: { in: productIds },
          restaurantId,  // ✅ Garante isolamento
          is_available: true
        },
        select: {
          id: true,
          name: true,
          price: true
        }
      });

      // Valida se todos os produtos existem
      if (productsFromDB.length !== productIds.length) {
        return res.status(400).json({ 
          error: 'Um ou mais produtos não estão disponíveis' 
        });
      }

      // ✅ RECALCULA TOTAL (ignora o enviado pelo frontend)
      let calculatedTotal = 0;
      const orderItems = items.map((item: any) => {
        const productDB = productsFromDB.find(p => p.id === item.productId);
        
        if (!productDB) {
          throw new Error(`Produto ${item.productId} não encontrado`);
        }

        const quantity = Math.max(1, parseInt(item.quantity) || 1);
        const priceNumber = parseFloat(productDB.price);
        const itemTotal = priceNumber * quantity;
        
        calculatedTotal += itemTotal;

        return {
          productId: item.productId,
          quantity,
          observation: item.observation || null,
          price: productDB.price  // ✅ Preço do banco, não do frontend
        };
      });

      // Criar pedido
      const order = await prisma.order.create({
        data: {
          tableId: Number(tableId),
          restaurantId,  // ✅ Adiciona restaurantId
          total: calculatedTotal.toFixed(2),  // ✅ Total recalculado
          status: 'PENDING',
          items: {
            create: orderItems
          }
        },
        include: { 
          items: { 
            include: { product: true } 
          },
          table: true
        }
      });

      // ✅ Notifica cozinha (com fallback se offline)
      try {
        const kitchenRoom = `kitchen:${restaurantId}`;
        const emitted = io.to(kitchenRoom).emit('new_order', order);
        
        // Se ninguém está conectado, salva na fila
        if (!emitted) {
          await prisma.notificationQueue.create({
            data: {
              restaurantId,
              type: 'NEW_ORDER',
              payload: JSON.stringify(order),
              targetRoom: kitchenRoom
            }
          });
          console.log('⚠️ Cozinha offline. Pedido salvo na fila.');
        }
      } catch (err) {
        console.error('❌ Erro ao notificar cozinha:', err);
        // Continua mesmo se notificação falhar
      }

      // Notifica mesa
      io.to(`table:${tableId}`).emit('order_confirmed', order);

      res.status(201).json({
        success: true,
        order,
        // ✅ Retorna total calculado para validação no frontend
        calculatedTotal: calculatedTotal.toFixed(2)
      });

    } catch (err) {
      console.error('❌ Erro ao criar pedido:', err);
      res.status(500).json({ 
        error: 'Erro ao processar pedido. Tente novamente.' 
      });
    }
  });

  /**
   * GET /api/:restaurantSlug/orders/table/:tableId
   * Lista pedidos de uma mesa
   */
  router.get('/table/:tableId', async (req, res) => {
    try {
      const restaurantId = (req as any).restaurantId;
      const tableId = Number(req.params.tableId);

      if (!restaurantId) {
        return res.status(400).json({ error: 'Restaurant ID obrigatório' });
      }

      // ✅ Valida que mesa pertence ao restaurante
      const table = await prisma.table.findFirst({
        where: { id: tableId, restaurantId }
      });

      if (!table) {
        return res.status(404).json({ error: 'Mesa não encontrada' });
      }

      // ✅ Busca pedidos com isolamento
      const orders = await prisma.order.findMany({
        where: { 
          tableId,
          restaurantId  // ✅ Dupla validação
        },
        include: { 
          items: { include: { product: true } } 
        },
        orderBy: { created_at: 'desc' }
      });

      res.json(orders);

    } catch (err) {
      console.error('❌ Erro ao buscar pedidos:', err);
      res.status(500).json({ error: 'Erro ao buscar pedidos' });
    }
  });

  /**
   * PATCH /api/:restaurantSlug/orders/:id/status
   * Atualiza status do pedido (cozinha)
   */
  router.patch('/:id/status', async (req, res) => {
    try {
      const restaurantId = (req as any).restaurantId;
      const { id } = req.params;
      const { status } = req.body;

      if (!restaurantId) {
        return res.status(400).json({ error: 'Restaurant ID obrigatório' });
      }

      // ✅ Valida que pedido pertence ao restaurante
      const existingOrder = await prisma.order.findFirst({
        where: { id, restaurantId }
      });

      if (!existingOrder) {
        return res.status(404).json({ error: 'Pedido não encontrado' });
      }

      // Atualiza status
      const updated = await prisma.order.update({
        where: { id },
        data: { status },
        include: { items: { include: { product: true } } }
      });

      // Notifica mesa
      io.to(`table:${existingOrder.tableId}`).emit('order_status_changed', updated);

      res.json(updated);

    } catch (err) {
      console.error('❌ Erro ao atualizar status:', err);
      res.status(500).json({ error: 'Erro ao atualizar pedido' });
    }
  });

  return router;
};
