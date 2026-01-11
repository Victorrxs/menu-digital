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

interface PlanChangeRequest {
  id: string;
  restaurantId: string;
  restaurantName: string;
  currentPlan: PlanType;
  requestedPlan: PlanType;
  requestedAt: string;
  status: 'pending' | 'approved' | 'rejected';
  email: string;
}

type ViewMode = 'grid' | 'list';
type FilterPlan = 'ALL' | PlanType;

export default function PlanManager() {
  const { restaurant, setRestaurant } = useRestaurant();
  const [restaurants, setRestaurants] = useState<RestaurantData[]>([]);
  const [planRequests, setPlanRequests] = useState<PlanChangeRequest[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [filterPlan, setFilterPlan] = useState<FilterPlan>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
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

  const loadPlanRequests = useCallback(() => {
    try {
      const stored = localStorage.getItem('plan_change_requests');
      if (stored) {
        const parsed = JSON.parse(stored);
        setPlanRequests(parsed);
      }
    } catch (err) {
      console.error('Erro ao carregar solicitações:', err);
    }
  }, []);

  // ✅ FIX: useEffect com dependência correta
  useEffect(() => {
    loadRestaurants();
    loadPlanRequests();

    // Listener para atualizar notificações em tempo real
    const handleStorageChange = () => {
      loadPlanRequests();
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [loadRestaurants, loadPlanRequests]);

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
  }, [restaurants, restaurant]); // setRestaurant é estável (React garante)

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
  }, []); // setRestaurant é estável (React garante)

  const handleApproveRequest = useCallback((requestId: string) => {
    const request = planRequests.find(r => r.id === requestId);
    if (!request) return;

    // Atualizar o plano do restaurante
    const updated = restaurants.map(r => 
      r.id === request.restaurantId 
        ? { ...r, plan: request.requestedPlan, planStartedAt: new Date().toISOString() }
        : r
    );
    
    setRestaurants(updated);
    localStorage.setItem('all_restaurants', JSON.stringify(updated));
    
    // Se for o restaurante atual, atualizar também
    if (restaurant?.id === request.restaurantId) {
      const updatedCurrent = updated.find(r => r.id === request.restaurantId);
      if (updatedCurrent) {
        setRestaurant(updatedCurrent);
        localStorage.setItem('current_restaurant', JSON.stringify(updatedCurrent));
      }
    }

    // Marcar solicitação como aprovada
    const updatedRequests = planRequests.map(r => 
      r.id === requestId ? { ...r, status: 'approved' as const } : r
    );
    setPlanRequests(updatedRequests);
    localStorage.setItem('plan_change_requests', JSON.stringify(updatedRequests));
    
    toast.success(`✅ Plano de "${request.restaurantName}" alterado para ${PLAN_INFO[request.requestedPlan].name}!`);
  }, [planRequests, restaurants, restaurant, setRestaurant]);

  const handleRejectRequest = useCallback((requestId: string) => {
    const request = planRequests.find(r => r.id === requestId);
    if (!request) return;

    const updatedRequests = planRequests.map(r => 
      r.id === requestId ? { ...r, status: 'rejected' as const } : r
    );
    setPlanRequests(updatedRequests);
    localStorage.setItem('plan_change_requests', JSON.stringify(updatedRequests));
    
    toast.info(`Solicitação de "${request.restaurantName}" foi rejeitada.`);
  }, [planRequests]);

  // Estatísticas
  const stats = useMemo(() => {
    const total = restaurants.length;
    const byPlan = {
      STARTER: restaurants.filter(r => r.plan === 'STARTER').length,
      PRO: restaurants.filter(r => r.plan === 'PRO').length,
      ENTERPRISE: restaurants.filter(r => r.plan === 'ENTERPRISE').length,
    };
    const pendingRequests = planRequests.filter(r => r.status === 'pending').length;
    
    return { total, byPlan, pendingRequests };
  }, [restaurants, planRequests]);

  // Filtrar e buscar restaurantes
  const filteredRestaurants = useMemo(() => {
    let filtered = restaurants;
    
    // Filtro por plano
    if (filterPlan !== 'ALL') {
      filtered = filtered.filter(r => r.plan === filterPlan);
    }
    
    // Busca
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(r => 
        r.name.toLowerCase().includes(query) ||
        r.slug.toLowerCase().includes(query) ||
        r.email?.toLowerCase().includes(query)
      );
    }
    
    return filtered;
  }, [restaurants, filterPlan, searchQuery]);

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f0f0f 0%, #1a1a1a 50%, #0f0f0f 100%)',
      color: '#fff',
    }}>
      {/* Header Fixo */}
      <div style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        background: 'rgba(15, 15, 15, 0.95)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(212, 175, 55, 0.2)',
        boxShadow: '0 4px 24px rgba(0, 0, 0, 0.5)',
      }}>
        <div style={{ maxWidth: '1600px', margin: '0 auto', padding: '20px 24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <h1 style={{
                fontSize: '2rem',
                fontWeight: 'bold',
                background: 'linear-gradient(135deg, #D4AF37 0%, #FFD700 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                marginBottom: '4px',
                letterSpacing: '-0.5px',
              }}>
                🏢 Gerenciador de Planos
              </h1>
              <p style={{ color: '#999', fontSize: '0.9rem' }}>
                Controle total • {stats.total} restaurante{stats.total !== 1 ? 's' : ''}
              </p>
            </div>
            
            <button
              onClick={() => setShowAddModal(true)}
              style={{
                padding: '12px 24px',
                background: 'linear-gradient(135deg, #D4AF37, #FFD700)',
                color: '#000',
                border: 'none',
                borderRadius: '10px',
                fontWeight: 'bold',
                cursor: 'pointer',
                fontSize: '0.95rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.2s ease',
                boxShadow: '0 4px 16px rgba(212, 175, 55, 0.3)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 6px 20px rgba(212, 175, 55, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 16px rgba(212, 175, 55, 0.3)';
              }}
            >
              <span style={{ fontSize: '1.2rem' }}>+</span>
              Novo Restaurante
            </button>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: '1600px', margin: '0 auto', padding: '24px' }}>
        {/* Dashboard de Estatísticas */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '16px',
          marginBottom: '32px',
        }}>
          {/* Total */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.15), rgba(59, 130, 246, 0.05))',
            border: '1px solid rgba(59, 130, 246, 0.3)',
            borderRadius: '16px',
            padding: '24px',
            position: 'relative',
            overflow: 'hidden',
          }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>📊</div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#60A5FA', marginBottom: '4px' }}>
              {stats.total}
            </div>
            <div style={{ fontSize: '0.9rem', color: '#93C5FD' }}>
              Total de Restaurantes
            </div>
          </div>

          {/* Starter */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.15), rgba(34, 197, 94, 0.05))',
            border: '1px solid rgba(34, 197, 94, 0.3)',
            borderRadius: '16px',
            padding: '24px',
          }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>🌱</div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#22C55E', marginBottom: '4px' }}>
              {stats.byPlan.STARTER}
            </div>
            <div style={{ fontSize: '0.9rem', color: '#4ADE80' }}>
              Plano Starter
            </div>
          </div>

          {/* Pro */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.15), rgba(168, 85, 247, 0.05))',
            border: '1px solid rgba(168, 85, 247, 0.3)',
            borderRadius: '16px',
            padding: '24px',
          }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>🚀</div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#A855F7', marginBottom: '4px' }}>
              {stats.byPlan.PRO}
            </div>
            <div style={{ fontSize: '0.9rem', color: '#C084FC' }}>
              Plano Pro
            </div>
          </div>

          {/* Enterprise */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(234, 179, 8, 0.15), rgba(234, 179, 8, 0.05))',
            border: '1px solid rgba(234, 179, 8, 0.3)',
            borderRadius: '16px',
            padding: '24px',
          }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>👑</div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#EAB308', marginBottom: '4px' }}>
              {stats.byPlan.ENTERPRISE}
            </div>
            <div style={{ fontSize: '0.9rem', color: '#FDE047' }}>
              Plano Enterprise
            </div>
          </div>

          {/* Solicitações Pendentes */}
          {stats.pendingRequests > 0 && (
            <div style={{
              background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.15), rgba(239, 68, 68, 0.05))',
              border: '2px solid rgba(239, 68, 68, 0.5)',
              borderRadius: '16px',
              padding: '24px',
              animation: 'pulse 2s ease-in-out infinite',
              cursor: 'pointer',
            }}
            onClick={() => {
              const element = document.getElementById('notifications-section');
              element?.scrollIntoView({ behavior: 'smooth' });
            }}
            >
              <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>🔔</div>
              <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#EF4444', marginBottom: '4px' }}>
                {stats.pendingRequests}
              </div>
              <div style={{ fontSize: '0.9rem', color: '#FCA5A5' }}>
                Solicitações Pendentes
              </div>
            </div>
          )}
        </div>

        {/* Notificações de Solicitações Pendentes */}
        {planRequests.filter(r => r.status === 'pending').length > 0 && (
          <div style={{
            background: 'linear-gradient(135deg, rgba(234, 179, 8, 0.15) 0%, rgba(234, 179, 8, 0.05) 100%)',
            border: '2px solid #EAB308',
            borderRadius: '16px',
            padding: '24px',
            marginBottom: '32px',
            boxShadow: '0 8px 24px rgba(234, 179, 8, 0.2)',
            animation: 'pulse 2s ease-in-out infinite'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
              <span style={{ fontSize: '2rem' }}>🔔</span>
              <div>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#EAB308', marginBottom: '4px' }}>
                  Novas Solicitações de Mudança de Plano
                </h2>
                <p style={{ color: '#FDE047', fontSize: '0.9rem' }}>
                  {planRequests.filter(r => r.status === 'pending').length} solicitação(ões) aguardando aprovação
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {planRequests
                .filter(r => r.status === 'pending')
                .map(request => {
                  const currentPlanInfo = PLAN_INFO[request.currentPlan];
                  const requestedPlanInfo = PLAN_INFO[request.requestedPlan];
                  
                  return (
                    <div
                      key={request.id}
                      style={{
                        background: 'rgba(0, 0, 0, 0.4)',
                        backdropFilter: 'blur(10px)',
                        borderRadius: '12px',
                        padding: '20px',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '20px',
                        flexWrap: 'wrap',
                        transition: 'all 0.3s ease',
                      }}
                    >
                      <div style={{ flex: 1, minWidth: '280px' }}>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#fff', marginBottom: '8px' }}>
                          {request.restaurantName}
                        </h3>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                          <span style={{
                            padding: '4px 12px',
                            background: `${currentPlanInfo.color}20`,
                            color: currentPlanInfo.color,
                            borderRadius: '6px',
                            fontSize: '0.85rem',
                            fontWeight: 'bold',
                          }}>
                            {currentPlanInfo.name}
                          </span>
                          <span style={{ color: '#999', fontSize: '1.2rem' }}>→</span>
                          <span style={{
                            padding: '4px 12px',
                            background: `${requestedPlanInfo.color}40`,
                            color: requestedPlanInfo.color,
                            borderRadius: '6px',
                            fontSize: '0.85rem',
                            fontWeight: 'bold',
                          }}>
                            {requestedPlanInfo.name}
                          </span>
                        </div>
                        <div style={{ color: '#999', fontSize: '0.85rem' }}>
                          📧 {request.email} • 🕐 {new Date(request.requestedAt).toLocaleString('pt-BR')}
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '12px' }}>
                        <button
                          onClick={() => handleApproveRequest(request.id)}
                          style={{
                            padding: '12px 24px',
                            background: 'linear-gradient(135deg, #22C55E, #16A34A)',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '10px',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                            fontSize: '0.9rem',
                            boxShadow: '0 4px 12px rgba(34, 197, 94, 0.3)',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'translateY(-2px)';
                            e.currentTarget.style.boxShadow = '0 6px 16px rgba(34, 197, 94, 0.4)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = '0 4px 12px rgba(34, 197, 94, 0.3)';
                          }}
                        >
                          ✓ Aprovar
                        </button>
                        <button
                          onClick={() => handleRejectRequest(request.id)}
                          style={{
                            padding: '12px 24px',
                            background: 'linear-gradient(135deg, #EF4444, #DC2626)',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '10px',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                            fontSize: '0.9rem',
                            boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'translateY(-2px)';
                            e.currentTarget.style.boxShadow = '0 6px 16px rgba(239, 68, 68, 0.4)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = '0 4px 12px rgba(239, 68, 68, 0.3)';
                          }}
                        >
                          ✕ Rejeitar
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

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
            <div style={{ 
              display: 'grid', 
              gap: '20px',
              // Otimização: limitar altura e adicionar scroll virtual
              maxHeight: '800px',
              overflowY: 'auto',
              paddingRight: '10px',
            }}>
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
                      // Otimização: GPU acceleration
                      transform: 'translateZ(0)',
                      willChange: 'transform',
                      transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px) translateZ(0)';
                      e.currentTarget.style.boxShadow = `0 8px 24px ${planInfo.color}30`;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0) translateZ(0)';
                      e.currentTarget.style.boxShadow = 'none';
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
            <li>🔔 <strong>Notificações:</strong> Receba e aprove solicitações de mudança de plano em tempo real</li>
            <li>🎯 <strong>Usar:</strong> Define qual restaurante está ativo no sistema</li>
            <li>📝 <strong>Alterar Plano:</strong> Muda instantaneamente as permissões</li>
            <li>➕ <strong>Adicionar:</strong> Cria novo restaurante com plano inicial</li>
            <li>🗑️ <strong>Deletar:</strong> Remove restaurante do sistema</li>
            <li>💡 <strong>Dica:</strong> As mudanças são aplicadas em tempo real</li>
          </ul>
        </div>
      </div>

      {/* CSS Global para Animações e Performance */}
      <style jsx global>{`
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
          }
          50% {
            opacity: 0.95;
            transform: scale(1.01);
          }
        }

        /* Otimizações de Performance */
        * {
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }

        /* Scroll customizado */
        ::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }

        ::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }

        ::-webkit-scrollbar-thumb {
          background: rgba(212, 175, 55, 0.5);
          border-radius: 10px;
          transition: background 0.2s ease;
        }

        ::-webkit-scrollbar-thumb:hover {
          background: rgba(212, 175, 55, 0.7);
        }

        /* Remover animações pesadas em dispositivos de baixa performance */
        @media (prefers-reduced-motion: reduce) {
          * {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }

        /* Melhorar scroll em mobile */
        body {
          -webkit-overflow-scrolling: touch;
          overscroll-behavior-y: contain;
        }

        /* Otimizar renderização de gradientes */
        [style*="linear-gradient"] {
          will-change: auto;
        }

        /* Desabilitar backdrop-filter em baixa performance */
        @media (prefers-reduced-motion: reduce) {
          [style*="backdrop-filter"],
          [style*="backdropFilter"] {
            backdrop-filter: none !important;
          }
        }
      `}</style>
    </div>
  );
}
