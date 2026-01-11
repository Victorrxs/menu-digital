/**
 * 🔐 PLAN LIMITS - Configuração Centralizada
 * 
 * Define exatamente o que cada plano pode fazer
 */

export type PlanType = 'STARTER' | 'PRO' | 'ENTERPRISE';

interface PlanConfig {
  max_products: number;
  max_tables: number;
  max_orders_per_day: number;
  features: string[];
  kds: boolean;
  upsell_ai: boolean;
  analytics: boolean | 'basic' | 'advanced';
}

export const PLAN_LIMITS: Record<PlanType, PlanConfig> = {
  STARTER: {
    max_products: 30,
    max_tables: 5,
    max_orders_per_day: 50,
    features: ['menu_digital', 'basic_orders', 'shared_cart'],
    kds: false,
    upsell_ai: false,
    analytics: false,
  },
  PRO: {
    max_products: 150,
    max_tables: 20,
    max_orders_per_day: 300,
    features: [
      'menu_digital',
      'basic_orders',
      'kds',
      'waiter_app',
      'upsell_manual',
      'shared_cart',
      'split_payment',
      'qr_code_generator',
      'offline_mode'
    ],
    kds: true,
    upsell_ai: false,
    analytics: 'basic', // Relatórios simples
  },
  ENTERPRISE: {
    max_products: 9999,
    max_tables: 100,
    max_orders_per_day: 99999,
    features: [
      'menu_digital',
      'basic_orders',
      'kds',
      'waiter_app',
      'upsell_ai',
      'bi_analytics',
      'shared_cart',
      'split_payment',
      'qr_code_generator',
      'offline_mode',
      'custom_branding',
      'white_label',
      'priority_support'
    ],
    kds: true,
    upsell_ai: true,
    analytics: 'advanced', // Tudo liberado
  }
};

/**
 * Helper para verificar se um plano tem acesso a uma feature
 */
export const canAccess = (userPlan: PlanType, featureKey: string): boolean => {
  const plan = PLAN_LIMITS[userPlan] || PLAN_LIMITS.STARTER;
  
  // Verificar se é uma feature booleana
  if (typeof plan[featureKey as keyof PlanConfig] === 'boolean') {
    return plan[featureKey as keyof PlanConfig] as boolean;
  }
  
  // Verificar se está na lista de features
  if (Array.isArray(plan.features)) {
    return plan.features.includes(featureKey);
  }
  
  return false;
};

/**
 * Helper para verificar se atingiu limite numérico
 */
export const checkLimit = (
  userPlan: PlanType,
  limitKey: 'max_products' | 'max_tables' | 'max_orders_per_day',
  currentCount: number
): { allowed: boolean; limit: number } => {
  const plan = PLAN_LIMITS[userPlan] || PLAN_LIMITS.STARTER;
  const limit = plan[limitKey];
  
  return {
    allowed: currentCount < limit,
    limit
  };
};

/**
 * Helper para obter configuração completa do plano
 */
export const getPlanConfig = (userPlan: PlanType): PlanConfig => {
  return PLAN_LIMITS[userPlan] || PLAN_LIMITS.STARTER;
};
