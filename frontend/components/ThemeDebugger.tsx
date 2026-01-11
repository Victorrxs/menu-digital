/**
 * ThemeDebugger - Componente para visualizar configurações de tema
 * Útil durante desenvolvimento para testar mudanças de tema
 * 
 * USO:
 * import { ThemeDebugger } from '@/components/ThemeDebugger';
 * <ThemeDebugger />
 */

import React, { useState } from 'react';
import { useTenant } from '../contexts/TenantContext';

export const ThemeDebugger: React.FC = () => {
  const { tenant, loading, error, refetch } = useTenant();
  const [isOpen, setIsOpen] = useState(false);

  if (loading) return null;

  return (
    <>
      {/* Botão Flutuante */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          background: 'var(--primary-color)',
          color: '#000',
          border: 'none',
          fontSize: '24px',
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
          zIndex: 9998,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'transform 0.2s ease',
        }}
        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
      >
        🎨
      </button>

      {/* Panel */}
      {isOpen && (
        <div style={{
          position: 'fixed',
          bottom: '90px',
          right: '20px',
          width: '360px',
          maxHeight: '500px',
          overflowY: 'auto',
          background: '#1a1a1a',
          border: '2px solid var(--primary-color)',
          borderRadius: '16px',
          padding: '20px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
          zIndex: 9999,
          color: '#fff',
          fontSize: '14px',
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px',
            paddingBottom: '12px',
            borderBottom: '1px solid rgba(255,255,255,0.1)',
          }}>
            <h3 style={{ margin: 0, color: 'var(--primary-color)', fontWeight: 'bold' }}>
              🎨 Theme Debugger
            </h3>
            <button
              onClick={() => setIsOpen(false)}
              style={{
                background: 'none',
                border: 'none',
                color: '#999',
                fontSize: '20px',
                cursor: 'pointer',
              }}
            >
              ✕
            </button>
          </div>

          {error && (
            <div style={{
              padding: '12px',
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid #EF4444',
              borderRadius: '8px',
              marginBottom: '16px',
              color: '#EF4444',
            }}>
              ⚠️ {error}
            </div>
          )}

          {tenant ? (
            <>
              {/* Info do Tenant */}
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', color: '#999', fontSize: '12px', marginBottom: '4px' }}>
                  Restaurante
                </label>
                <div style={{ fontWeight: 'bold', color: '#fff' }}>
                  {tenant.name}
                </div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', color: '#999', fontSize: '12px', marginBottom: '4px' }}>
                  Slug
                </label>
                <code style={{ 
                  padding: '4px 8px', 
                  background: 'rgba(255,255,255,0.05)', 
                  borderRadius: '4px',
                  color: 'var(--primary-color)',
                }}>
                  /{tenant.slug}
                </code>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', color: '#999', fontSize: '12px', marginBottom: '4px' }}>
                  Plano
                </label>
                <span style={{
                  display: 'inline-block',
                  padding: '4px 12px',
                  background: tenant.plan === 'ENTERPRISE' ? '#8B5CF6' : tenant.plan === 'PRO' ? '#3B82F6' : '#10B981',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                }}>
                  {tenant.plan}
                </span>
              </div>

              {/* Cores */}
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', color: '#999', fontSize: '12px', marginBottom: '8px' }}>
                  Tema
                </label>
                
                <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '11px', color: '#999', marginBottom: '4px' }}>Primary</div>
                    <div style={{
                      height: '40px',
                      background: tenant.theme.primary,
                      borderRadius: '8px',
                      border: '2px solid rgba(255,255,255,0.1)',
                    }} />
                    <code style={{ fontSize: '11px', color: '#999' }}>
                      {tenant.theme.primary}
                    </code>
                  </div>
                  
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '11px', color: '#999', marginBottom: '4px' }}>Background</div>
                    <div style={{
                      height: '40px',
                      background: tenant.theme.background,
                      borderRadius: '8px',
                      border: '2px solid rgba(255,255,255,0.1)',
                    }} />
                    <code style={{ fontSize: '11px', color: '#999' }}>
                      {tenant.theme.background}
                    </code>
                  </div>
                </div>
              </div>

              {/* Fonte */}
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', color: '#999', fontSize: '12px', marginBottom: '4px' }}>
                  Font Family
                </label>
                <div style={{ 
                  fontFamily: tenant.theme.font,
                  fontSize: '16px',
                  color: '#fff',
                }}>
                  {tenant.theme.font}
                </div>
              </div>

              {/* Logo */}
              {tenant.logoUrl && (
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', color: '#999', fontSize: '12px', marginBottom: '8px' }}>
                    Logo
                  </label>
                  <img 
                    src={tenant.logoUrl} 
                    alt={tenant.name}
                    style={{
                      maxHeight: '60px',
                      maxWidth: '100%',
                      objectFit: 'contain',
                      background: 'rgba(255,255,255,0.05)',
                      padding: '8px',
                      borderRadius: '8px',
                    }}
                  />
                </div>
              )}

              {/* Botão Refresh */}
              <button
                onClick={refetch}
                style={{
                  width: '100%',
                  padding: '10px',
                  background: 'var(--primary-color)',
                  color: '#000',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  fontSize: '14px',
                }}
              >
                🔄 Recarregar Tema
              </button>
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
              <div style={{ fontSize: '32px', marginBottom: '8px' }}>🏢</div>
              Nenhum tenant carregado
              <div style={{ fontSize: '12px', marginTop: '8px' }}>
                (Rota sem slug ou modo admin)
              </div>
            </div>
          )}

          {/* CSS Variables Atuais */}
          <details style={{ marginTop: '16px', cursor: 'pointer' }}>
            <summary style={{ color: 'var(--primary-color)', fontWeight: 'bold', marginBottom: '8px' }}>
              CSS Variables (Debug)
            </summary>
            <pre style={{
              fontSize: '11px',
              background: 'rgba(0,0,0,0.5)',
              padding: '12px',
              borderRadius: '8px',
              overflow: 'auto',
              color: '#10B981',
            }}>
              {`--primary-color: ${getComputedStyle(document.documentElement).getPropertyValue('--primary-color')}
--bg-color: ${getComputedStyle(document.documentElement).getPropertyValue('--bg-color')}
--font-family: ${getComputedStyle(document.documentElement).getPropertyValue('--font-family')}`}
            </pre>
          </details>
        </div>
      )}
    </>
  );
};

export default ThemeDebugger;
