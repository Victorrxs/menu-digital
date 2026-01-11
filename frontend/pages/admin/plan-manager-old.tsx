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
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingRestaurant, setEditingRestaurant] = useState<RestaurantData | null>(null);
  const [newRestaurant, setNewRestaurant] = useState({
    name: '',
    slug: '',
    email: '',
    phone: '',
    plan: 'STARTER' as PlanType,
  });

  const loadRestaurants = useCallback(() => {
    try {
      const stored = localStorage.getItem('all_restaurants');
      if (stored) {
        setRestaurants(JSON.parse(stored));
      } else {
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
        setPlanRequests(JSON.parse(stored));
      }
    } catch (err) {
      console.error('Erro ao carregar solicitações:', err);
    }
  }, []);

  useEffect(() => {
    loadRestaurants();
    loadPlanRequests();

    const handleStorageChange = () => {
      loadPlanRequests();
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [loadRestaurants, loadPlanRequests]);

  const handleChangePlan = useCallback((restaurantId: string, newPlan: PlanType) => {
    const updated = restaurants.map(r => 
      r.id === restaurantId 
        ? { ...r, plan: newPlan, planStartedAt: new Date().toISOString() }
        : r
    );
    
    setRestaurants(updated);
    localStorage.setItem('all_restaurants', JSON.stringify(updated));
    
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
    setShowAddModal(false);
    
    toast.success('Restaurante criado!');
  }, [newRestaurant, restaurants]);

  const handleOpenEdit = useCallback((restaurant: RestaurantData) => {
    setEditingRestaurant(restaurant);
    setShowEditModal(true);
  }, []);

  const handleUpdateRestaurant = useCallback(() => {
    if (!editingRestaurant?.name || !editingRestaurant?.slug) {
      toast.error('Preencha nome e slug');
      return;
    }

    const updated = restaurants.map(r => 
      r.id === editingRestaurant.id ? editingRestaurant : r
    );
    
    setRestaurants(updated);
    localStorage.setItem('all_restaurants', JSON.stringify(updated));
    
    // Se for o restaurante atual, atualizar também
    if (restaurant?.id === editingRestaurant.id) {
      setRestaurant(editingRestaurant);
      localStorage.setItem('current_restaurant', JSON.stringify(editingRestaurant));
    }
    
    setShowEditModal(false);
    setEditingRestaurant(null);
    
    toast.success('Restaurante atualizado!');
  }, [editingRestaurant, restaurants, restaurant, setRestaurant]);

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

  const handleApproveRequest = useCallback((requestId: string) => {
    const request = planRequests.find(r => r.id === requestId);
    if (!request) return;

    const updated = restaurants.map(r => 
      r.id === request.restaurantId 
        ? { ...r, plan: request.requestedPlan, planStartedAt: new Date().toISOString() }
        : r
    );
    
    setRestaurants(updated);
    localStorage.setItem('all_restaurants', JSON.stringify(updated));
    
    if (restaurant?.id === request.restaurantId) {
      const updatedCurrent = updated.find(r => r.id === request.restaurantId);
      if (updatedCurrent) {
        setRestaurant(updatedCurrent);
        localStorage.setItem('current_restaurant', JSON.stringify(updatedCurrent));
      }
    }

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

  const filteredRestaurants = useMemo(() => {
    let filtered = restaurants;
    
    if (filterPlan !== 'ALL') {
      filtered = filtered.filter(r => r.plan === filterPlan);
    }
    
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
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '16px',
          marginBottom: '32px',
        }}>
          <div style={{
            background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.15), rgba(59, 130, 246, 0.05))',
            border: '1px solid rgba(59, 130, 246, 0.3)',
            borderRadius: '16px',
            padding: '24px',
          }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>📊</div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#60A5FA', marginBottom: '4px' }}>
              {stats.total}
            </div>
            <div style={{ fontSize: '0.9rem', color: '#93C5FD' }}>
              Total de Restaurantes
            </div>
          </div>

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

          {stats.pendingRequests > 0 && (
            <div 
              style={{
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

        {/* Notificações */}
        {planRequests.filter(r => r.status === 'pending').length > 0 && (
          <div id="notifications-section" style={{
            background: 'linear-gradient(135deg, rgba(234, 179, 8, 0.15) 0%, rgba(234, 179, 8, 0.05) 100%)',
            border: '2px solid #EAB308',
            borderRadius: '16px',
            padding: '24px',
            marginBottom: '32px',
            boxShadow: '0 8px 32px rgba(234, 179, 8, 0.2)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
              <span style={{ fontSize: '2rem' }}>🔔</span>
              <div>
                <h2 style={{ fontSize: '1.3rem', fontWeight: 'bold', color: '#EAB308', marginBottom: '4px' }}>
                  Novas Solicitações
                </h2>
                <p style={{ color: '#FDE047', fontSize: '0.85rem' }}>
                  {planRequests.filter(r => r.status === 'pending').length} aguardando aprovação
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {planRequests.filter(r => r.status === 'pending').map(request => {
                const currentPlanInfo = PLAN_INFO[request.currentPlan];
                const requestedPlanInfo = PLAN_INFO[request.requestedPlan];
                
                return (
                  <div key={request.id} style={{
                    background: 'rgba(0, 0, 0, 0.5)',
                    backdropFilter: 'blur(10px)',
                    borderRadius: '12px',
                    padding: '20px',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '20px',
                    flexWrap: 'wrap',
                  }}>
                    <div style={{ flex: 1, minWidth: '280px' }}>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#fff', marginBottom: '8px' }}>
                        {request.restaurantName}
                      </h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                        <span style={{
                          padding: '4px 12px',
                          background: `${currentPlanInfo.color}20`,
                          color: currentPlanInfo.color,
                          borderRadius: '6px',
                          fontSize: '0.8rem',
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
                          fontSize: '0.8rem',
                          fontWeight: 'bold',
                        }}>
                          {requestedPlanInfo.name}
                        </span>
                      </div>
                      <div style={{ color: '#999', fontSize: '0.8rem' }}>
                        📧 {request.email} • 🕐 {new Date(request.requestedAt).toLocaleString('pt-BR', { 
                          day: '2-digit', 
                          month: '2-digit', 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button onClick={() => handleApproveRequest(request.id)} style={{
                        padding: '10px 20px',
                        background: 'linear-gradient(135deg, #22C55E, #16A34A)',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '8px',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        fontSize: '0.85rem',
                        transition: 'all 0.2s ease',
                      }}>
                        ✓ Aprovar
                      </button>
                      <button onClick={() => handleRejectRequest(request.id)} style={{
                        padding: '10px 20px',
                        background: 'rgba(239, 68, 68, 0.2)',
                        color: '#EF4444',
                        border: '1px solid rgba(239, 68, 68, 0.3)',
                        borderRadius: '8px',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        fontSize: '0.85rem',
                        transition: 'all 0.2s ease',
                      }}>
                        ✕ Rejeitar
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Barra de Filtros */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.03)',
          borderRadius: '16px',
          padding: '20px',
          marginBottom: '24px',
          border: '1px solid rgba(255, 255, 255, 0.05)',
        }}>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ flex: '1 1 300px', minWidth: '200px' }}>
              <input
                type="text"
                placeholder="🔍 Buscar restaurante..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  background: 'rgba(0, 0, 0, 0.4)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '10px',
                  color: '#fff',
                  fontSize: '0.9rem',
                  outline: 'none',
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {(['ALL', 'STARTER', 'PRO', 'ENTERPRISE'] as const).map(plan => {
                const isActive = filterPlan === plan;
                const planInfo = plan !== 'ALL' ? PLAN_INFO[plan] : null;
                
                return (
                  <button key={plan} onClick={() => setFilterPlan(plan)} style={{
                    padding: '10px 20px',
                    background: isActive 
                      ? (planInfo ? `${planInfo.color}30` : 'rgba(212, 175, 55, 0.2)')
                      : 'rgba(255, 255, 255, 0.05)',
                    border: isActive 
                      ? `2px solid ${planInfo?.color || '#D4AF37'}`
                      : '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '8px',
                    color: isActive ? (planInfo?.color || '#D4AF37') : '#999',
                    fontWeight: isActive ? 'bold' : 'normal',
                    cursor: 'pointer',
                    fontSize: '0.85rem',
                    transition: 'all 0.2s ease',
                  }}>
                    {plan === 'ALL' ? '🏢 Todos' : 
                     plan === 'STARTER' ? '🌱 Starter' :
                     plan === 'PRO' ? '🚀 Pro' : '👑 Enterprise'}
                    {plan !== 'ALL' && ` (${stats.byPlan[plan]})`}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', gap: '8px', background: 'rgba(0, 0, 0, 0.3)', borderRadius: '8px', padding: '4px' }}>
              <button onClick={() => setViewMode('grid')} style={{
                padding: '8px 16px',
                background: viewMode === 'grid' ? 'rgba(212, 175, 55, 0.3)' : 'transparent',
                border: 'none',
                borderRadius: '6px',
                color: viewMode === 'grid' ? '#D4AF37' : '#999',
                cursor: 'pointer',
                fontSize: '1.2rem',
              }}>
                ⊞
              </button>
              <button onClick={() => setViewMode('list')} style={{
                padding: '8px 16px',
                background: viewMode === 'list' ? 'rgba(212, 175, 55, 0.3)' : 'transparent',
                border: 'none',
                borderRadius: '6px',
                color: viewMode === 'list' ? '#D4AF37' : '#999',
                cursor: 'pointer',
                fontSize: '1.2rem',
              }}>
                ☰
              </button>
            </div>
          </div>

          {searchQuery && (
            <div style={{ marginTop: '12px', color: '#999', fontSize: '0.85rem' }}>
              {filteredRestaurants.length} resultado{filteredRestaurants.length !== 1 ? 's' : ''}
            </div>
          )}
        </div>

        {/* Lista de Restaurantes */}
        {filteredRestaurants.length === 0 ? (
          <div style={{
            padding: '60px',
            textAlign: 'center',
            color: '#666',
            background: 'rgba(255, 255, 255, 0.02)',
            borderRadius: '16px',
            border: '1px dashed rgba(255, 255, 255, 0.1)',
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🔍</div>
            <p style={{ fontSize: '1.1rem', marginBottom: '8px' }}>
              Nenhum restaurante encontrado
            </p>
            <p style={{ fontSize: '0.9rem', color: '#555' }}>
              {searchQuery ? 'Tente outro termo de busca' : 'Adicione um restaurante para começar'}
            </p>
          </div>
        ) : (
          <div style={{
            display: viewMode === 'grid' ? 'grid' : 'flex',
            gridTemplateColumns: viewMode === 'grid' ? 'repeat(auto-fill, minmax(380px, 1fr))' : undefined,
            flexDirection: viewMode === 'list' ? 'column' : undefined,
            gap: '20px',
          }}>
            {filteredRestaurants.map((r) => {
              const planInfo = PLAN_INFO[r.plan];
              const features = PLAN_FEATURES[r.plan];
              const isCurrentRestaurant = restaurant?.id === r.id;
              
              return (
                <div key={r.id} style={{
                  background: isCurrentRestaurant 
                    ? 'linear-gradient(135deg, rgba(212, 175, 55, 0.1), rgba(212, 175, 55, 0.05))'
                    : 'rgba(255, 255, 255, 0.03)',
                  backdropFilter: 'blur(10px)',
                  borderRadius: '16px',
                  padding: '24px',
                  border: isCurrentRestaurant 
                    ? `2px solid ${planInfo.color}`
                    : `1px solid ${planInfo.color}30`,
                  position: 'relative',
                  transition: 'all 0.3s ease',
                  cursor: 'pointer',
                }}>
                  {isCurrentRestaurant && (
                    <div style={{
                      position: 'absolute',
                      top: '-10px',
                      right: '20px',
                      background: 'linear-gradient(135deg, #D4AF37, #FFD700)',
                      color: '#000',
                      padding: '4px 12px',
                      borderRadius: '20px',
                      fontSize: '0.75rem',
                      fontWeight: 'bold',
                      boxShadow: '0 4px 12px rgba(212, 175, 55, 0.4)',
                    }}>
                      ⭐ ATIVO
                    </div>
                  )}

                  <div style={{ marginBottom: '16px' }}>
                    <h3 style={{ fontSize: '1.3rem', fontWeight: 'bold', color: '#fff', marginBottom: '8px' }}>
                      {r.name}
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                      <span style={{
                        padding: '6px 16px',
                        background: `${planInfo.color}30`,
                        color: planInfo.color,
                        borderRadius: '8px',
                        fontSize: '0.85rem',
                        fontWeight: 'bold',
                      }}>
                        {r.plan === 'STARTER' ? '🌱' : r.plan === 'PRO' ? '🚀' : '👑'} {planInfo.name}
                      </span>
                      <span style={{
                        padding: '6px 12px',
                        background: 'rgba(255, 255, 255, 0.05)',
                        color: '#999',
                        borderRadius: '6px',
                        fontSize: '0.8rem',
                      }}>
                        {planInfo.price}{planInfo.period}
                      </span>
                    </div>
                    <div style={{ color: '#999', fontSize: '0.85rem', lineHeight: '1.6' }}>
                      <div>🔗 /{r.slug}</div>
                      {r.email && <div>📧 {r.email}</div>}
                      {r.phone && <div>📱 {r.phone}</div>}
                    </div>
                  </div>

                  {/* Limites */}
                  <div style={{
                    background: 'rgba(0, 0, 0, 0.3)',
                    borderRadius: '10px',
                    padding: '16px',
                    marginBottom: '16px',
                  }}>
                    <div style={{ 
                      display: 'grid', 
                      gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))',
                      gap: '12px',
                      fontSize: '0.85rem',
                    }}>
                      <div>
                        <div style={{ color: '#666', marginBottom: '4px' }}>Produtos</div>
                        <div style={{ color: planInfo.color, fontWeight: 'bold' }}>
                          {features.max_products}
                        </div>
                      </div>
                      <div>
                        <div style={{ color: '#666', marginBottom: '4px' }}>Mesas</div>
                        <div style={{ color: planInfo.color, fontWeight: 'bold' }}>
                          {features.max_tables}
                        </div>
                      </div>
                      <div>
                        <div style={{ color: '#666', marginBottom: '4px' }}>Pedidos/dia</div>
                        <div style={{ color: planInfo.color, fontWeight: 'bold' }}>
                          {features.max_orders_per_day === 999999 ? '∞' : features.max_orders_per_day}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Ações */}
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {!isCurrentRestaurant && (
                      <button onClick={() => handleSetAsCurrent(r)} style={{
                        flex: 1,
                        padding: '10px 16px',
                        background: 'rgba(59, 130, 246, 0.2)',
                        color: '#60A5FA',
                        border: '1px solid rgba(59, 130, 246, 0.3)',
                        borderRadius: '8px',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        fontSize: '0.85rem',
                        transition: 'all 0.2s ease',
                      }}>
                        🎯 Ativar
                      </button>
                    )}
                    <select value={r.plan} onChange={(e) => handleChangePlan(r.id, e.target.value as PlanType)} style={{
                      flex: 1,
                      padding: '10px 12px',
                      background: `${planInfo.color}20`,
                      color: planInfo.color,
                      border: `1px solid ${planInfo.color}40`,
                      borderRadius: '8px',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                    }}>
                      <option value="STARTER">🌱 Starter</option>
                      <option value="PRO">🚀 Pro</option>
                      <option value="ENTERPRISE">👑 Enterprise</option>
                    </select>
                    <button onClick={() => handleOpenEdit(r)} style={{
                      padding: '10px 16px',
                      background: 'rgba(234, 179, 8, 0.2)',
                      color: '#EAB308',
                      border: '1px solid rgba(234, 179, 8, 0.3)',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      transition: 'all 0.2s ease',
                    }}>
                      ✏️
                    </button>
                    <button onClick={() => handleDeleteRestaurant(r.id)} style={{
                      padding: '10px 16px',
                      background: 'rgba(239, 68, 68, 0.1)',
                      color: '#EF4444',
                      border: '1px solid rgba(239, 68, 68, 0.2)',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      transition: 'all 0.2s ease',
                    }}>
                      🗑️
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal Adicionar Restaurante */}
      {showAddModal && (
        <div onClick={() => setShowAddModal(false)} style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.8)',
          backdropFilter: 'blur(8px)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
        }}>
          <div onClick={(e) => e.stopPropagation()} style={{
            background: '#1a1a1a',
            borderRadius: '20px',
            padding: '32px',
            maxWidth: '500px',
            width: '100%',
            border: '1px solid rgba(212, 175, 55, 0.3)',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#D4AF37' }}>
                ➕ Novo Restaurante
              </h2>
              <button onClick={() => setShowAddModal(false)} style={{
                background: 'none',
                border: 'none',
                color: '#999',
                fontSize: '1.5rem',
                cursor: 'pointer',
                padding: '4px',
              }}>
                ✕
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <input
                type="text"
                placeholder="Nome do Restaurante *"
                value={newRestaurant.name}
                onChange={(e) => setNewRestaurant({...newRestaurant, name: e.target.value})}
                style={{
                  padding: '14px',
                  background: 'rgba(0, 0, 0, 0.4)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '10px',
                  color: '#fff',
                  fontSize: '0.95rem',
                  outline: 'none',
                }}
              />
              <input
                type="text"
                placeholder="Slug (ex: sakura) *"
                value={newRestaurant.slug}
                onChange={(e) => setNewRestaurant({...newRestaurant, slug: e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '')})}
                style={{
                  padding: '14px',
                  background: 'rgba(0, 0, 0, 0.4)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '10px',
                  color: '#fff',
                  fontSize: '0.95rem',
                  outline: 'none',
                }}
              />
              <input
                type="email"
                placeholder="Email"
                value={newRestaurant.email}
                onChange={(e) => setNewRestaurant({...newRestaurant, email: e.target.value})}
                style={{
                  padding: '14px',
                  background: 'rgba(0, 0, 0, 0.4)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '10px',
                  color: '#fff',
                  fontSize: '0.95rem',
                  outline: 'none',
                }}
              />
              <input
                type="tel"
                placeholder="Telefone"
                value={newRestaurant.phone}
                onChange={(e) => setNewRestaurant({...newRestaurant, phone: e.target.value})}
                style={{
                  padding: '14px',
                  background: 'rgba(0, 0, 0, 0.4)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '10px',
                  color: '#fff',
                  fontSize: '0.95rem',
                  outline: 'none',
                }}
              />
              <select
                value={newRestaurant.plan}
                onChange={(e) => setNewRestaurant({...newRestaurant, plan: e.target.value as PlanType})}
                style={{
                  padding: '14px',
                  background: 'rgba(0, 0, 0, 0.4)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '10px',
                  color: '#fff',
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                  outline: 'none',
                }}
              >
                <option value="STARTER">🌱 Starter</option>
                <option value="PRO">🚀 Pro</option>
                <option value="ENTERPRISE">👑 Enterprise</option>
              </select>

              <button onClick={handleAddRestaurant} style={{
                padding: '14px',
                background: 'linear-gradient(135deg, #D4AF37, #FFD700)',
                color: '#000',
                border: 'none',
                borderRadius: '10px',
                fontWeight: 'bold',
                cursor: 'pointer',
                fontSize: '0.95rem',
                marginTop: '8px',
                transition: 'all 0.2s ease',
              }}>
                Criar Restaurante
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Editar Restaurante */}
      {showEditModal && editingRestaurant && (
        <div onClick={() => setShowEditModal(false)} style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.8)',
          backdropFilter: 'blur(8px)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
        }}>
          <div onClick={(e) => e.stopPropagation()} style={{
            background: '#1a1a1a',
            borderRadius: '20px',
            padding: '32px',
            maxWidth: '500px',
            width: '100%',
            border: '1px solid rgba(234, 179, 8, 0.3)',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#EAB308' }}>
                ✏️ Editar Restaurante
              </h2>
              <button onClick={() => setShowEditModal(false)} style={{
                background: 'none',
                border: 'none',
                color: '#999',
                fontSize: '1.5rem',
                cursor: 'pointer',
                padding: '4px',
              }}>
                ✕
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <input
                type="text"
                placeholder="Nome do Restaurante *"
                value={editingRestaurant.name}
                onChange={(e) => setEditingRestaurant({...editingRestaurant, name: e.target.value})}
                style={{
                  padding: '14px',
                  background: 'rgba(0, 0, 0, 0.4)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '10px',
                  color: '#fff',
                  fontSize: '0.95rem',
                  outline: 'none',
                }}
              />
              <input
                type="text"
                placeholder="Slug (ex: sakura) *"
                value={editingRestaurant.slug}
                onChange={(e) => setEditingRestaurant({...editingRestaurant, slug: e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '')})}
                style={{
                  padding: '14px',
                  background: 'rgba(0, 0, 0, 0.4)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '10px',
                  color: '#fff',
                  fontSize: '0.95rem',
                  outline: 'none',
                }}
              />
              <input
                type="email"
                placeholder="Email"
                value={editingRestaurant.email || ''}
                onChange={(e) => setEditingRestaurant({...editingRestaurant, email: e.target.value})}
                style={{
                  padding: '14px',
                  background: 'rgba(0, 0, 0, 0.4)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '10px',
                  color: '#fff',
                  fontSize: '0.95rem',
                  outline: 'none',
                }}
              />
              <input
                type="tel"
                placeholder="Telefone"
                value={editingRestaurant.phone || ''}
                onChange={(e) => setEditingRestaurant({...editingRestaurant, phone: e.target.value})}
                style={{
                  padding: '14px',
                  background: 'rgba(0, 0, 0, 0.4)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '10px',
                  color: '#fff',
                  fontSize: '0.95rem',
                  outline: 'none',
                }}
              />
              <select
                value={editingRestaurant.plan}
                onChange={(e) => setEditingRestaurant({...editingRestaurant, plan: e.target.value as PlanType})}
                style={{
                  padding: '14px',
                  background: 'rgba(0, 0, 0, 0.4)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '10px',
                  color: '#fff',
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                  outline: 'none',
                }}
              >
                <option value="STARTER">🌱 Starter</option>
                <option value="PRO">🚀 Pro</option>
                <option value="ENTERPRISE">👑 Enterprise</option>
              </select>

              <button onClick={handleUpdateRestaurant} style={{
                padding: '14px',
                background: 'linear-gradient(135deg, #EAB308, #FCD34D)',
                color: '#000',
                border: 'none',
                borderRadius: '10px',
                fontWeight: 'bold',
                cursor: 'pointer',
                fontSize: '0.95rem',
                marginTop: '8px',
                transition: 'all 0.2s ease',
              }}>
                Salvar Alterações
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Estilos Globais */}
      <style jsx global>{`
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
          }
          50% {
            opacity: 0.9;
            transform: scale(1.02);
          }
        }

        * {
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }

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
          borderRadius: 10px;
        }

        ::-webkit-scrollbar-thumb:hover {
          background: rgba(212, 175, 55, 0.7);
        }

        @media (prefers-reduced-motion: reduce) {
          * {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </div>
  );
}
