/**
 * 🛡️ MIDDLEWARE DE FEATURE FLAGGING
 * 
 * Protege rotas da API verificando permissões do plano
 */

import { Request, Response, NextFunction } from 'express';
import { PlanType, PLAN_FEATURES, PlanFeatures } from '../config/plans';

interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    restaurantId: string;
  };
  restaurant?: {
    id: string;
    name: string;
    plan: PlanType;
  };
}

/**
 * Middleware: Verificar se o restaurante tem permissão para acessar uma feature
 */
export const requireFeature = (featureName: keyof PlanFeatures) => {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      // 1. Verificar se há usuário autenticado
      if (!req.user || !req.user.restaurantId) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Autenticação necessária',
        });
      }

      // 2. Buscar dados do restaurante (simulado por enquanto)
      // TODO: Substituir por busca real no banco de dados
      const restaurant = await getRestaurantById(req.user.restaurantId);

      if (!restaurant) {
        return res.status(404).json({
          error: 'Restaurant Not Found',
          message: 'Restaurante não encontrado',
        });
      }

      // 3. Verificar se o plano permite a feature
      const userPlan = restaurant.plan as PlanType;
      const allowed = PLAN_FEATURES[userPlan][featureName];

      if (!allowed) {
        // Descobrir qual plano mínimo precisa
        let minimumPlan: PlanType | null = null;
        const planOrder: PlanType[] = ['STARTER', 'PRO', 'ENTERPRISE'];
        
        for (const plan of planOrder) {
          if (PLAN_FEATURES[plan][featureName]) {
            minimumPlan = plan;
            break;
          }
        }

        return res.status(403).json({
          error: 'Upgrade Required',
          message: `Seu plano (${userPlan}) não permite acessar: ${String(featureName)}`,
          currentPlan: userPlan,
          minimumPlan,
          upgradeUrl: '/upgrade',
        });
      }

      // 4. Adicionar dados do restaurante na request para uso posterior
      req.restaurant = restaurant;

      next(); // Permite continuar
    } catch (error) {
      console.error('Erro no middleware requireFeature:', error);
      return res.status(500).json({
        error: 'Internal Server Error',
        message: 'Erro ao verificar permissões',
      });
    }
  };
};

/**
 * Middleware: Verificar limites (ex: máximo de produtos)
 */
export const checkLimit = (limitName: 'max_products' | 'max_tables' | 'max_orders_per_day') => {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user || !req.user.restaurantId) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Autenticação necessária',
        });
      }

      const restaurant = await getRestaurantById(req.user.restaurantId);
      
      if (!restaurant) {
        return res.status(404).json({
          error: 'Restaurant Not Found',
        });
      }

      const userPlan = restaurant.plan as PlanType;
      const limit = PLAN_FEATURES[userPlan][limitName];

      // Buscar quantidade atual (simulado)
      const currentCount = await getCurrentCount(restaurant.id, limitName);

      if (currentCount >= limit) {
        return res.status(403).json({
          error: 'Limit Reached',
          message: `Limite de ${limitName} atingido para o plano ${userPlan}`,
          currentCount,
          limit,
          upgradeUrl: '/upgrade',
        });
      }

      req.restaurant = restaurant;
      next();
    } catch (error) {
      console.error('Erro no middleware checkLimit:', error);
      return res.status(500).json({
        error: 'Internal Server Error',
      });
    }
  };
};

/**
 * Helper: Buscar restaurante por ID
 * TODO: Substituir por busca real no Prisma
 */
async function getRestaurantById(restaurantId: string): Promise<any> {
  // Simulação - em produção, usar Prisma:
  // return await prisma.restaurant.findUnique({ where: { id: restaurantId } });
  
  return {
    id: restaurantId,
    name: 'Sakura Sushi Bar',
    plan: 'STARTER', // Pode vir do banco
    createdAt: new Date(),
  };
}

/**
 * Helper: Contar recursos atuais
 * TODO: Implementar queries reais
 */
async function getCurrentCount(
  restaurantId: string,
  type: 'max_products' | 'max_tables' | 'max_orders_per_day'
): Promise<number> {
  // Simulação - em produção:
  /*
  switch (type) {
    case 'max_products':
      return await prisma.product.count({ where: { restaurantId } });
    case 'max_tables':
      return await prisma.table.count({ where: { restaurantId } });
    case 'max_orders_per_day':
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return await prisma.order.count({
        where: {
          restaurantId,
          createdAt: { gte: today }
        }
      });
  }
  */
  
  return 0; // Placeholder
}

/**
 * Middleware: Adicionar informações do plano na resposta
 */
export const attachPlanInfo = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    if (req.user && req.user.restaurantId) {
      const restaurant = await getRestaurantById(req.user.restaurantId);
      if (restaurant) {
        req.restaurant = restaurant;
      }
    }
    next();
  } catch (error) {
    next(); // Continua mesmo se falhar
  }
};

/**
 * Helper: Response de erro padronizado
 */
export function sendUpgradeRequired(res: Response, feature: string, currentPlan: PlanType) {
  return res.status(403).json({
    error: 'Upgrade Required',
    feature,
    currentPlan,
    message: `Funcionalidade "${feature}" não disponível no plano ${currentPlan}`,
    upgradeUrl: '/upgrade',
  });
}
