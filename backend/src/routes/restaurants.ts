/**
 * Rotas de Administração de Restaurantes (Tenants)
 * Endpoint: /api/admin/restaurants
 * 
 * CRUD completo para gerenciamento de restaurantes no backoffice
 */

import { Router, Request, Response } from 'express';
import prisma from '../prismaClient';

const router = Router();

/**
 * GET /api/admin/restaurants
 * Lista todos os restaurantes
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const restaurants = await prisma.restaurant.findMany({
      orderBy: {
        createdAt: 'desc'
      }
    });

    return res.json(restaurants);
  } catch (error) {
    console.error('Error fetching restaurants:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to fetch restaurants'
    });
  }
});

/**
 * GET /api/admin/restaurants/:id
 * Busca um restaurante específico
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const restaurant = await prisma.restaurant.findUnique({
      where: { id }
    });

    if (!restaurant) {
      return res.status(404).json({
        error: 'Restaurant not found',
        message: `No restaurant found with id: ${id}`
      });
    }

    return res.json(restaurant);
  } catch (error) {
    console.error('Error fetching restaurant:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to fetch restaurant'
    });
  }
});

/**
 * POST /api/admin/restaurants
 * Cria um novo restaurante
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    const {
      name,
      slug,
      plan,
      email,
      phone,
      logoUrl,
      primaryColor,
      bgColor,
      fontFamily,
      coverUrl,
    } = req.body;

    // Validações
    if (!name || !slug) {
      return res.status(400).json({
        error: 'Validation error',
        message: 'Name and slug are required'
      });
    }

    // Verificar se slug já existe
    const existingSlug = await prisma.restaurant.findUnique({
      where: { slug }
    });

    if (existingSlug) {
      return res.status(409).json({
        error: 'Conflict',
        message: `Slug "${slug}" already exists`
      });
    }

    // Criar restaurante
    const restaurant = await prisma.restaurant.create({
      data: {
        name,
        slug,
        plan: plan || 'STARTER',
        email,
        phone,
        logoUrl,
        primaryColor: primaryColor || '#D4AF37',
        bgColor: bgColor || '#0f172a',
        fontFamily: fontFamily || 'Inter',
        coverUrl,
      }
    });

    return res.status(201).json(restaurant);
  } catch (error: any) {
    console.error('Error creating restaurant:', error);
    
    // Erro de slug duplicado (unique constraint)
    if (error.code === 'P2002') {
      return res.status(409).json({
        error: 'Conflict',
        message: 'A restaurant with this slug already exists'
      });
    }

    return res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to create restaurant'
    });
  }
});

/**
 * PUT /api/admin/restaurants/:id
 * Atualiza um restaurante existente
 */
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      name,
      slug,
      plan,
      email,
      phone,
      logoUrl,
      primaryColor,
      bgColor,
      fontFamily,
      coverUrl,
    } = req.body;

    // Verificar se restaurante existe
    const existing = await prisma.restaurant.findUnique({
      where: { id }
    });

    if (!existing) {
      return res.status(404).json({
        error: 'Restaurant not found',
        message: `No restaurant found with id: ${id}`
      });
    }

    // Se o slug mudou, verificar se o novo slug já existe
    if (slug && slug !== existing.slug) {
      const existingSlug = await prisma.restaurant.findUnique({
        where: { slug }
      });

      if (existingSlug) {
        return res.status(409).json({
          error: 'Conflict',
          message: `Slug "${slug}" already exists`
        });
      }
    }

    // Atualizar restaurante
    const restaurant = await prisma.restaurant.update({
      where: { id },
      data: {
        name,
        slug,
        plan,
        email,
        phone,
        logoUrl,
        primaryColor,
        bgColor,
        fontFamily,
        coverUrl,
      }
    });

    return res.json(restaurant);
  } catch (error: any) {
    console.error('Error updating restaurant:', error);

    if (error.code === 'P2002') {
      return res.status(409).json({
        error: 'Conflict',
        message: 'A restaurant with this slug already exists'
      });
    }

    return res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to update restaurant'
    });
  }
});

/**
 * DELETE /api/admin/restaurants/:id
 * Deleta um restaurante
 */
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Verificar se restaurante existe
    const existing = await prisma.restaurant.findUnique({
      where: { id }
    });

    if (!existing) {
      return res.status(404).json({
        error: 'Restaurant not found',
        message: `No restaurant found with id: ${id}`
      });
    }

    // Deletar restaurante
    await prisma.restaurant.delete({
      where: { id }
    });

    return res.status(204).send();
  } catch (error) {
    console.error('Error deleting restaurant:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to delete restaurant'
    });
  }
});

/**
 * PATCH /api/admin/restaurants/:id/plan
 * Atualiza apenas o plano do restaurante (shortcut)
 */
router.patch('/:id/plan', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { plan } = req.body;

    if (!plan || !['STARTER', 'PRO', 'ENTERPRISE'].includes(plan)) {
      return res.status(400).json({
        error: 'Validation error',
        message: 'Valid plan is required (STARTER, PRO, or ENTERPRISE)'
      });
    }

    const restaurant = await prisma.restaurant.update({
      where: { id },
      data: { plan }
    });

    return res.json(restaurant);
  } catch (error) {
    console.error('Error updating plan:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to update plan'
    });
  }
});

export default router;
