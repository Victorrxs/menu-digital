import { useState, useEffect, useMemo, useCallback } from 'react';
import { useRestaurant } from '../../contexts/RestaurantContext';
import { PLAN_INFO, PLAN_FEATURES, PlanType } from '../../config/plans';
import { toast } from 'sonner';

interface RestaurantData {
  id: string;
  name: string;
  slug: string;
  plan: PlanType;
  planStartedAt: string;
  email?: string;
  phone?: string;
}

export default function PlanManager() {
  const { restaurant, setRestaurant } = useRestaurant();
  const [restaurants, setRestaurants] = useState<RestaurantData[]>([]);
  const [newRestaurant, setNewRestaurant] = useState({
    name: '',
    slug: '',
    email: '',
    phone: '',
    plan: 'STARTER' as PlanType,
  });

  // ✅ FIX: Memoizar função para prevenir re-renders
  const loadRestaurants = useCallback(() => {
    try {
      const stored = localStorage.getItem('all_restaurants');
      if (stored) {
        const parsed = JSON.parse(stored);
        setRestaurants(parsed);
      } else {
        // Criar exemplos apenas se não existir
        const examples: RestaurantData[] = [
          {
            id: '1',
            name: 'Sakura Sushi Bar',
            slug: 'sakura',
            plan: 'STARTER',
            planStartedAt: new Date().toISOString(),
            email: 'contato@sakura.com',
            phone: '(11) 99999-9999',
          },
          {
            id: '2',
            name: 'Tokyo Fusion',
            slug: 'tokyo',
            plan: 'PRO',
            planStartedAt: new Date().toISOString(),
            email: 'contato@tokyo.com',
          },
          {
            id: '3',
            name: 'Yamato Premium',
            slug: 'yamato',
            plan: 'ENTERPRISE',
            planStartedAt: new Date().toISOString(),
            email: 'vip@yamato.com',
          },
        ];
        setRestaurants(examples);
        localStorage.setItem('all_restaurants', JSON.stringify(examples));
      }
    } catch (err) {
      console.error('Erro ao carregar restaurantes:', err);
      toast.error('Erro ao carregar dados');
    }
  }, []);

  // ✅ FIX: useEffect com dependência correta
  useEffect(() => {
    loadRestaurants();
  }, [loadRestaurants]);

  // ✅ FIX: Memoizar handlers
  const handleChangePlan = useCallback((restaurantId: string, newPlan: PlanType) => {
    const updated = restaurants.map(r => 
      r.id === restaurantId 
        ? { ...r, plan: newPlan, planStartedAt: new Date().toISOString() }
        : r
    );
    
    setRestaurants(updated);
    localStorage.setItem('all_restaurants', JSON.stringify(updated));
    
    // Se for o restaurante atual, atualizar também
    if (restaurant?.id === restaurantId) {
      const updatedCurrent = updated.find(r => r.id === restaurantId);
      if (updatedCurrent) {
        setRestaurant(updatedCurrent);
        localStorage.setItem('current_restaurant', JSON.stringify(updatedCurrent));
      }
    }
    
    toast.success(`Plano alterado para ${PLAN_INFO[newPlan].name}`);
  }, [restaurants, restaurant, setRestaurant]);

  const handleAddRestaurant = useCallback(() => {
    if (!newRestaurant.name || !newRestaurant.slug) {
      toast.error('Preencha nome e slug');
      return;
    }

    const restaurant: RestaurantData = {
      id: Date.now().toString(),
      ...newRestaurant,
      planStartedAt: new Date().toISOString(),
    };

    const updated = [...restaurants, restaurant];
    setRestaurants(updated);
    localStorage.setItem('all_restaurants', JSON.stringify(updated));
    
    setNewRestaurant({
      name: '',
      slug: '',
      email: '',
      phone: '',
      plan: 'STARTER',
    });
    
    toast.success('Restaurante criado!');
  }, [newRestaurant, restaurants]);

  const handleDeleteRestaurant = useCallback((id: string) => {
    if (!confirm('Tem certeza que deseja deletar este restaurante?')) return;
    
    const updated = restaurants.filter(r => r.id !== id);
    setRestaurants(updated);
    localStorage.setItem('all_restaurants', JSON.stringify(updated));
    toast.success('Restaurante removido');
  }, [restaurants]);

  const handleSetAsCurrent = useCallback((restaurant: RestaurantData) => {
    setRestaurant(restaurant);
    localStorage.setItem('current_restaurant', JSON.stringify(restaurant));
    toast.success(`Agora usando: ${restaurant.name}`);
  }, [setRestaurant]);

  // ✅ FIX: Memoizar estilos inline
  const containerStyle = useMemo(() => ({
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #0f0f0f 0%, #1a1a1a 50%, #0f0f0f 100%)',
    padding: '40px 20px',
    color: '#fff',
  }), []);

  const headerStyle = useMemo(() => ({
    fontSize: '2.5rem',
    fontWeight: 'bold' as const,
    background: 'linear-gradient(135deg, #D4AF37 0%, #FFD700 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    marginBottom: '10px',
  }), []);

  return (
    <div style={containerStyle}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '40px' }}>
          <h1 style={headerStyle}>
            🏢 Gerenciamento de Planos
          </h1>
          <p style={{ color: '#999', fontSize: '1rem' }}>
            Controle total sobre quais restaurantes têm acesso a quais funcionalidades
          </p>
        </div>

        {/* Restaurante Atual */}
        {restaurant && (
          <div style={{
            background: 'rgba(212, 175, 55, 0.1)',
            border: '2px solid #D4AF37',
            borderRadius: '15px',
            padding: '20px',
            marginBottom: '40px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <div>
              <div style={{ fontSize: '0.85rem', color: '#999', marginBottom: '5px' }}>
                Restaurante Atual:
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#D4AF37' }}>
                {restaurant.name}
              </div>
              <div style={{ fontSize: '0.9rem', color: '#ccc', marginTop: '5px' }}>
                Plano: <strong>{restaurant.plan}</strong>
              </div>
            </div>
            <a
              href="/upgrade"
              style={{
                padding: '12px 24px',
                background: 'linear-gradient(135deg, #D4AF37, #FFD700)',
                color: '#000',
                borderRadius: '10px',
                textDecoration: 'none',
                fontWeight: 'bold',
                transition: 'transform 0.2s',
              }}
            >
              Alterar Plano
            </a>
          </div>
        )}

        {/* Adicionar Novo Restaurante */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.05)',
          backdropFilter: 'blur(10px)',
          borderRadius: '20px',
          padding: '30px',
          marginBottom: '40px',
          border: '1px solid rgba(212, 175, 55, 0.2)',
        }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '20px' }}>➕ Adicionar Restaurante</h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
            <input
              type="text"
              placeholder="Nome do Restaurante"
              value={newRestaurant.name}
              onChange={(e) => setNewRestaurant({...newRestaurant, name: e.target.value})}
              style={{
                padding: '12px',
                borderRadius: '8px',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                background: 'rgba(0, 0, 0, 0.3)',
                color: '#fff',
                fontSize: '0.95rem',
              }}
            />
            
            <input
              type="text"
              placeholder="Slug (ex: sakura)"
              value={newRestaurant.slug}
              onChange={(e) => setNewRestaurant({...newRestaurant, slug: e.target.value})}
              style={{
                padding: '12px',
                borderRadius: '8px',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                background: 'rgba(0, 0, 0, 0.3)',
                color: '#fff',
                fontSize: '0.95rem',
              }}
            />
            
            <input
              type="email"
              placeholder="Email (opcional)"
              value={newRestaurant.email}
              onChange={(e) => setNewRestaurant({...newRestaurant, email: e.target.value})}
              style={{
                padding: '12px',
                borderRadius: '8px',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                background: 'rgba(0, 0, 0, 0.3)',
                color: '#fff',
                fontSize: '0.95rem',
              }}
            />
            
            <select
              value={newRestaurant.plan}
              onChange={(e) => setNewRestaurant({...newRestaurant, plan: e.target.value as PlanType})}
              style={{
                padding: '12px',
                borderRadius: '8px',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                background: 'rgba(0, 0, 0, 0.3)',
                color: '#fff',
                fontSize: '0.95rem',
                cursor: 'pointer',
              }}
            >
              <option value="STARTER">🌱 Starter</option>
              <option value="PRO">🚀 Pro</option>
              <option value="ENTERPRISE">👑 Enterprise</option>
            </select>
            
            <button
              onClick={handleAddRestaurant}
              style={{
                padding: '12px',
                borderRadius: '8px',
                border: 'none',
                background: 'linear-gradient(135deg, #22C55E, #16A34A)',
                color: '#fff',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'transform 0.2s',
              }}
            >
              Adicionar
            </button>
          </div>
        </div>

        {/* Lista de Restaurantes */}
        <div>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '20px' }}>📋 Todos os Restaurantes</h2>
          
          {/* ✅ FIX: Verificar se há restaurantes antes de renderizar */}
          {restaurants.length === 0 ? (
            <div style={{
              padding: '40px',
              textAlign: 'center',
              color: '#999',
              background: 'rgba(255, 255, 255, 0.05)',
              borderRadius: '15px',
            }}>
              Nenhum restaurante cadastrado. Adicione um acima.
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '20px' }}>
              {restaurants.map((r) => {
                const planInfo = PLAN_INFO[r.plan];
                const features = PLAN_FEATURES[r.plan];
                
                return (
                  <div
                    key={r.id}
                    style={{
                      background: 'rgba(255, 255, 255, 0.05)',
                      backdropFilter: 'blur(10px)',
                      borderRadius: '15px',
                      padding: '25px',
                      border: `1px solid ${planInfo.color}40`,
                      position: 'relative',
                    }}
                  >
                    {/* Header */}
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'flex-start',
                      marginBottom: '20px',
                    }}>
                      <div style={{ flex: 1 }}>
                        <h3 style={{ 
                          fontSize: '1.5rem', 
                          fontWeight: 'bold',
                          marginBottom: '8px',
                          color: '#fff',
                        }}>
                          {r.name}
                        </h3>
                        <div style={{ color: '#999', fontSize: '0.9rem', marginBottom: '5px' }}>
                          🔗 /{r.slug}
                        </div>
                        {r.email && (
                          <div style={{ color: '#999', fontSize: '0.85rem' }}>
                            📧 {r.email}
                          </div>
                        )}
                        {r.phone && (
                          <div style={{ color: '#999', fontSize: '0.85rem' }}>
                            📱 {r.phone}
                          </div>
                        )}
                      </div>

                      {/* Plan Selector */}
                      <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        <select
                          value={r.plan}
                          onChange={(e) => handleChangePlan(r.id, e.target.value as PlanType)}
                          style={{
                            padding: '10px 16px',
                            borderRadius: '8px',
                            border: `2px solid ${planInfo.color}`,
                            background: `${planInfo.color}20`,
                            color: planInfo.color,
                            fontSize: '0.9rem',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                          }}
                        >
                          <option value="STARTER">🌱 Starter</option>
                          <option value="PRO">🚀 Pro</option>
                          <option value="ENTERPRISE">👑 Enterprise</option>
                        </select>

                        <button
                          onClick={() => handleSetAsCurrent(r)}
                          style={{
                            padding: '10px 16px',
                            borderRadius: '8px',
                            border: '1px solid rgba(255, 255, 255, 0.2)',
                            background: 'rgba(59, 130, 246, 0.2)',
                            color: '#60A5FA',
                            fontSize: '0.85rem',
                            fontWeight: '600',
                            cursor: 'pointer',
                          }}
                          title="Usar este restaurante"
                        >
                          🎯 Usar
                        </button>

                        <button
                          onClick={() => handleDeleteRestaurant(r.id)}
                          style={{
                            padding: '10px 16px',
                            borderRadius: '8px',
                            border: '1px solid rgba(239, 68, 68, 0.3)',
                            background: 'rgba(239, 68, 68, 0.1)',
                            color: '#EF4444',
                            fontSize: '0.85rem',
                            cursor: 'pointer',
                          }}
                          title="Deletar"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>

                    {/* Features Summary */}
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                      gap: '15px',
                      marginTop: '20px',
                      padding: '20px',
                      background: 'rgba(0, 0, 0, 0.2)',
                      borderRadius: '10px',
                    }}>
                      <div>
                        <div style={{ fontSize: '0.75rem', color: '#999', marginBottom: '4px' }}>
                          Limites:
                        </div>
                        <div style={{ fontSize: '0.9rem', color: '#fff' }}>
                          📦 {features.max_products} produtos<br/>
                          🍽️ {features.max_tables} mesas<br/>
                          📝 {features.max_orders_per_day === 999999 ? '∞' : features.max_orders_per_day} pedidos/dia
                        </div>
                      </div>

                      <div>
                        <div style={{ fontSize: '0.75rem', color: '#999', marginBottom: '4px' }}>
                          Features:
                        </div>
                        <div style={{ fontSize: '0.85rem', color: '#ccc', lineHeight: '1.8' }}>
                          {features.kds_enabled && '✓ Tela de Cozinha\n'}
                          {features.ai_description && '✓ IA Descrições\n'}
                          {features.upsell_logic && '✓ Upsell Inteligente\n'}
                          {features.analytics_dashboard && '✓ Analytics\n'}
                          {features.offline_mode && '✓ Modo Offline\n'}
                          {!features.kds_enabled && !features.ai_description && '• Apenas básico'}
                        </div>
                      </div>

                      <div>
                        <div style={{ fontSize: '0.75rem', color: '#999', marginBottom: '4px' }}>
                          Preço:
                        </div>
                        <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: planInfo.color }}>
                          {planInfo.price}{planInfo.period}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Legend */}
        <div style={{
          marginTop: '60px',
          background: 'rgba(59, 130, 246, 0.05)',
          borderLeft: '4px solid #60A5FA',
          borderRadius: '10px',
          padding: '20px',
        }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '15px', color: '#60A5FA' }}>
            ℹ️ Como usar este painel
          </h3>
          <ul style={{ 
            listStyle: 'none', 
            padding: 0,
            fontSize: '0.9rem',
            lineHeight: '2',
            color: '#93C5FD',
          }}>
            <li>🎯 <strong>Usar:</strong> Define qual restaurante está ativo no sistema</li>
            <li>📝 <strong>Alterar Plano:</strong> Muda instantaneamente as permissões</li>
            <li>➕ <strong>Adicionar:</strong> Cria novo restaurante com plano inicial</li>
            <li>🗑️ <strong>Deletar:</strong> Remove restaurante do sistema</li>
            <li>💡 <strong>Dica:</strong> As mudanças são aplicadas em tempo real</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
