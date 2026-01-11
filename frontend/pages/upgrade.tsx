import { useState, useMemo, useCallback } from 'react';
import { useRestaurant } from '../contexts/RestaurantContext';
import { PLAN_INFO, PlanType } from '../config/plans';
import { toast } from 'sonner';

export default function UpgradePage() {
  const { restaurant, setRestaurant } = useRestaurant();
  const [selectedPlan, setSelectedPlan] = useState<PlanType | null>(null);
  const [hoveredPlan, setHoveredPlan] = useState<PlanType | null>(null);
  
  // Login State
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');

  // ✅ Memoizar handlers para evitar re-renders
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulação de Autenticação - APENAS PARA DEMO
    // TODO: Em produção, integrar com sistema de autenticação real (JWT, OAuth, etc.)
    // IMPORTANTE: Nunca use credenciais hardcoded em produção!
    const DEMO_USER = process.env.NEXT_PUBLIC_DEMO_USER || 'demo';
    const DEMO_PASS = process.env.NEXT_PUBLIC_DEMO_PASS || 'demo123';
    
    if (loginUser.toLowerCase() === DEMO_USER && loginPass === DEMO_PASS) {
      setIsLoggedIn(true);
      toast.success('Login realizado com sucesso!');
    } else {
      toast.error('Credenciais inválidas. Tente novamente.');
    }
  };

  const handleSelectPlan = useCallback((plan: PlanType) => {
    if (restaurant && plan === restaurant.plan) {
      toast.info('Você já está neste plano');
      return;
    }
    setSelectedPlan(plan);
  }, [restaurant]);

  const handleConfirmUpgrade = useCallback(() => {
    if (!selectedPlan || !restaurant) return;

    // Criar notificação de solicitação de mudança de plano
    const planChangeRequest = {
      id: `req_${Date.now()}`,
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      currentPlan: restaurant.plan,
      requestedPlan: selectedPlan,
      requestedAt: new Date().toISOString(),
      status: 'pending', // pending, approved, rejected
      email: (restaurant as any).email || 'N/A',
    };

    // Salvar notificação no localStorage
    const existingRequests = JSON.parse(localStorage.getItem('plan_change_requests') || '[]');
    existingRequests.unshift(planChangeRequest);
    localStorage.setItem('plan_change_requests', JSON.stringify(existingRequests));
    
    // Disparar evento para atualizar o plan-manager em tempo real
    window.dispatchEvent(new Event('storage'));
    
    toast.success(`✅ Solicitação enviada! Aguarde aprovação do administrador.`);
    toast.info(`📧 Uma notificação foi enviada para o painel administrativo.`, { duration: 4000 });
    setSelectedPlan(null);
  }, [selectedPlan, restaurant]);

  // ✅ Memoizar estilos estáticos (Refatorado para melhor performance de scroll)
  // Removemos overflowX hidden inline que causava travamento em alguns mobiles
  const containerStyle = useMemo(() => ({
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #0f0f0f 0%, #1a1a1a 50%, #0f0f0f 100%)',
    padding: '60px 20px',
    color: '#fff',
  }), []);

  const headerStyle = useMemo(() => ({
    fontSize: '3rem',
    fontWeight: 'bold' as const,
    background: 'linear-gradient(135deg, #D4AF37 0%, #FFD700 50%, #D4AF37 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    marginBottom: '16px',
  }), []);

  // Render Login Screen if not authenticated
  if (!isLoggedIn) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        background: 'linear-gradient(135deg, #0f0f0f 0%, #1a1a1a 50%, #0f0f0f 100%)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Background Decorativo */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          overflow: 'hidden',
          zIndex: 0,
          pointerEvents: 'none'
        }}>
          <div style={{
            position: 'absolute',
            top: '-10%',
            left: '-10%',
            width: '50%',
            height: '50%',
            background: 'radial-gradient(circle, rgba(212, 175, 55, 0.15) 0%, transparent 70%)',
            borderRadius: '50%',
            filter: 'blur(80px)'
          }} />
          <div style={{
            position: 'absolute',
            bottom: '-10%',
            right: '-10%',
            width: '50%',
            height: '50%',
            background: 'radial-gradient(circle, rgba(212, 175, 55, 0.15) 0%, transparent 70%)',
            borderRadius: '50%',
            filter: 'blur(80px)'
          }} />
        </div>

        <div style={{
          position: 'relative',
          zIndex: 10,
          background: 'rgba(26, 26, 26, 0.85)',
          backdropFilter: 'blur(20px) saturate(180%)',
          WebkitBackdropFilter: 'blur(20px) saturate(180%)',
          padding: '40px',
          borderRadius: '20px',
          border: '1px solid rgba(212, 175, 55, 0.2)',
          width: '100%',
          maxWidth: '440px',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5), 0 0 1px rgba(212, 175, 55, 0.3)',
          animation: 'fadeIn 0.5s ease-out'
        }}>
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <div style={{
              width: '64px',
              height: '64px',
              background: 'linear-gradient(135deg, #D4AF37 0%, #FFD700 50%, #D4AF37 100%)',
              borderRadius: '16px',
              margin: '0 auto 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 24px rgba(212, 175, 55, 0.25)',
              fontSize: '28px'
            }}>
              🏮
            </div>
            <h1 style={{
              fontSize: '24px',
              fontWeight: 'bold',
              background: 'linear-gradient(135deg, #D4AF37 0%, #FFD700 50%, #D4AF37 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              marginBottom: '8px',
              letterSpacing: '-0.5px'
            }}>
              Área Administrativa
            </h1>
            <p style={{ color: '#999', fontSize: '14px', fontWeight: '400' }}>
              Gerenciamento de Planos e Assinaturas
            </p>
          </div>
          
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label style={{
                display: 'block',
                fontSize: '11px',
                fontWeight: 'bold',
                color: '#666',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                marginBottom: '8px'
              }}>
                ID do Restaurante
              </label>
              <input 
                type="text" 
                value={loginUser}
                onChange={(e) => setLoginUser(e.target.value)}
                placeholder="Ex: sakura"
                style={{
                  width: '100%',
                  padding: '14px 16px',
                  background: '#0f0f0f',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '15px',
                  outline: 'none',
                  transition: 'all 0.3s ease',
                  fontFamily: 'inherit'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#D4AF37';
                  e.target.style.boxShadow = '0 0 0 3px rgba(212, 175, 55, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>
            
            <div>
              <label style={{
                display: 'block',
                fontSize: '11px',
                fontWeight: 'bold',
                color: '#666',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                marginBottom: '8px'
              }}>
                Senha de Acesso
              </label>
              <input 
                type="password" 
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                placeholder="••••••"
                style={{
                  width: '100%',
                  padding: '14px 16px',
                  background: '#0f0f0f',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '15px',
                  outline: 'none',
                  transition: 'all 0.3s ease',
                  fontFamily: 'inherit'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#D4AF37';
                  e.target.style.boxShadow = '0 0 0 3px rgba(212, 175, 55, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>

            <button 
              type="submit"
              style={{
                width: '100%',
                background: 'linear-gradient(135deg, #D4AF37 0%, #FFD700 50%, #D4AF37 100%)',
                color: '#000',
                fontWeight: 'bold',
                fontSize: '15px',
                padding: '16px',
                borderRadius: '12px',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 16px rgba(212, 175, 55, 0.3)',
                fontFamily: 'inherit',
                letterSpacing: '0.3px'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(212, 175, 55, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 16px rgba(212, 175, 55, 0.3)';
              }}
              onMouseDown={(e) => {
                e.currentTarget.style.transform = 'scale(0.98)';
              }}
              onMouseUp={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
            >
              🔐 Acessar Painel
            </button>
          </form>
          
          <div style={{
            marginTop: '24px',
            textAlign: 'center',
            paddingTop: '20px',
            borderTop: '1px solid rgba(255, 255, 255, 0.05)'
          }}>
            <p style={{
              fontSize: '10px',
              color: '#555',
              textTransform: 'uppercase',
              letterSpacing: '1.5px',
              fontWeight: '600'
            }}>
              🔒 Ambiente Seguro • SSL Encrypted
            </p>
          </div>
        </div>

        <style jsx>{`
          @keyframes fadeIn {
            from {
              opacity: 0;
              transform: translateY(20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <h1 style={headerStyle}>
            Escolha Seu Plano
          </h1>
          <p style={{ fontSize: '1.2rem', color: '#999' }}>
            Escale seu restaurante com as ferramentas certas
          </p>

          {restaurant && (
            <div style={{
              marginTop: '20px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              padding: '8px 20px',
              background: 'rgba(255, 255, 255, 0.05)',
              borderRadius: '20px',
              fontSize: '0.9rem',
            }}>
              Plano Atual: <strong style={{ color: PLAN_INFO[restaurant.plan].color }}>
                {PLAN_INFO[restaurant.plan].name}
              </strong>
            </div>
          )}
        </div>

        {/* Pricing Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '30px',
          marginBottom: '60px',
        }}>
          {(Object.keys(PLAN_INFO) as PlanType[]).map((plan) => {
            const info = PLAN_INFO[plan];
            const isCurrentPlan = restaurant?.plan === plan;
            const isSelected = selectedPlan === plan;
            const isHovered = hoveredPlan === plan;

            return (
              <div
                key={plan}
                onClick={() => handleSelectPlan(plan)}
                onMouseEnter={() => !isCurrentPlan && setHoveredPlan(plan)}
                onMouseLeave={() => setHoveredPlan(null)}
                style={{
                  background: isSelected 
                    ? 'linear-gradient(135deg, rgba(212, 175, 55, 0.2) 0%, rgba(212, 175, 55, 0.05) 100%)'
                    : 'rgba(255, 255, 255, 0.03)',
                  // ✅ Remover backdropFilter que causa lag
                  border: isSelected 
                    ? `2px solid ${info.color}` 
                    : (isHovered ? `2px solid ${info.color}` : '1px solid rgba(255, 255, 255, 0.1)'),
                  borderRadius: '20px',
                  padding: '40px 30px',
                  cursor: isCurrentPlan ? 'default' : 'pointer',
                  // ✅ Usar will-change para otimizar transform
                  willChange: 'transform',
                  transition: 'all 0.2s ease-out',
                  transform: isSelected ? 'scale(1.05)' : (isHovered ? 'scale(1.02)' : 'scale(1)'),
                  position: 'relative',
                }}
              >
                {/* Badge */}
                {'badge' in info && info.badge && (
                  <div style={{
                    position: 'absolute',
                    top: '-12px',
                    right: '20px',
                    background: `linear-gradient(135deg, ${info.color}, ${info.color}dd)`,
                    color: plan === 'STARTER' ? '#000' : '#fff',
                    padding: '6px 16px',
                    borderRadius: '20px',
                    fontSize: '0.75rem',
                    fontWeight: 'bold',
                    boxShadow: `0 4px 12px ${info.color}40`,
                  }}>
                    {info.badge}
                  </div>
                )}

                {isCurrentPlan && (
                  <div style={{
                    position: 'absolute',
                    top: '-12px',
                    left: '20px',
                    background: 'rgba(34, 197, 94, 0.2)',
                    border: '1px solid #22C55E',
                    color: '#22C55E',
                    padding: '6px 16px',
                    borderRadius: '20px',
                    fontSize: '0.75rem',
                    fontWeight: 'bold',
                  }}>
                    ✓ Plano Ativo
                  </div>
                )}

                {/* Plan Name */}
                <h2 style={{
                  fontSize: '2rem',
                  fontWeight: 'bold',
                  color: info.color,
                  marginBottom: '8px',
                }}>
                  {info.name}
                </h2>

                <p style={{ color: '#999', fontSize: '0.9rem', marginBottom: '20px' }}>
                  {info.description}
                </p>

                {/* Tagline matador para Enterprise */}
                {plan === 'ENTERPRISE' && (
                  <div style={{
                    background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.15), rgba(139, 92, 246, 0.05))',
                    border: '1px solid rgba(139, 92, 246, 0.3)',
                    borderRadius: '10px',
                    padding: '12px 16px',
                    marginBottom: '20px',
                    textAlign: 'center'
                  }}>
                    <div style={{ 
                      fontSize: '0.85rem', 
                      color: '#fff',
                      fontWeight: 600,
                      letterSpacing: '0.5px'
                    }}>
                      ⚡ IA Ilimitada • BI Completo • White Label
                    </div>
                  </div>
                )}

                {/* Price */}
                <div style={{ marginBottom: '30px' }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                    <span style={{
                      fontSize: '3rem',
                      fontWeight: 'bold',
                      color: '#fff',
                    }}>
                      {info.price}
                    </span>
                    <span style={{ color: '#999', fontSize: '1rem' }}>
                      {info.period}
                    </span>
                  </div>
                </div>

                {/* Features */}
                <ul style={{
                  listStyle: 'none',
                  padding: 0,
                  margin: 0,
                  marginBottom: '30px',
                }}>
                  {info.highlights.map((feature, idx) => {
                    // Destacar features matadoras do Enterprise (primeiras 4)
                    const isKeyFeature = plan === 'ENTERPRISE' && idx < 4;
                    
                    return (
                      <li
                        key={idx}
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '12px',
                          marginBottom: '12px',
                          fontSize: '0.9rem',
                          lineHeight: '1.5',
                        }}
                      >
                        <span style={{ 
                          color: info.color, 
                          fontSize: isKeyFeature ? '1.4rem' : '1.2rem',
                          flexShrink: 0
                        }}>
                          ✓
                        </span>
                        <span style={{ 
                          color: isKeyFeature ? '#fff' : '#ccc',
                          fontWeight: isKeyFeature ? 700 : 400,
                          fontSize: isKeyFeature ? '0.95rem' : '0.9rem'
                        }}>
                          {feature}
                        </span>
                      </li>
                    );
                  })}
                </ul>

                {/* CTA Button */}
                {!isCurrentPlan && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectPlan(plan);
                    }}
                    className="upgrade-cta-button"
                    style={{
                      width: '100%',
                      padding: '14px',
                      fontSize: '1rem',
                      fontWeight: 'bold',
                      borderRadius: '12px',
                      border: 'none',
                      background: isSelected 
                        ? `linear-gradient(135deg, ${info.color}, ${info.color}dd)`
                        : `${info.color}30`,
                      color: isSelected ? (plan === 'STARTER' ? '#000' : '#fff') : info.color,
                      cursor: 'pointer',
                      // ✅ CSS transitions são mais performáticas que JS
                      transition: 'all 0.2s ease-out',
                      willChange: 'transform',
                    }}
                  >
                    {isSelected ? '✓ Selecionado' : 'Selecionar Plano'}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Confirm Button */}
        {selectedPlan && (
          <div style={{
            position: 'fixed',
            bottom: '30px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1000,
            // ✅ Usar will-change para fixed elements
            willChange: 'transform',
          }}>
            <div style={{
              background: 'rgba(0, 0, 0, 0.95)',
              // ✅ Remover blur pesado
              padding: '20px 40px',
              borderRadius: '20px',
              border: '1px solid rgba(212, 175, 55, 0.3)',
              display: 'flex',
              alignItems: 'center',
              gap: '20px',
              boxShadow: '0 10px 40px rgba(0, 0, 0, 0.5)',
            }}>
              <div>
                <div style={{ fontSize: '0.85rem', color: '#999', marginBottom: '4px' }}>
                  Upgrade para:
                </div>
                <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: PLAN_INFO[selectedPlan].color }}>
                  {PLAN_INFO[selectedPlan].name} - {PLAN_INFO[selectedPlan].price}/mês
                </div>
              </div>

              <button
                onClick={handleConfirmUpgrade}
                className="confirm-upgrade-button"
                style={{
                  padding: '12px 30px',
                  fontSize: '1rem',
                  fontWeight: 'bold',
                  borderRadius: '12px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #D4AF37, #FFD700)',
                  color: '#000',
                  cursor: 'pointer',
                  transition: 'transform 0.2s ease-out',
                  willChange: 'transform',
                }}
              >
                Confirmar Upgrade
              </button>

              <button
                onClick={() => setSelectedPlan(null)}
                style={{
                  padding: '12px 20px',
                  fontSize: '0.9rem',
                  borderRadius: '12px',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  background: 'transparent',
                  color: '#999',
                  cursor: 'pointer',
                }}
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        {/* FAQ / Info */}
        <div style={{
          marginTop: '80px',
          background: 'rgba(59, 130, 246, 0.05)',
          borderLeft: '4px solid #60A5FA',
          borderRadius: '12px',
          padding: '30px',
        }}>
          <h3 style={{ fontSize: '1.5rem', marginBottom: '20px', color: '#60A5FA' }}>
            ℹ️ Como funciona?
          </h3>
          <ul style={{ 
            listStyle: 'none', 
            padding: 0,
            margin: 0,
            fontSize: '0.95rem',
            lineHeight: '2',
            color: '#93C5FD',
          }}>
            <li>✓ <strong>Upgrade Instantâneo:</strong> Funcionalidades liberadas imediatamente após upgrade</li>
            <li>✓ <strong>Sem Contrato:</strong> Cancele ou faça downgrade quando quiser</li>
            <li>✓ <strong>Teste Grátis:</strong> 14 dias de teste gratuito em todos os planos</li>
            <li>✓ <strong>Suporte Dedicado:</strong> Ajudamos na migração e configuração</li>
            <li>✓ <strong>Sem Taxa de Setup:</strong> Apenas o valor mensal, sem cobranças ocultas</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
