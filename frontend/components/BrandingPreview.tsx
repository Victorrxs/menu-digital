/**
 * BrandingPreview - Live Preview do tema do restaurante
 * 
 * Mostra um mockup de cardápio em tempo real enquanto
 * o usuário edita as cores e fontes no formulário
 */

import React from 'react';

interface BrandingPreviewProps {
  restaurantName: string;
  logoUrl?: string;
  primaryColor: string;
  bgColor: string;
  fontFamily: string;
}

export const BrandingPreview: React.FC<BrandingPreviewProps> = ({
  restaurantName,
  logoUrl,
  primaryColor,
  bgColor,
  fontFamily,
}) => {
  return (
    <div style={{
      width: '100%',
      height: '100%',
      background: bgColor,
      borderRadius: '12px',
      padding: '24px',
      fontFamily: fontFamily,
      overflow: 'auto',
      border: '2px solid rgba(255,255,255,0.1)',
    }}>
      {/* Header com Logo */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        marginBottom: '24px',
        paddingBottom: '16px',
        borderBottom: `2px solid ${primaryColor}40`,
      }}>
        {logoUrl ? (
          <img 
            src={logoUrl} 
            alt={restaurantName}
            style={{
              height: '48px',
              width: '48px',
              objectFit: 'contain',
              borderRadius: '8px',
            }}
          />
        ) : (
          <div style={{
            height: '48px',
            width: '48px',
            background: primaryColor,
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
            color: '#000',
            fontSize: '20px',
          }}>
            {restaurantName.charAt(0).toUpperCase()}
          </div>
        )}
        <h1 style={{
          margin: 0,
          fontSize: '24px',
          fontWeight: 'bold',
          color: primaryColor,
          fontFamily: fontFamily,
        }}>
          {restaurantName || 'Seu Restaurante'}
        </h1>
      </div>

      {/* Seção de Categorias */}
      <div style={{ marginBottom: '20px' }}>
        <h2 style={{
          fontSize: '18px',
          fontWeight: 'bold',
          color: '#fff',
          marginBottom: '12px',
          fontFamily: fontFamily,
        }}>
          🍱 Entradas
        </h2>
      </div>

      {/* Cards de Produtos (Mockup) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {/* Produto 1 */}
        <div style={{
          background: 'rgba(255,255,255,0.05)',
          borderRadius: '12px',
          padding: '16px',
          display: 'flex',
          gap: '12px',
          border: '1px solid rgba(255,255,255,0.1)',
        }}>
          <div style={{
            width: '80px',
            height: '80px',
            background: 'linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))',
            borderRadius: '8px',
            flexShrink: 0,
          }} />
          <div style={{ flex: 1 }}>
            <h3 style={{
              margin: '0 0 4px 0',
              fontSize: '16px',
              fontWeight: 'bold',
              color: '#fff',
              fontFamily: fontFamily,
            }}>
              Gyoza Tradicional
            </h3>
            <p style={{
              margin: '0 0 8px 0',
              fontSize: '13px',
              color: 'rgba(255,255,255,0.6)',
              lineHeight: '1.4',
            }}>
              Deliciosos dumplings fritos recheados com legumes frescos
            </p>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{
                fontSize: '18px',
                fontWeight: 'bold',
                color: primaryColor,
                fontFamily: fontFamily,
              }}>
                R$ 24,90
              </span>
              <button style={{
                padding: '8px 16px',
                background: primaryColor,
                color: bgColor,
                border: 'none',
                borderRadius: '8px',
                fontWeight: 'bold',
                cursor: 'pointer',
                fontSize: '13px',
                fontFamily: fontFamily,
              }}>
                Adicionar
              </button>
            </div>
          </div>
        </div>

        {/* Produto 2 */}
        <div style={{
          background: 'rgba(255,255,255,0.05)',
          borderRadius: '12px',
          padding: '16px',
          display: 'flex',
          gap: '12px',
          border: '1px solid rgba(255,255,255,0.1)',
        }}>
          <div style={{
            width: '80px',
            height: '80px',
            background: 'linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))',
            borderRadius: '8px',
            flexShrink: 0,
          }} />
          <div style={{ flex: 1 }}>
            <h3 style={{
              margin: '0 0 4px 0',
              fontSize: '16px',
              fontWeight: 'bold',
              color: '#fff',
              fontFamily: fontFamily,
            }}>
              Harumaki Especial
            </h3>
            <p style={{
              margin: '0 0 8px 0',
              fontSize: '13px',
              color: 'rgba(255,255,255,0.6)',
              lineHeight: '1.4',
            }}>
              Rolinhos primavera crocantes com molho agridoce
            </p>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{
                fontSize: '18px',
                fontWeight: 'bold',
                color: primaryColor,
                fontFamily: fontFamily,
              }}>
                R$ 19,90
              </span>
              <button style={{
                padding: '8px 16px',
                background: primaryColor,
                color: bgColor,
                border: 'none',
                borderRadius: '8px',
                fontWeight: 'bold',
                cursor: 'pointer',
                fontSize: '13px',
                fontFamily: fontFamily,
              }}>
                Adicionar
              </button>
            </div>
          </div>
        </div>

        {/* Badge do Plano */}
        <div style={{
          marginTop: '12px',
          padding: '8px 12px',
          background: `${primaryColor}20`,
          border: `1px solid ${primaryColor}40`,
          borderRadius: '8px',
          textAlign: 'center',
        }}>
          <span style={{
            fontSize: '12px',
            fontWeight: 'bold',
            color: primaryColor,
            fontFamily: fontFamily,
          }}>
            Preview em Tempo Real ✨
          </span>
        </div>
      </div>
    </div>
  );
};

export default BrandingPreview;
