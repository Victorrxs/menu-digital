/**
 * 🔒 PRODUCTS ROUTER - CORRIGIDO PARA MVP
 * 
 * CORREÇÕES CRÍTICAS:
 * - [x] Isolamento multi-tenant por restaurantId
 * - [x] Validação de entrada
 * - [x] Error handling robusto
 */

import { Router } from 'express';
import prisma from '../prismaClient';

const router = Router();

/**
 * GET /api/:restaurantSlug/products
 * Lista produtos do restaurante com isolamento garantido
 */
router.get('/', async (req, res) => {
  try {
    // ✅ CRÍTICO: Obtém restaurantId do middleware (req.restaurantId)
    const restaurantId = (req as any).restaurantId;
    
    if (!restaurantId) {
      return res.status(400).json({ 
        error: 'Restaurant ID não encontrado. Verifique a URL.' 
      });
    }

    // ✅ ISOLAMENTO: Filtra SEMPRE por restaurantId
    const products = await prisma.product.findMany({
      where: { 
        restaurantId,  // ⚠️ NUNCA REMOVER ESTE FILTRO
        is_available: true 
      },
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        description: true,
        price: true,
        category: true,
        image_url: true,
        is_available: true
      }
    });

    res.json(products);
    
  } catch (err) {
    console.error('❌ Erro ao buscar produtos:', err);
    res.status(500).json({ 
      error: 'Erro ao carregar cardápio. Tente novamente.' 
    });
  }
});

/**
 * GET /api/:restaurantSlug/products/:id
 * Busca produto específico (usado para recalcular preço)
 */
router.get('/:id', async (req, res) => {
  try {
    const restaurantId = (req as any).restaurantId;
    const { id } = req.params;
    
    if (!restaurantId) {
      return res.status(400).json({ error: 'Restaurant ID obrigatório' });
    }

    const product = await prisma.product.findFirst({
      where: { 
        id,
        restaurantId  // ✅ Garante que produto pertence ao restaurante
      },
      select: {
        id: true,
        name: true,
        price: true,
        is_available: true
      }
    });

    if (!product) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }

    if (!product.is_available) {
      return res.status(410).json({ error: 'Produto indisponível' });
    }

    res.json(product);
    
  } catch (err) {
    console.error('❌ Erro ao buscar produto:', err);
    res.status(500).json({ error: 'Erro ao buscar produto' });
  }
});

export default router;
