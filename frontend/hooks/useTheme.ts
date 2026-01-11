/**
 * useTheme - Hook simplificado para acessar tema do tenant
 * 
 * Fornece acesso fácil às configurações de tema sem precisar
 * importar e usar useTenant diretamente.
 * 
 * USO:
 * import { useTheme } from '@/hooks/useTheme';
 * 
 * const { colors, logo, tenant, isLoading } = useTheme();
 */

import { useTenant } from '../contexts/TenantContext';

interface ThemeColors {
  primary: string;
  background: string;
  font: string;
}

interface UseThemeReturn {
  colors: ThemeColors;
  logo: string | null;
  cover: string | null;
  tenant: {
    id: string;
    name: string;
    slug: string;
    plan: string;
  } | null;
  isLoading: boolean;
  isError: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export const useTheme = (): UseThemeReturn => {
  const { tenant, loading, error, refetch } = useTenant();

  return {
    colors: {
      primary: tenant?.theme.primary || '#D4AF37',
      background: tenant?.theme.background || '#0f172a',
      font: tenant?.theme.font || 'Inter',
    },
    logo: tenant?.logoUrl || null,
    cover: tenant?.coverUrl || null,
    tenant: tenant ? {
      id: tenant.id,
      name: tenant.name,
      slug: tenant.slug,
      plan: tenant.plan,
    } : null,
    isLoading: loading,
    isError: !!error,
    error,
    refetch,
  };
};

/**
 * EXEMPLOS DE USO:
 * 
 * 1. BÁSICO - Acessar cores
 * ```tsx
 * const { colors } = useTheme();
 * 
 * return (
 *   <div style={{ background: colors.background }}>
 *     <h1 style={{ color: colors.primary }}>Título</h1>
 *   </div>
 * );
 * ```
 * 
 * 2. LOGO - Exibir logo se existir
 * ```tsx
 * const { logo, tenant } = useTheme();
 * 
 * return logo ? (
 *   <img src={logo} alt={tenant?.name} />
 * ) : (
 *   <span>{tenant?.name}</span>
 * );
 * ```
 * 
 * 3. CONDICIONAL - Comportamento por plano
 * ```tsx
 * const { tenant } = useTheme();
 * 
 * const showFeature = tenant?.plan === 'PRO' || tenant?.plan === 'ENTERPRISE';
 * 
 * return showFeature && <PremiumFeature />;
 * ```
 * 
 * 4. LOADING - Feedback visual
 * ```tsx
 * const { isLoading, isError, error } = useTheme();
 * 
 * if (isLoading) return <Spinner />;
 * if (isError) return <ErrorMessage>{error}</ErrorMessage>;
 * 
 * return <Content />;
 * ```
 * 
 * 5. INLINE STYLES - Uso direto
 * ```tsx
 * const { colors } = useTheme();
 * 
 * return (
 *   <button style={{
 *     background: colors.primary,
 *     fontFamily: colors.font,
 *   }}>
 *     Botão Temático
 *   </button>
 * );
 * ```
 * 
 * 6. TAILWIND CLASSES - Preferível
 * ```tsx
 * // Não precisa do hook! Tailwind já usa CSS Variables
 * return (
 *   <button className="bg-primary font-tenant">
 *     Botão Temático
 *   </button>
 * );
 * ```
 */

export default useTheme;
