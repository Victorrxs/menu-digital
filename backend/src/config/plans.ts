/**
 * 🧠 FEATURE FLAGGING SYSTEM - Backend Version
 * 
 * Espelho do arquivo frontend/config/plans.ts para uso no backend
 */

export type PlanType = 'STARTER' | 'PRO' | 'ENTERPRISE';

export interface PlanFeatures {
  kds_enabled: boolean;
  kds_sound_alerts: boolean;
  ai_description: boolean;
  ai_menu_suggestions: boolean;
  analytics_dashboard: boolean;
  analytics_export: boolean;
  analytics_realtime: boolean;
  waiter_app: boolean;
  waiter_notifications: boolean;
  upsell_logic: boolean;
  dynamic_pricing: boolean;
  loyalty_program: boolean;
  custom_branding: boolean;
  custom_domain: boolean;
  white_label: boolean;
  max_products: number;
  max_tables: number;
  max_orders_per_day: number;
  advanced_security: boolean;
  audit_logs: boolean;
  data_retention_days: number;
  shared_cart: boolean;
  split_payment: boolean;
  qr_code_generator: boolean;
  offline_mode: boolean;
  priority_support: boolean;
}

export const PLAN_FEATURES: Record<PlanType, PlanFeatures> = {
  STARTER: {
    kds_enabled: false,
    kds_sound_alerts: false,
    ai_description: false,
    ai_menu_suggestions: false,
    analytics_dashboard: false,
    analytics_export: false,
    analytics_realtime: false,
    waiter_app: false,
    waiter_notifications: false,
    upsell_logic: false,
    dynamic_pricing: false,
    loyalty_program: false,
    custom_branding: false,
    custom_domain: false,
    white_label: false,
    max_products: 30,
    max_tables: 5,
    max_orders_per_day: 50,
    advanced_security: false,
    audit_logs: false,
    data_retention_days: 30,
    shared_cart: true,
    split_payment: false,
    qr_code_generator: false,
    offline_mode: false,
    priority_support: false,
  },
  PRO: {
    kds_enabled: true,
    kds_sound_alerts: true,
    ai_description: true,
    ai_menu_suggestions: false,
    analytics_dashboard: false,
    analytics_export: false,
    analytics_realtime: false,
    waiter_app: true,
    waiter_notifications: true,
    upsell_logic: true,
    dynamic_pricing: false,
    loyalty_program: false,
    custom_branding: true,
    custom_domain: false,
    white_label: false,
    max_products: 100,
    max_tables: 20,
    max_orders_per_day: 300,
    advanced_security: true,
    audit_logs: false,
    data_retention_days: 90,
    shared_cart: true,
    split_payment: true,
    qr_code_generator: true,
    offline_mode: true,
    priority_support: false,
  },
  ENTERPRISE: {
    kds_enabled: true,
    kds_sound_alerts: true,
    ai_description: true,
    ai_menu_suggestions: true,
    analytics_dashboard: true,
    analytics_export: true,
    analytics_realtime: true,
    waiter_app: true,
    waiter_notifications: true,
    upsell_logic: true,
    dynamic_pricing: true,
    loyalty_program: true,
    custom_branding: true,
    custom_domain: true,
    white_label: true,
    max_products: 9999,
    max_tables: 9999,
    max_orders_per_day: 999999,
    advanced_security: true,
    audit_logs: true,
    data_retention_days: 365,
    shared_cart: true,
    split_payment: true,
    qr_code_generator: true,
    offline_mode: true,
    priority_support: true,
  },
};
