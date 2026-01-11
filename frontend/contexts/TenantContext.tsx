/**
 * TenantProvider - Context de tema Multi-Tenant
 * 
 * Responsável por:
 * 1. Ler slug da URL (ex: /sakura/cardapio -> slug = sakura)
 * 2. Buscar configuração do restaurante via API pública
 * 3. Injetar variáveis CSS no :root do documento
 * 4. Prover contexto de tema para toda aplicação
 */

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useRouter } from 'next/router';

// Tipos
export interface TenantTheme {
  primary: string;
  background: string;
  font: string;
}

export interface TenantConfig {
  id: string;
  name: string;
  slug: string;
  plan: 'STARTER' | 'PRO' | 'ENTERPRISE';
  logoUrl: string | null;
  coverUrl: string | null;
  theme: TenantTheme;
}

interface TenantContextType {
  tenant: TenantConfig | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

// Context
const TenantContext = createContext<TenantContextType | undefined>(undefined);

// Provider
interface TenantProviderProps {
  children: ReactNode;
}

export const TenantProvider: React.FC<TenantProviderProps> = ({ children }) => {
  const router = useRouter();
  const [tenant, setTenant] = useState<TenantConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Extrai o slug da URL
   * Suporta múltiplos formatos:
   * - /sakura/cardapio -> sakura
   * - /admin/plan-manager -> null (admin não é tenant)
   * - /upgrade -> null
   */
  const extractSlugFromPath = (pathname: string): string | null => {
    const segments = pathname.split('/').filter(Boolean);
    
    // Rotas que não são tenants
    const nonTenantRoutes = ['admin', 'upgrade', '_next', 'api'];
    
    if (segments.length === 0) return null;
    if (nonTenantRoutes.includes(segments[0])) return null;
    
    // Primeiro segmento é o slug do tenant
    return segments[0];
  };

  /**
   * Busca configuração do tenant via API
   */
  const fetchTenantConfig = async (slug: string): Promise<TenantConfig | null> => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
      const response = await fetch(`${apiUrl}/api/config/${slug}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error(`Restaurante "${slug}" não encontrado`);
        }
        throw new Error('Erro ao carregar configurações');
      }

      const data: TenantConfig = await response.json();
      return data;
    } catch (err) {
      console.error('Error fetching tenant config:', err);
      throw err;
    }
  };

  /**
   * Injeta variáveis CSS no documento
   */
  const injectThemeVariables = (theme: TenantTheme) => {
    const root = document.documentElement;
    
    root.style.setProperty('--primary-color', theme.primary);
    root.style.setProperty('--bg-color', theme.background);
    root.style.setProperty('--font-family', theme.font);
    
    // Cores derivadas (opcional - para variações de tom)
    root.style.setProperty('--primary-hover', adjustBrightness(theme.primary, -10));
    root.style.setProperty('--primary-light', adjustBrightness(theme.primary, 20));
    root.style.setProperty('--bg-secondary', adjustBrightness(theme.background, 5));
  };

  /**
   * Utilitário para ajustar brilho de cor hex
   */
  const adjustBrightness = (hex: string, percent: number): string => {
    // Remove # se existir
    hex = hex.replace('#', '');
    
    // Converte para RGB
    const num = parseInt(hex, 16);
    const r = Math.min(255, Math.max(0, (num >> 16) + percent));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00FF) + percent));
    const b = Math.min(255, Math.max(0, (num & 0x0000FF) + percent));
    
    // Converte de volta para hex
    return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
  };

  /**
   * Carrega configuração do tenant
   */
  const loadTenant = async () => {
    setLoading(true);
    setError(null);

    try {
      const slug = extractSlugFromPath(router.pathname);
      
      if (!slug) {
        // Rota sem tenant (ex: /admin) - usar tema padrão
        const defaultTheme: TenantTheme = {
          primary: '#D4AF37',
          background: '#0f172a',
          font: 'Inter',
        };
        injectThemeVariables(defaultTheme);
        setTenant(null);
        setLoading(false);
        return;
      }

      // Buscar configuração do tenant
      const config = await fetchTenantConfig(slug);
      
      if (config) {
        setTenant(config);
        injectThemeVariables(config.theme);
        
        // Atualizar meta tags dinamicamente
        document.title = `${config.name} - Menu Digital`;
        
        const themeColorMeta = document.querySelector('meta[name="theme-color"]');
        if (themeColorMeta) {
          themeColorMeta.setAttribute('content', config.theme.primary);
        }
      }

      setLoading(false);
    } catch (err) {
      console.error('Error loading tenant:', err);
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
      setLoading(false);
      
      // Em caso de erro, usar tema padrão
      const fallbackTheme: TenantTheme = {
        primary: '#D4AF37',
        background: '#0f172a',
        font: 'Inter',
      };
      injectThemeVariables(fallbackTheme);
    }
  };

  /**
   * Recarregar configuração (útil após edição)
   */
  const refetch = async () => {
    await loadTenant();
  };

  // Effect: Carregar tenant quando rota mudar
  useEffect(() => {
    if (router.isReady) {
      loadTenant();
    }
  }, [router.isReady, router.pathname]);

  // Render: Loading state
  if (loading) {
    return (
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-color, #0f172a)',
        zIndex: 9999,
      }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '16px',
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            border: '4px solid rgba(212, 175, 55, 0.2)',
            borderTopColor: 'var(--primary-color, #D4AF37)',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
          }} />
          <p style={{
            color: 'var(--primary-color, #D4AF37)',
            fontSize: '0.9rem',
            fontWeight: '600',
          }}>
            Carregando...
          </p>
        </div>
        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  // Render: Error state
  if (error) {
    return (
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-color, #0f172a)',
        padding: '20px',
      }}>
        <div style={{
          textAlign: 'center',
          maxWidth: '400px',
        }}>
          <div style={{
            fontSize: '3rem',
            marginBottom: '16px',
          }}>⚠️</div>
          <h2 style={{
            color: '#fff',
            fontSize: '1.5rem',
            fontWeight: 'bold',
            marginBottom: '8px',
          }}>
            Erro ao Carregar
          </h2>
          <p style={{
            color: '#999',
            marginBottom: '24px',
          }}>
            {error}
          </p>
          <button
            onClick={refetch}
            style={{
              padding: '12px 24px',
              background: 'var(--primary-color, #D4AF37)',
              color: '#000',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            Tentar Novamente
          </button>
        </div>
      </div>
    );
  }

  return (
    <TenantContext.Provider value={{ tenant, loading, error, refetch }}>
      {children}
    </TenantContext.Provider>
  );
};

// Hook customizado
export const useTenant = (): TenantContextType => {
  const context = useContext(TenantContext);
  if (context === undefined) {
    throw new Error('useTenant must be used within a TenantProvider');
  }
  return context;
};
