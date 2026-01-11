/**
 * 🧠 FEATURE FLAGGING SYSTEM - O Cérebro de Tudo
 * 
 * Define o que cada plano pode fazer.
 * ÚNICA FONTE DA VERDADE para controle de funcionalidades.
 */

export type PlanType = 'STARTER' | 'PRO' | 'ENTERPRISE';

export interface PlanFeatures {
  // 🍳 Kitchen Display System
  kds_enabled: boolean;
  kds_sound_alerts: boolean;
  
  // 🤖 Inteligência Artificial
  ai_description: boolean;
  ai_menu_suggestions: boolean;
  
  // 📊 Analytics & Business Intelligence
  analytics_dashboard: boolean;
  analytics_export: boolean;
  analytics_realtime: boolean;
  
  // 👔 Staff Management
  waiter_app: boolean;
  waiter_notifications: boolean;
  
  // 💰 Marketing & Sales
  upsell_logic: boolean;
  dynamic_pricing: boolean; // Happy Hour automático
  loyalty_program: boolean;
  
  // 🎨 Customização
  custom_branding: boolean;
  custom_domain: boolean;
  white_label: boolean;
  
  // 🔧 Operacional
  max_products: number;
  max_tables: number;
  max_orders_per_day: number;
  
  // 🔐 Segurança & Compliance
  advanced_security: boolean;
  audit_logs: boolean;
  data_retention_days: number;
  
  // 📱 Modo Galera (Multi-usuário)
  shared_cart: boolean;
  split_payment: boolean;
  
  // 🎯 Premium Features
  qr_code_generator: boolean;
  offline_mode: boolean;
  priority_support: boolean;
}

/**
 * Configuração de Limites e Funcionalidades por Plano
 */
export const PLAN_FEATURES: Record<PlanType, PlanFeatures> = {
  /**
   * 💼 PLANO STARTER
   * Para restaurantes pequenos começando a digitalizar
   * Funcionalidades básicas de cardápio digital
   */
  STARTER: {
    // Kitchen
    kds_enabled: false,
    kds_sound_alerts: false,
    
    // AI
    ai_description: false,
    ai_menu_suggestions: false,
    
    // Analytics
    analytics_dashboard: false,
    analytics_export: false,
    analytics_realtime: false,
    
    // Staff
    waiter_app: false,
    waiter_notifications: false,
    
    // Marketing
    upsell_logic: false,
    dynamic_pricing: false,
    loyalty_program: false,
    
    // Customização
    custom_branding: false,
    custom_domain: false,
    white_label: false,
    
    // Limites
    max_products: 30,
    max_tables: 5,
    max_orders_per_day: 50,
    
    // Segurança
    advanced_security: false,
    audit_logs: false,
    data_retention_days: 30,
    
    // Modo Galera
    shared_cart: true, // Básico permitido
    split_payment: false,
    
    // Premium
    qr_code_generator: false,
    offline_mode: false,
    priority_support: false,
  },

  /**
   * 🚀 PLANO PRO
   * Para restaurantes em crescimento
   * Operação profissional com automações
   */
  PRO: {
    // Kitchen
    kds_enabled: true,
    kds_sound_alerts: true,
    
    // AI
    ai_description: true,
    ai_menu_suggestions: false,
    
    // Analytics
    analytics_dashboard: false,
    analytics_export: false,
    analytics_realtime: false,
    
    // Staff
    waiter_app: true,
    waiter_notifications: true,
    
    // Marketing
    upsell_logic: true,
    dynamic_pricing: false,
    loyalty_program: false,
    
    // Customização
    custom_branding: true,
    custom_domain: false,
    white_label: false,
    
    // Limites
    max_products: 100,
    max_tables: 20,
    max_orders_per_day: 300,
    
    // Segurança
    advanced_security: true,
    audit_logs: false,
    data_retention_days: 90,
    
    // Modo Galera
    shared_cart: true,
    split_payment: true,
    
    // Premium
    qr_code_generator: true,
    offline_mode: true,
    priority_support: false,
  },

  /**
   * 👑 PLANO ENTERPRISE
   * Para restaurantes de alto volume
   * Tudo liberado + BI avançado
   */
  ENTERPRISE: {
    // Kitchen
    kds_enabled: true,
    kds_sound_alerts: true,
    
    // AI
    ai_description: true,
    ai_menu_suggestions: true,
    
    // Analytics
    analytics_dashboard: true,
    analytics_export: true,
    analytics_realtime: true,
    
    // Staff
    waiter_app: true,
    waiter_notifications: true,
    
    // Marketing
    upsell_logic: true,
    dynamic_pricing: true,
    loyalty_program: true,
    
    // Customização
    custom_branding: true,
    custom_domain: true,
    white_label: true,
    
    // Limites
    max_products: 9999,
    max_tables: 9999,
    max_orders_per_day: 999999,
    
    // Segurança
    advanced_security: true,
    audit_logs: true,
    data_retention_days: 365,
    
    // Modo Galera
    shared_cart: true,
    split_payment: true,
    
    // Premium
    qr_code_generator: true,
    offline_mode: true,
    priority_support: true,
  },
};

/**
 * Informações de Preço e Marketing
 */
export const PLAN_INFO = {
  STARTER: {
    name: 'Starter',
    price: 'R$ 97',
    period: '/mês',
    description: 'Ideal para começar',
    color: '#6B7280',
    highlights: [
      '📱 Cardápio Digital Responsivo',
      '🍽️ Até 30 produtos no cardápio',
      '📍 Até 5 mesas ativas',
      '👥 Modo Galera (carrinho compartilhado)',
      '📧 Suporte por email (48h)',
    ],
  },
  PRO: {
    name: 'Pro',
    price: 'R$ 297',
    period: '/mês',
    description: 'Para crescimento',
    color: '#D4AF37',
    badge: 'Mais Popular',
    highlights: [
      '👨‍🍳 Tela de Cozinha (KDS) com alertas',
      '🤖 IA para Descrições Atrativas',
      '📱 App do Garçom (pedidos direto)',
      '📈 Upsell Inteligente (+30% ticket)',
      '📦 QR Codes Seguros Anti-Fraude',
      '📴 Modo Offline (sem internet)',
      '💰 Divisão de Conta Automática',
      '🍽️ Até 100 produtos',
      '📍 Até 20 mesas ativas',
    ],
  },
  ENTERPRISE: {
    name: 'Enterprise',
    price: 'R$ 997',
    period: '/mês',
    description: 'Máximo desempenho',
    color: '#8B5CF6',
    badge: 'Completo',
    highlights: [
      '📊 Dashboard Analytics & BI',
      '🤖 IA Ilimitada (Descrições + Sugestões)',
      '🎨 White Label Completo',
      '🌐 Domínio Customizado',
      '⚡ Happy Hour Dinâmico',
      '🎁 Programa de Fidelidade',
      '🔒 Logs de Auditoria Completos',
      '♾️ Produtos & Mesas Ilimitados',
      '🚀 Suporte Prioritário 24/7',
      '📱 App do Garçom + KDS',
      '📴 Modo Offline Avançado',
    ],
  },
};

/**
 * Helper: Verificar se feature está disponível
 */
export function hasFeature(plan: PlanType, feature: keyof PlanFeatures): boolean {
  return PLAN_FEATURES[plan][feature] as boolean;
}

/**
 * Helper: Obter limite numérico
 */
export function getLimit(plan: PlanType, limit: 'max_products' | 'max_tables' | 'max_orders_per_day'): number {
  return PLAN_FEATURES[plan][limit];
}

/**
 * Helper: Verificar se precisa upgrade
 */
export function requiresUpgrade(currentPlan: PlanType, feature: keyof PlanFeatures): {
  required: boolean;
  minimumPlan?: PlanType;
  message?: string;
} {
  if (hasFeature(currentPlan, feature)) {
    return { required: false };
  }

  // Descobrir qual é o plano mínimo que tem essa feature
  const planOrder: PlanType[] = ['STARTER', 'PRO', 'ENTERPRISE'];
  
  for (const plan of planOrder) {
    if (hasFeature(plan, feature)) {
      return {
        required: true,
        minimumPlan: plan,
        message: `Essa funcionalidade requer o plano ${PLAN_INFO[plan].name} ou superior.`,
      };
    }
  }

  return {
    required: true,
    message: 'Funcionalidade não disponível em nenhum plano.',
  };
}

/**
 * Helper: Comparar planos
 */
export function isPlanHigherThan(plan1: PlanType, plan2: PlanType): boolean {
  const order = { STARTER: 1, PRO: 2, ENTERPRISE: 3 };
  return order[plan1] > order[plan2];
}

/**
 * Helper: Próximo plano disponível
 */
export function getNextPlan(currentPlan: PlanType): PlanType | null {
  const planSequence: Record<PlanType, PlanType | null> = {
    STARTER: 'PRO',
    PRO: 'ENTERPRISE',
    ENTERPRISE: null,
  };
  
  return planSequence[currentPlan];
}
