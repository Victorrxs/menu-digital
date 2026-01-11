/**
 * 💳 SMART CHECKOUT - Grace Period + Upsell Inteligente
 * 
 * Componente de finalização com:
 * - Countdown cancelável de 5s
 * - Upsell de bebida (verifica histórico)
 * - Upsell de sobremesa
 */

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';

interface SmartCheckoutProps {
  cart: Record<string, number>;
  products: any[];
  sessionOrders: any[];
  tableNumber: number | null;
  onConfirmOrder: () => Promise<void> | void;
  onNavigateToCategory?: (category: string) => void;
}

export default function SmartCheckout({
  cart = {},
  products = [],
  sessionOrders = [],
  tableNumber,
  onConfirmOrder,
  onNavigateToCategory
}: SmartCheckoutProps) {
  const [uiState, setUiState] = useState<'review' | 'upsell-beverage' | 'counting' | 'sending'>('review');
  const [countdown, setCountdown] = useState(5);
  const [countdownTimer, setCountdownTimer] = useState<NodeJS.Timeout | null>(null);

  // Limpar timer ao desmontar
  useEffect(() => {
    return () => {
      if (countdownTimer) clearInterval(countdownTimer);
    };
  }, [countdownTimer]);

  // ✅ Lógica de Upsell - Verificar se tem bebida no carrinho OU em pedidos anteriores
  const hasBeverage = () => {
    // Verificar carrinho atual
    const cartHasBeverage = Object.keys(cart).some(productId => {
      const product = products.find(p => p.id === productId);
      return product?.category === 'bebida';
    });

    if (cartHasBeverage) return true;

    // Verificar pedidos anteriores da mesa
    const previousBeverageOrders = sessionOrders?.some(order => 
      order.items?.some((item: any) => {
        const category = item.product?.category || item.category;
        return category === 'bebida' || category === 'Bebidas';
      })
    );

    return previousBeverageOrders;
  };

  const handleInitialClick = () => {
    if (!hasBeverage()) {
      setUiState('upsell-beverage'); // Gatilho do Upsell
    } else {
      startCountdown();
    }
  };

  const startCountdown = () => {
    setUiState('counting');
    setCountdown(5);
    
    const timer = setInterval(() => {
      setCountdown(prev => {
        const newValue = prev - 1;
        if (newValue <= 0) {
          clearInterval(timer);
          executeOrder();
          return 0;
        }
        return newValue;
      });
    }, 1000);
    
    setCountdownTimer(timer);
  };

  const cancelCountdown = () => {
    if (countdownTimer) {
      clearInterval(countdownTimer);
      setCountdownTimer(null);
    }
    setUiState('review');
    toast.info('Envio cancelado');
  };

  const executeOrder = async () => {
    if (uiState === 'sending') return; // Evita duplo envio
    
    setUiState('sending');
    
    try {
      if (onConfirmOrder) {
        await onConfirmOrder();
      }
      
      // Reset após sucesso
      setTimeout(() => {
        setUiState('review');
      }, 1000);
    } catch (error) {
      console.error('Erro ao enviar pedido:', error);
      toast.error('Erro ao enviar pedido');
      setUiState('review');
    }
  };

  const handleSkipBeverage = () => {
    toast.info('Pedido enviado sem bebidas');
    startCountdown();
  };

  const handleViewBeverages = () => {
    if (onNavigateToCategory) {
      onNavigateToCategory('bebida');
    }
    setUiState('review');
  };

  // Calcular total do carrinho
  const cartTotal = Object.entries(cart).reduce((acc, [productId, qty]) => {
    const product = products.find(p => p.id === productId);
    return product ? acc + (parseFloat(product.price) * qty) : acc;
  }, 0);

  const cartCount = Object.values(cart).reduce((acc, qty) => acc + qty, 0);

  if (cartCount === 0) {
    return null; // Não renderiza se carrinho vazio
  }

  return (
    <div style={{
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      background: '#0f172a',
      borderTop: '1px solid #334155',
      padding: '16px 20px',
      zIndex: 50
    }}>
      
      {/* Modal Upsell Bebida */}
      {uiState === 'upsell-beverage' && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.8)',
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          zIndex: 100
        }}>
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '500px',
              background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
              borderRadius: '24px 24px 0 0',
              padding: '32px 24px',
              border: '2px solid rgba(212, 175, 55, 0.3)',
              animation: 'slideUp 0.3s ease-out'
            }}
          >
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: '80px',
                height: '80px',
                margin: '0 auto 20px',
                background: 'rgba(212, 175, 55, 0.1)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '2.5rem'
              }}>
                🍶
              </div>
              
              <h3 style={{
                fontSize: '1.5rem',
                fontWeight: 'bold',
                color: '#D4AF37',
                marginBottom: '8px'
              }}>
                Esqueceu a bebida?
              </h3>
              
              <p style={{
                color: '#94a3b8',
                fontSize: '1rem',
                marginBottom: '24px',
                lineHeight: '1.5'
              }}>
                Seu pedido não tem bebidas. Que tal uma <strong style={{ color: '#D4AF37' }}>Sapporo gelada</strong> ou um <strong style={{ color: '#D4AF37' }}>Sake premium</strong>?
              </p>
              
              <button 
                onClick={handleViewBeverages}
                style={{
                  width: '100%',
                  padding: '14px',
                  background: 'var(--primary-gold)',
                  color: '#000',
                  border: 'none',
                  borderRadius: '12px',
                  fontWeight: '700',
                  fontSize: '1rem',
                  cursor: 'pointer',
                  marginBottom: '12px',
                  transition: 'transform 0.2s'
                }}
                onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.98)'}
                onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
              >
                🍻 Ver Bebidas
              </button>
              
              <button 
                onClick={handleSkipBeverage}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#94a3b8',
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  textDecoration: 'underline'
                }}
              >
                Não, enviar sem bebida
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Botão Normal */}
      {uiState === 'review' && (
        <button 
          onClick={handleInitialClick}
          style={{
            width: '100%',
            padding: '16px',
            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            color: '#fff',
            border: 'none',
            borderRadius: '12px',
            fontWeight: '700',
            fontSize: '1.1rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            boxShadow: '0 4px 20px rgba(16, 185, 129, 0.3)'
          }}
        >
          <span>📤</span>
          <span>Enviar Pedido</span>
          <span style={{
            background: 'rgba(0,0,0,0.2)',
            padding: '4px 12px',
            borderRadius: '20px',
            fontSize: '0.9rem'
          }}>
            R$ {cartTotal.toFixed(2)}
          </span>
        </button>
      )}

      {/* Countdown (Grace Period) */}
      {uiState === 'counting' && (
        <button 
          onClick={cancelCountdown}
          style={{
            position: 'relative',
            width: '100%',
            padding: '16px',
            background: 'transparent',
            border: '2px solid #ef4444',
            borderRadius: '12px',
            color: '#ef4444',
            fontWeight: '700',
            fontSize: '1.1rem',
            cursor: 'pointer',
            overflow: 'hidden'
          }}
        >
          {/* Barra de Progresso */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            height: '100%',
            background: 'rgba(239, 68, 68, 0.1)',
            width: `${(countdown / 5) * 100}%`,
            transition: 'width 1s linear',
            zIndex: 0
          }} />
          
          <span style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <span>❌</span>
            <span>Cancelar Envio ({countdown}s)</span>
          </span>
        </button>
      )}

      {/* Enviando */}
      {uiState === 'sending' && (
        <button 
          disabled
          style={{
            width: '100%',
            padding: '16px',
            background: '#334155',
            color: '#94a3b8',
            border: 'none',
            borderRadius: '12px',
            fontWeight: '700',
            fontSize: '1.1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px'
          }}
        >
          <div style={{
            width: '20px',
            height: '20px',
            border: '3px solid rgba(148, 163, 184, 0.3)',
            borderTop: '3px solid #94a3b8',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }} />
          <span>Enviando...</span>
        </button>
      )}

      <style jsx>{`
        @keyframes slideUp {
          from {
            transform: translateY(100%);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
        
        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
}
