/**
 * 🔒 MIDDLEWARE DE SEGURANÇA MULTI-TENANT
 * 
 * Garante que TODAS as queries filtram por restaurant_id
 */

import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

declare global {
  namespace Express {
    interface Request {
      restaurantId?: string;
      restaurantSlug?: string;
    }
  }
}

/**
 * Extrai restaurant_id do header, token ou slug na URL
 */
export async function extractTenant(req: Request, res: Response, next: NextFunction) {
  try {
    // Opção 1: Header X-Restaurant-ID (para apps mobile/admin)
    let restaurantId = req.headers['x-restaurant-id'] as string;
    
    // Opção 2: Slug na URL (para QR Codes públicos)
    // Formato: /api/:slug/products ou /api/:slug/orders
    const slugFromUrl = req.params.slug || req.query.slug;
    
    if (slugFromUrl && typeof slugFromUrl === 'string') {
      const restaurant = await prisma.restaurant.findUnique({
        where: { slug: slugFromUrl },
        select: { id: true, slug: true, plan: true }
      });
      
      if (!restaurant) {
        return res.status(404).json({ 
          error: 'Restaurante não encontrado',
          slug: slugFromUrl 
        });
      }
      
      restaurantId = restaurant.id;
      req.restaurantSlug = restaurant.slug;
      req.restaurantId = restaurant.id;
      
      // Anexar dados do plano para feature flags
      (req as any).restaurantPlan = restaurant.plan;
    }
    
    // Opção 3: Token JWT (futuro - quando implementar auth)
    // const token = req.headers.authorization?.replace('Bearer ', '');
    // if (token) { ... decode JWT and extract restaurantId ... }
    
    if (!restaurantId) {
      return res.status(400).json({ 
        error: 'restaurant_id ou slug é obrigatório',
        hint: 'Envie X-Restaurant-ID header ou use /api/:slug/...'
      });
    }
    
    req.restaurantId = restaurantId;
    next();
  } catch (error) {
    console.error('Erro no middleware de tenant:', error);
    return res.status(500).json({ error: 'Erro ao identificar restaurante' });
  }
}

/**
 * WRAPPER DO PRISMA - Injeta restaurant_id automaticamente em todas as queries
 * 
 * USO:
 * const products = await tenantQuery(req).product.findMany();
 * // Automaticamente adiciona: where: { restaurant_id: req.restaurantId }
 */
export function tenantQuery(req: Request) {
  if (!req.restaurantId) {
    throw new Error('restaurantId não definido. Use middleware extractTenant primeiro.');
  }
  
  const restaurantId = req.restaurantId;
  
  return {
    product: {
      findMany: (args?: any) => prisma.product.findMany({
        ...args,
        where: { ...args?.where, restaurant_id: restaurantId }
      }),
      findUnique: (args: any) => prisma.product.findFirst({
        ...args,
        where: { ...args.where, restaurant_id: restaurantId }
      }),
      create: (args: any) => prisma.product.create({
        ...args,
        data: { ...args.data, restaurant_id: restaurantId }
      }),
      update: (args: any) => prisma.product.updateMany({
        ...args,
        where: { ...args.where, restaurant_id: restaurantId }
      }),
      delete: (args: any) => prisma.product.deleteMany({
        ...args,
        where: { ...args.where, restaurant_id: restaurantId }
      }),
      count: (args?: any) => prisma.product.count({
        ...args,
        where: { ...args?.where, restaurant_id: restaurantId }
      })
    },
    
    order: {
      findMany: (args?: any) => prisma.order.findMany({
        ...args,
        where: { ...args?.where, restaurant_id: restaurantId }
      }),
      findUnique: (args: any) => prisma.order.findFirst({
        ...args,
        where: { ...args.where, restaurant_id: restaurantId }
      }),
      create: (args: any) => prisma.order.create({
        ...args,
        data: { ...args.data, restaurant_id: restaurantId }
      }),
      update: (args: any) => prisma.order.updateMany({
        ...args,
        where: { ...args.where, restaurant_id: restaurantId }
      }),
      count: (args?: any) => prisma.order.count({
        ...args,
        where: { ...args?.where, restaurant_id: restaurantId }
      })
    },
    
    table: {
      findMany: (args?: any) => prisma.table.findMany({
        ...args,
        where: { ...args?.where, restaurant_id: restaurantId }
      }),
      findUnique: (args: any) => prisma.table.findFirst({
        ...args,
        where: { ...args.where, restaurant_id: restaurantId }
      }),
      create: (args: any) => prisma.table.create({
        ...args,
        data: { ...args.data, restaurant_id: restaurantId }
      }),
      update: (args: any) => prisma.table.updateMany({
        ...args,
        where: { ...args.where, restaurant_id: restaurantId }
      })
    }
  };
}

/**
 * VALIDAÇÃO DE SEGURANÇA: Mesa pertence ao restaurante?
 */
export async function validateTableOwnership(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const tableId = req.params.tableId || req.body.tableId;
    const restaurantId = req.restaurantId;
    
    if (!tableId || !restaurantId) {
      return res.status(400).json({ error: 'tableId e restaurantId obrigatórios' });
    }
    
    const table = await prisma.table.findFirst({
      where: {
        id: parseInt(tableId),
        restaurant_id: restaurantId
      }
    });
    
    if (!table) {
      return res.status(403).json({ 
        error: 'Mesa não pertence a este restaurante',
        tableId,
        restaurantId
      });
    }
    
    next();
  } catch (error) {
    console.error('Erro na validação de mesa:', error);
    return res.status(500).json({ error: 'Erro ao validar mesa' });
  }
}

export default prisma;
