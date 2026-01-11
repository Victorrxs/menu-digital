/**
 * 📊 ANALYTICS DASHBOARD - Página Dedicada
 * 
 * Analytics completo para planos PRO/ENTERPRISE
 * Rota: /admin/analytics
 */

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useRestaurant } from '../../contexts/RestaurantContext';
import { PlanBadge } from '../../components/FeatureGate';

interface AnalyticsData {
  today: {
    revenue: number;
    orders: number;
    avgTicket: number;
    topProducts: Array<{ name: string; quantity: number; revenue: number }>;
  };
  week: {
    revenue: number;
    orders: number;
    growth: number;
  };
  month: {
    revenue: number;
    orders: number;
    growth: number;
  };
  hourlyData: Array<{ hour: string; orders: number; revenue: number }>;
  categoryData: Array<{ category: string; quantity: number; revenue: number }>;
}

export default function Analytics() {
  const router = useRouter();
  const { can, restaurant } = useRestaurant();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<'today' | 'week' | 'month'>('today');

  // Verificar permissão
  useEffect(() => {
    if (!can('analytics_dashboard')) {
      router.push('/upgrade');
    }
  }, [can, router]);

  // Carregar dados de analytics
  useEffect(() => {
    const loadAnalytics = () => {
      try {
        // Buscar todos os pedidos
        const allOrders: any[] = [];
        
        for (let table = 1; table <= 5; table++) {
          const mesaOrders = JSON.parse(localStorage.getItem(`mesa_${table}_orders`) || '[]');
          allOrders.push(...mesaOrders);
        }

        const kitchenOrders = JSON.parse(localStorage.getItem('kitchen_orders') || '[]');
        allOrders.push(...kitchenOrders);

        // Remover duplicatas
        const uniqueOrders = Array.from(
          new Map(allOrders.map(o => [o.id, o])).values()
        );

        // Filtrar por período
        const now = new Date();
        const todayStart = new Date(now.setHours(0, 0, 0, 0));
        const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const monthStart = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

        const todayOrders = uniqueOrders.filter(o => 
          new Date(o.created_at) >= todayStart && o.status === 'entregue'
        );
        const weekOrders = uniqueOrders.filter(o => 
          new Date(o.created_at) >= weekStart && o.status === 'entregue'
        );
        const monthOrders = uniqueOrders.filter(o => 
          new Date(o.created_at) >= monthStart && o.status === 'entregue'
        );

        // Calcular métricas de hoje
        const todayRevenue = todayOrders.reduce((sum, o) => sum + parseFloat(o.total || '0'), 0);
        const todayCount = todayOrders.length;
        const avgTicket = todayCount > 0 ? todayRevenue / todayCount : 0;

        // Top produtos de hoje
        const productMap = new Map<string, { name: string; quantity: number; revenue: number }>();
        
        todayOrders.forEach(order => {
          order.items?.forEach((item: any) => {
            const name = item.product?.name || item.name || 'Produto';
            const existing = productMap.get(name) || { name, quantity: 0, revenue: 0 };
            
            existing.quantity += item.quantity;
            existing.revenue += parseFloat(item.price || '0') * item.quantity;
            
            productMap.set(name, existing);
          });
        });

        const topProducts = Array.from(productMap.values())
          .sort((a, b) => b.revenue - a.revenue)
          .slice(0, 10);

        // Dados por hora (hoje)
        const hourlyMap = new Map<number, { orders: number; revenue: number }>();
        
        todayOrders.forEach(order => {
          const hour = new Date(order.created_at).getHours();
          const existing = hourlyMap.get(hour) || { orders: 0, revenue: 0 };
          
          existing.orders += 1;
          existing.revenue += parseFloat(order.total || '0');
          
          hourlyMap.set(hour, existing);
        });

        const hourlyData = Array.from({ length: 24 }, (_, i) => {
          const data = hourlyMap.get(i) || { orders: 0, revenue: 0 };
          return {
            hour: `${i.toString().padStart(2, '0')}:00`,
            orders: data.orders,
            revenue: data.revenue
          };
        });

        // Dados por categoria
        const categoryMap = new Map<string, { quantity: number; revenue: number }>();
        
        todayOrders.forEach(order => {
          order.items?.forEach((item: any) => {
            const category = item.category || 'outros';
            const existing = categoryMap.get(category) || { quantity: 0, revenue: 0 };
            
            existing.quantity += item.quantity;
            existing.revenue += parseFloat(item.price || '0') * item.quantity;
            
            categoryMap.set(category, existing);
          });
        });

        const categoryData = Array.from(categoryMap.entries()).map(([category, data]) => ({
          category: category.charAt(0).toUpperCase() + category.slice(1),
          quantity: data.quantity,
          revenue: data.revenue
        }));

        // Semana e Mês
        const weekRevenue = weekOrders.reduce((sum, o) => sum + parseFloat(o.total || '0'), 0);
        const monthRevenue = monthOrders.reduce((sum, o) => sum + parseFloat(o.total || '0'), 0);

        setAnalytics({
          today: {
            revenue: todayRevenue,
            orders: todayCount,
            avgTicket,
            topProducts
          },
          week: {
            revenue: weekRevenue,
            orders: weekOrders.length,
            growth: 0 // Implementar cálculo de crescimento
          },
          month: {
            revenue: monthRevenue,
            orders: monthOrders.length,
            growth: 0
          },
          hourlyData,
          categoryData
        });

      } catch (error) {
        console.error('Erro ao carregar analytics:', error);
      } finally {
        setLoading(false);
      }
    };

    loadAnalytics();

    // Recarregar a cada 30 segundos
    const interval = setInterval(loadAnalytics, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: '#0f172a',
        color: '#fff'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '16px' }}>📊</div>
          <p>Carregando analytics...</p>
        </div>
      </div>
    );
  }

  const currentData = analytics?.[period];

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f0f0f 0%, #1a1a1a 100%)',
      color: '#fff',
      padding: '40px 20px'
    }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        
        {/* Header */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: '40px',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          <div>
            <h1 style={{ 
              fontSize: '2.5rem', 
              fontWeight: 'bold',
              background: 'linear-gradient(135deg, #D4AF37 0%, #FFD700 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              marginBottom: '8px'
            }}>
              📊 Analytics Dashboard
            </h1>
            <p style={{ color: '#94a3b8', fontSize: '1rem' }}>
              Insights em tempo real do seu restaurante
            </p>
          </div>
          
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <PlanBadge />
            <button 
              onClick={() => router.push('/admin/kitchen')}
              style={{
                background: 'rgba(255,255,255,0.1)',
                border: '1px solid rgba(255,255,255,0.2)',
                color: '#fff',
                padding: '8px 16px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '600'
              }}
            >
              ← Voltar para Cozinha
            </button>
          </div>
        </div>

        {/* Period Selector */}
        <div style={{ 
          display: 'flex', 
          gap: '12px', 
          marginBottom: '32px',
          background: 'rgba(255,255,255,0.05)',
          padding: '8px',
          borderRadius: '12px',
          width: 'fit-content'
        }}>
          {(['today', 'week', 'month'] as const).map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              style={{
                background: period === p ? 'var(--primary-gold)' : 'transparent',
                color: period === p ? '#000' : '#fff',
                border: 'none',
                padding: '8px 24px',
                borderRadius: '8px',
                fontWeight: '700',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              {p === 'today' && 'Hoje'}
              {p === 'week' && 'Semana'}
              {p === 'month' && 'Mês'}
            </button>
          ))}
        </div>

        {/* KPI Cards */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
          gap: '24px',
          marginBottom: '40px'
        }}>
          <div style={{
            background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
            border: '1px solid #334155',
            borderRadius: '16px',
            padding: '24px'
          }}>
            <div style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '8px' }}>
              💰 Faturamento
            </div>
            <div style={{ fontSize: '2.5rem', fontWeight: '800', color: '#D4AF37' }}>
              R$ {analytics?.today.revenue.toFixed(2)}
            </div>
            {analytics?.week.growth !== undefined && (
              <div style={{ 
                fontSize: '0.85rem', 
                color: analytics.week.growth >= 0 ? '#10b981' : '#ef4444',
                marginTop: '8px'
              }}>
                {analytics.week.growth >= 0 ? '↑' : '↓'} {Math.abs(analytics.week.growth).toFixed(1)}% vs semana passada
              </div>
            )}
          </div>

          <div style={{
            background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
            border: '1px solid #334155',
            borderRadius: '16px',
            padding: '24px'
          }}>
            <div style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '8px' }}>
              📋 Pedidos
            </div>
            <div style={{ fontSize: '2.5rem', fontWeight: '800' }}>
              {analytics?.today.orders}
            </div>
            <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '8px' }}>
              pedidos entregues
            </div>
          </div>

          <div style={{
            background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
            border: '1px solid #334155',
            borderRadius: '16px',
            padding: '24px'
          }}>
            <div style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '8px' }}>
              🎯 Ticket Médio
            </div>
            <div style={{ fontSize: '2.5rem', fontWeight: '800', color: '#60A5FA' }}>
              R$ {analytics?.today.avgTicket.toFixed(2)}
            </div>
            <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '8px' }}>
              por pedido
            </div>
          </div>
        </div>

        {/* Top Products */}
        <div style={{
          background: '#1e293b',
          border: '1px solid #334155',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '32px'
        }}>
          <h3 style={{ 
            fontSize: '1.25rem', 
            color: '#D4AF37', 
            marginBottom: '20px',
            fontWeight: '700'
          }}>
            🏆 Top 10 Produtos
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {analytics?.today.topProducts.map((product, index) => (
              <div key={product.name} style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: 'rgba(255,255,255,0.03)',
                padding: '16px',
                borderRadius: '12px',
                border: '1px solid rgba(255,255,255,0.05)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: index < 3 ? 'var(--primary-gold)' : 'rgba(255,255,255,0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: '700',
                    color: index < 3 ? '#000' : '#fff',
                    fontSize: '0.9rem'
                  }}>
                    {index + 1}
                  </div>
                  <div>
                    <div style={{ fontWeight: '600', fontSize: '1rem' }}>{product.name}</div>
                    <div style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                      {product.quantity} vendidos
                    </div>
                  </div>
                </div>
                <div style={{ fontWeight: '700', fontSize: '1.1rem', color: '#D4AF37' }}>
                  R$ {product.revenue.toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Hourly Chart (Simplified) */}
        <div style={{
          background: '#1e293b',
          border: '1px solid #334155',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '32px'
        }}>
          <h3 style={{ 
            fontSize: '1.25rem', 
            color: '#D4AF37', 
            marginBottom: '20px',
            fontWeight: '700'
          }}>
            📈 Vendas por Hora (Hoje)
          </h3>
          
          <div style={{ 
            display: 'flex', 
            alignItems: 'flex-end', 
            gap: '8px',
            height: '200px',
            padding: '20px 0'
          }}>
            {analytics?.hourlyData.map((data, index) => {
              const maxRevenue = Math.max(...analytics.hourlyData.map(d => d.revenue));
              const height = maxRevenue > 0 ? (data.revenue / maxRevenue) * 100 : 0;
              
              return (
                <div 
                  key={data.hour}
                  title={`${data.hour}: R$ ${data.revenue.toFixed(2)} (${data.orders} pedidos)`}
                  style={{
                    flex: 1,
                    background: `linear-gradient(180deg, #D4AF37 0%, #8B7722 100%)`,
                    height: `${height}%`,
                    minHeight: data.revenue > 0 ? '8px' : '2px',
                    borderRadius: '4px 4px 0 0',
                    position: 'relative',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'scaleY(1.1)';
                    e.currentTarget.style.filter = 'brightness(1.2)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'scaleY(1)';
                    e.currentTarget.style.filter = 'brightness(1)';
                  }}
                />
              );
            })}
          </div>
          
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between',
            fontSize: '0.7rem',
            color: '#94a3b8',
            marginTop: '8px'
          }}>
            <span>00:00</span>
            <span>06:00</span>
            <span>12:00</span>
            <span>18:00</span>
            <span>23:00</span>
          </div>
        </div>

        {/* Category Breakdown */}
        <div style={{
          background: '#1e293b',
          border: '1px solid #334155',
          borderRadius: '16px',
          padding: '24px'
        }}>
          <h3 style={{ 
            fontSize: '1.25rem', 
            color: '#D4AF37', 
            marginBottom: '20px',
            fontWeight: '700'
          }}>
            📊 Vendas por Categoria
          </h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            {analytics?.categoryData.map(cat => (
              <div key={cat.category} style={{
                background: 'rgba(255,255,255,0.03)',
                padding: '16px',
                borderRadius: '12px',
                border: '1px solid rgba(255,255,255,0.05)'
              }}>
                <div style={{ fontWeight: '600', fontSize: '1rem', marginBottom: '8px' }}>
                  {cat.category}
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#D4AF37', marginBottom: '4px' }}>
                  R$ {cat.revenue.toFixed(2)}
                </div>
                <div style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                  {cat.quantity} itens vendidos
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
