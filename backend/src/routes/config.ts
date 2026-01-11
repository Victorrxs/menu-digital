/**
 * Rota pública para configuração de tema por tenant (restaurante)
 * Endpoint: GET /api/config/:slug
 * Sem necessidade de autenticação
 */

import { Router, Request, Response } from 'express';
import prisma from '../prismaClient';

const router = Router();

/**
 * GET /api/config/:slug
 * Retorna as configurações visuais do restaurante
 * Usado pelo TenantProvider no frontend para injetar tema
 */
router.get('/:slug', async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;

    // Buscar restaurante pelo slug
    const restaurant = await prisma.restaurant.findUnique({
      where: { slug },
      select: {
        id: true,
        name: true,
        slug: true,
        plan: true,
        logoUrl: true,
        primaryColor: true,
        bgColor: true,
        fontFamily: true,
        coverUrl: true,
      }
    });

    if (!restaurant) {
      return res.status(404).json({
        error: 'Restaurant not found',
        message: `No restaurant found with slug: ${slug}`
      });
    }

    // Montar resposta otimizada
    const response = {
      id: restaurant.id,
      name: restaurant.name,
      slug: restaurant.slug,
      plan: restaurant.plan,
      logoUrl: restaurant.logoUrl,
      coverUrl: restaurant.coverUrl,
      theme: {
        primary: restaurant.primaryColor,
        background: restaurant.bgColor,
        font: restaurant.fontFamily,
      }
    };

    // Cache headers (configurações mudam pouco)
    res.set({
      'Cache-Control': 'public, max-age=300, s-maxage=600', // 5 min browser, 10 min CDN
      'ETag': `"${restaurant.id}-${restaurant.updatedAt}"`,
      'Last-Modified': new Date(restaurant.updatedAt).toUTCString(),
    });

    return res.json(response);

  } catch (error) {
    console.error('Error fetching restaurant config:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to fetch restaurant configuration'
    });
  }
});

/**
 * GET /api/config/check/:slug
 * Endpoint rápido para verificar se slug existe (sem detalhes)
 */
router.get('/check/:slug', async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    
    const exists = await prisma.restaurant.findUnique({
      where: { slug },
      select: { id: true }
    });

    return res.json({ exists: !!exists });
  } catch (error) {
    console.error('Error checking slug:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
