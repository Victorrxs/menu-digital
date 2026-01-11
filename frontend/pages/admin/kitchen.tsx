import React, { useEffect, useState } from 'react';
import { useRestaurant } from '../../contexts/RestaurantContext';
import { PlanBadge } from '../../components/FeatureGate';

export default function Kitchen() {
  const { can, restaurant } = useRestaurant();
  const [orders, setOrders] = useState<any[]>([]);
  const [tableHistories, setTableHistories] = useState<Record<number, any[]>>({});
  const [expandedTables, setExpandedTables] = useState<Record<number, boolean>>({});
  const [last24Delivered, setLast24Delivered] = useState<any[]>([]);
  const [last24Totals, setLast24Totals] = useState<{count: number; amount: number; byTable: Record<number, {count: number; amount: number}>}>({ count: 0, amount: 0, byTable: {} });
  const [activeTables, setActiveTables] = useState<number[]>([]);
  const [billRequests, setBillRequests] = useState<{ table: number; time: string }[]>([]);
  const [selectedBillTable, setSelectedBillTable] = useState<number | null>(null);
  const [serviceRequests, setServiceRequests] = useState<any[]>([]);
  const [showClearModal, setShowClearModal] = useState(false);
  const [clearPassword, setClearPassword] = useState('');
  const [showReleaseModal, setShowReleaseModal] = useState(false);
  const [tableToRelease, setTableToRelease] = useState<number | null>(null);
  const [showRoomView, setShowRoomView] = useState(false); // Modal Visão de Salão

  useEffect(() => {
    // Carregar pedidos do localStorage
    const loadOrders = () => {
      const kitchenOrders = JSON.parse(localStorage.getItem('kitchen_orders') || '[]');
      setOrders(kitchenOrders);
    };

    const loadTableHistories = () => {
      const histories: Record<number, any[]> = {};
      for (let t = 1; t <= 5; t++) {
        const mesaOrders = JSON.parse(localStorage.getItem(`mesa_${t}_orders`) || '[]');
        // Ordena por data desc
        histories[t] = [...mesaOrders].sort(
          (a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
      }
      setTableHistories(histories);
    };

    const computeLast24 = () => {
      const now = Date.now();
      const dayAgo = now - 24 * 60 * 60 * 1000;
      const ko = JSON.parse(localStorage.getItem('kitchen_orders') || '[]');
      const last = ko.filter((o: any) => o.status === 'entregue' && new Date(o.created_at).getTime() >= dayAgo)
                     .sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      setLast24Delivered(last);

      const totalsByTable: Record<number, {count: number; amount: number}> = {};
      let count = 0; let amount = 0;
      for (const o of last) {
        count += 1;
        const val = parseFloat(o.total || '0');
        amount += isNaN(val) ? 0 : val;
        const t = Number(o.tableId) || 0;
        if (!totalsByTable[t]) totalsByTable[t] = { count: 0, amount: 0 };
        totalsByTable[t].count += 1;
        totalsByTable[t].amount += isNaN(val) ? 0 : val;
      }
      setLast24Totals({ count, amount, byTable: totalsByTable });
    };

    const loadServiceRequests = () => {
      const all = JSON.parse(localStorage.getItem('waiter_notifications') || '[]');
      const pending = all.filter((r: any) => r.status === 'pending');
      setServiceRequests(pending);
    };

    loadOrders();
    loadTableHistories();
    computeLast24();
    computeActivity();
    loadServiceRequests();

    // Escutar novos pedidos
    const handleStorageChange = (e: StorageEvent) => {
      // Apenas recarrega se for alteração nos pedidos
      if (e.key === 'kitchen_orders' || e.key?.startsWith('mesa_') || e.key === 'waiter_notifications') {
        loadOrders();
        loadTableHistories();
        computeLast24();
        computeActivity();
        loadServiceRequests();
        
        // Tocar som se for um novo pedido (simplificação: toca em qualquer update por enquanto, 
        // ideal seria verificar se aumentou o número de pedidos pendentes)
        if (e.key === 'kitchen_orders') {
           const audio = new Audio('https://actions.google.com/sounds/v1/alarms/dinner_bell_triangle.ogg');
           audio.volume = 1.0;
           audio.play().catch(err => console.log('Erro ao tocar som:', err));
        }
        if (e.key === 'waiter_notifications') {
           // Som diferente para garçom (Ding!)
           const audio = new Audio('https://actions.google.com/sounds/v1/cartoon/cartoon_boing.ogg'); // Placeholder sound
           audio.volume = 1.0;
           audio.play().catch(err => console.log('Erro ao tocar som:', err));
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const updateOrderStatus = (orderId: string, newStatus: string) => {
    const updatedOrders = orders.map(order => 
      order.id === orderId ? { ...order, status: newStatus } : order
    );
    
    setOrders(updatedOrders);
    localStorage.setItem('kitchen_orders', JSON.stringify(updatedOrders));

    // Atualizar visão das últimas 24h
    const now = Date.now();
    const dayAgo = now - 24 * 60 * 60 * 1000;
    const ko = updatedOrders;
    const last = ko.filter((o: any) => o.status === 'entregue' && new Date(o.created_at).getTime() >= dayAgo)
                   .sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    setLast24Delivered(last);
    const totalsByTable: Record<number, {count: number; amount: number}> = {};
    let count = 0; let amount = 0;
    for (const o of last) {
      count += 1;
      const val = parseFloat(o.total || '0');
      amount += isNaN(val) ? 0 : val;
      const t = Number(o.tableId) || 0;
      if (!totalsByTable[t]) totalsByTable[t] = { count: 0, amount: 0 };
      totalsByTable[t].count += 1;
      totalsByTable[t].amount += isNaN(val) ? 0 : val;
    }
    setLast24Totals({ count, amount, byTable: totalsByTable });

    // Notificar a mesa
    const order = updatedOrders.find(o => o.id === orderId);
    if (order) {
      const mesaOrders = JSON.parse(localStorage.getItem(`mesa_${order.tableId}_orders`) || '[]');
      const updatedMesaOrders = mesaOrders.map((o: any) => 
        o.id === orderId ? { ...o, status: newStatus } : o
      );
      localStorage.setItem(`mesa_${order.tableId}_orders`, JSON.stringify(updatedMesaOrders));
      window.dispatchEvent(new Event('storage'));
    }
  };

  const resolveServiceRequest = (req: any) => {
    // 1. Update list in localStorage
    const all = JSON.parse(localStorage.getItem('waiter_notifications') || '[]');
    const updated = all.map((r: any) => r.id === req.id ? { ...r, status: 'resolved' } : r);
    localStorage.setItem('waiter_notifications', JSON.stringify(updated));
    
    // 2. Clear client state
    localStorage.removeItem(`mesa_${req.table}_waiter_call`);
    
    // 3. Dispatch event
    window.dispatchEvent(new Event('storage'));
    
    // 4. Update local state
    setServiceRequests(prev => prev.filter(r => r.id !== req.id));
  };

  const handleClearAll = () => {
    // Usar variável de ambiente para senha
    const KITCHEN_PASSWORD = process.env.NEXT_PUBLIC_KITCHEN_CLEAR_PASSWORD || 'change_me';
    
    if (clearPassword !== KITCHEN_PASSWORD) {
      alert('Senha incorreta');
      return;
    }
    
    // Clear kitchen orders
    localStorage.setItem('kitchen_orders', '[]');
    
    // Clear table orders and requests
    for (let i = 1; i <= 5; i++) {
      localStorage.removeItem(`mesa_${i}_orders`);
      localStorage.removeItem(`mesa_${i}_cart`);
      localStorage.removeItem(`mesa_${i}_bill_request`);
      localStorage.removeItem(`mesa_${i}_waiter_call`);
    }
    
    // Clear notifications
    localStorage.setItem('waiter_notifications', '[]');
    
    // Reset states
    setOrders([]);
    setTableHistories({});
    setLast24Delivered([]);
    setLast24Totals({ count: 0, amount: 0, byTable: {} });
    setActiveTables([]);
    setBillRequests([]);
    setServiceRequests([]);
    
    setShowClearModal(false);
    setClearPassword('');
    
    // Notify other tabs
    window.dispatchEvent(new Event('storage'));
  };

  const computeActivity = () => {
    const act: number[] = [];
    const bills: { table: number; time: string }[] = [];
    for (let t = 1; t <= 5; t++) {
      const ordersMesa = JSON.parse(localStorage.getItem(`mesa_${t}_orders`) || '[]');
      const billReq = localStorage.getItem(`mesa_${t}_bill_request`);
      if (billReq) {
        bills.push({ table: t, time: billReq });
      } else if (ordersMesa.length > 0) {
        act.push(t);
      }
    }
    setActiveTables(act);
    // Ordenar bill requests por horário crescente
    bills.sort((a,b) => new Date(a.time).getTime() - new Date(b.time).getTime());
    setBillRequests(bills);
  };

  const getOrdersByStatus = (status: string) => {
    return orders.filter(o => o.status === status);
  };

  const getTimeElapsed = (createdAt: string) => {
    const now = new Date().getTime();
    const created = new Date(createdAt).getTime();
    const diff = Math.floor((now - created) / 60000); // minutos
    return diff;
  };

  const getTimeColor = (minutes: number) => {
    if (minutes < 15) return { color: '#10b981' }; // verde
    if (minutes < 25) return { color: '#D4AF37' }; // amarelo
    return { color: '#C62828', className: 'blink-red' }; // vermelho piscando
  };

  // STARTER: apenas lista simples de pedidos novos e entregues
  // PRO/ENTERPRISE: Kanban completo com múltiplos status
  const columns = can('kds_enabled') ? [
    { id: 'pendente', title: '🔴 Recebidos', color: '#C62828' },
    { id: 'preparando', title: '🔥 Em Preparo', color: '#D4AF37' },
    { id: 'pronto', title: '✅ Prontos', color: '#10b981' }
  ] : [
    { id: 'pendente', title: '🆕 Novos Pedidos', color: '#D4AF37' },
    { id: 'entregue', title: '✅ Entregues', color: '#10b981' }
  ];

  const handleCloseTable = (tableId: number) => {
    setTableToRelease(tableId);
    setShowReleaseModal(true);
  };

  const confirmReleaseTable = () => {
    if (!tableToRelease) return;
    const tableId = tableToRelease;

    // 1. Archive orders (mark as paid/completed)
    const mesaOrders = JSON.parse(localStorage.getItem(`mesa_${tableId}_orders`) || '[]');
    const updatedMesaOrders = mesaOrders.map((o: any) => ({ ...o, status: 'pago' }));
    
    // Update global kitchen orders
    const allKitchenOrders = JSON.parse(localStorage.getItem('kitchen_orders') || '[]');
    const updatedKitchenOrders = allKitchenOrders.map((o: any) => 
      Number(o.tableId) === tableId && o.status !== 'cancelado' ? { ...o, status: 'pago' } : o
    );
    localStorage.setItem('kitchen_orders', JSON.stringify(updatedKitchenOrders));
    setOrders(updatedKitchenOrders);

    // 2. Clear Table State
    localStorage.removeItem(`mesa_${tableId}_orders`);
    localStorage.removeItem(`mesa_${tableId}_cart`);
    localStorage.removeItem(`mesa_${tableId}_bill_request`);
    localStorage.removeItem(`mesa_${tableId}_waiter_call`);
    
    // 3. Signal Client to Reset
    localStorage.setItem(`mesa_${tableId}_reset_signal`, Date.now().toString());
    
    // 4. Update Local State
    setBillRequests(prev => prev.filter(b => b.table !== tableId));
    setServiceRequests(prev => prev.filter(r => r.table !== tableId));
    if (selectedBillTable === tableId) setSelectedBillTable(null);
    
    // 5. Notify
    window.dispatchEvent(new Event('storage'));
    
    setShowReleaseModal(false);
    setTableToRelease(null);
  };

  return (
    <div className="kitchen-container">
      {/* Service Alert Rail - apenas PRO/ENTERPRISE */}
      {can('waiter_notifications') && serviceRequests.length > 0 && (
        <div className="service-rail">
          <div className="rail-header">
            <span className="rail-icon">🔔</span>
            <h3>CHAMADOS ({serviceRequests.length})</h3>
          </div>
          <div className="rail-content">
            {serviceRequests.map(req => {
              const isUrgent = (Date.now() - new Date(req.time).getTime()) > 5 * 60 * 1000;
              return (
                <div key={req.id} className={`service-card ${isUrgent ? 'urgent' : ''} ${req.reason === 'Pagamento' ? 'payment' : ''}`}>
                  <div className="sc-header">
                    <span className="sc-table">Mesa {req.table}</span>
                    <span className="sc-time">{Math.floor((Date.now() - new Date(req.time).getTime()) / 60000)} min</span>
                  </div>
                  <div className="sc-body">
                    <span className="sc-icon">
                      {req.reason === 'Pagamento' ? '💳' : 
                       req.reason === 'Guardanapos' ? '🧻' : 
                       req.reason === 'Talheres' ? '🥢' : '🙋‍♂️'}
                    </span>
                    <span className="sc-reason">{req.reason}</span>
                  </div>
                  <button className="sc-btn" onClick={() => resolveServiceRequest(req)}>
                    ✅ Atender
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="kitchen-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', color: 'var(--primary-gold)', margin: 0 }}>
            🍣 Painel da Cozinha
          </h1>
          <PlanBadge />
        </div>
        <div className="live-indicator">
          <div className="pulse-dot"></div>
          <span>AO VIVO</span>
        </div>
        <button 
          onClick={() => setShowClearModal(true)}
          style={{ 
            marginLeft: 'auto', 
            background: '#ef4444', 
            color: '#fff', 
            border: 'none', 
            padding: '8px 16px', 
            borderRadius: '8px', 
            fontWeight: '700',
            fontSize: '0.85rem',
            cursor: 'pointer'
          }}
        >
          🗑️ Limpar Tudo
        </button>
      </div>
      {/* Mesas ativas e solicitações de conta */}
      <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', marginBottom: 24 }}>
        <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: 16 }}>
          <h3 style={{ margin: 0, fontSize: '0.95rem', color: '#D4AF37' }}>🟢 Mesas Ativas</h3>
          {activeTables.length === 0 ? (
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 8 }}>Nenhuma mesa ativa.</p>
          ) : (
            <div style={{ marginTop: 8, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {activeTables.map(t => (
                <span key={t} style={{ background: '#0f172a', padding: '4px 10px', borderRadius: 20, fontSize: '0.7rem', fontWeight: 700 }}>Mesa #{t}</span>
              ))}
            </div>
          )}
        </div>
        <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: 16 }}>
          <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#D4AF37', fontWeight: 800, letterSpacing: '0.5px' }}>💳 PEDIDOS DE CONTA</h3>
          {billRequests.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: 12 }}>Nenhum pedido de conta.</p>
          ) : (
            <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {billRequests.map(b => {
                const isSelected = selectedBillTable === b.table;
                return (
                  <button
                    key={b.table}
                    onClick={() => setSelectedBillTable(prev => prev === b.table ? null : b.table)}
                    style={{ 
                      background: isSelected ? 'rgba(212, 175, 55, 0.15)' : '#0f172a', 
                      padding: '14px 16px', 
                      borderRadius: 12, 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center', 
                      fontSize: '0.9rem', 
                      border: isSelected ? '2px solid var(--primary-gold)' : '1px solid #D4AF37', 
                      cursor: 'pointer',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                      transition: 'all 0.2s',
                      transform: isSelected ? 'scale(1.02)' : 'scale(1)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: '1.5rem', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))' }}>🧾</span>
                      <span style={{ fontWeight: 800, fontSize: '1.25rem', color: '#fff' }}>Mesa #{b.table}</span>
                    </div>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ color: 'var(--primary-gold)', fontWeight: 700, fontSize: '1rem' }}>{new Date(b.time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                      <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>{isSelected ? '▲' : '▼'}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
      {selectedBillTable && (
        <div style={{ marginBottom: 32, background: '#1e293b', border: '1px solid #334155', borderRadius: 14, padding: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h3 style={{ margin: 0, fontSize: '1rem', color: 'var(--primary-gold)', fontFamily: 'var(--font-heading)' }}>
              🧾 Detalhes Mesa #{selectedBillTable}
            </h3>
            <div style={{ display: 'flex', gap: 8 }}>
              <button 
                onClick={() => handleCloseTable(selectedBillTable!)}
                style={{ 
                  background: '#10b981', 
                  color: '#fff', 
                  padding: '6px 12px', 
                  borderRadius: 8, 
                  fontSize: '0.75rem', 
                  fontWeight: 700,
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4
                }}
              >
                ✅ Liberar Mesa
              </button>
              <button onClick={() => setSelectedBillTable(null)} style={{ background: '#334155', color: '#fff', padding: '6px 10px', borderRadius: 8, fontSize: '0.7rem', fontWeight: 600 }}>Fechar</button>
            </div>
          </div>
          {(() => {
            const list = tableHistories[selectedBillTable] || [];
            if (list.length === 0) return <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Nenhum pedido registrado.</p>;
            return (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {list.map((o: any) => (
                  <div key={o.id} className="order-ticket" style={{ borderColor: '#334155' }}>
                    <div className="ticket-header">
                      <div>
                        <span className="ticket-id">#{o.id}</span>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                          {new Date(o.created_at).toLocaleString()}
                        </div>
                      </div>
                      <div className={`status-pill ${
                        o.status === 'pendente' ? 'pending' :
                        o.status === 'preparando' ? 'preparing' :
                        o.status === 'pronto' ? 'ready' : 'delivered'
                      }`}>
                        {o.status}
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {o.items?.map((it: any, i: number) => (
                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem' }}>
                          <span style={{ fontWeight: 600 }}>{it.quantity}x</span>
                          <span style={{ flex: 1, marginLeft: 6 }}>{it.product?.name || it.name}</span>
                          <span style={{ color: 'var(--primary-gold)', fontWeight: 700 }}>R$ {parseFloat(it.price).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 6 }}>
                      <strong style={{ color: 'var(--primary-gold)', fontSize: '0.75rem' }}>Total: R$ {o.total}</strong>
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      )}
      
      {orders.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 20px' }}>
          <div style={{ fontSize: '4rem', marginBottom: '20px' }}>🍜</div>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem' }}>Nenhum pedido no momento</p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '8px' }}>
            Os pedidos aparecerão aqui em tempo real
          </p>
        </div>
      ) : (
        <>
        <div className="kanban-board">
          {columns.map(column => {
            const columnOrders = getOrdersByStatus(column.id);
            return (
              <div key={column.id} className="kanban-column">
                <div className="kanban-header" style={{ borderTopColor: column.color }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: '700', color: column.color }}>
                    {column.title}
                  </h3>
                  <span style={{ 
                    background: column.color, 
                    color: '#000', 
                    padding: '4px 10px', 
                    borderRadius: '50px', 
                    fontSize: '0.8rem',
                    fontWeight: '700'
                  }}>
                    {columnOrders.length}
                  </span>
                </div>
                <div className="kanban-content">
                  {columnOrders.map(order => {
                    const timeElapsed = getTimeElapsed(order.created_at);
                    const timeStyle = getTimeColor(timeElapsed);
                    
                    return (
                      <div key={order.id} className="kitchen-card">
                        <div className="k-card-header">
                          <span>Mesa #{order.tableId}</span>
                          <span className={`k-time ${timeStyle.className || ''}`} style={{ color: timeStyle.color, fontWeight: '700' }}>
                            {timeElapsed}min
                          </span>
                        </div>
                        <div className="k-items scrollable-items">
                          {order.items?.map((item: any, idx: number) => (
                            <div key={idx} className="k-item">
                              <span className="k-qty">{item.quantity}x</span>
                              <span>{item.product?.name || item.name}</span>
                            </div>
                          ))}
                        </div>
                        <div className="k-actions">
                          {can('kds_enabled') ? (
                            // PRO/ENTERPRISE: Workflow completo
                            <>
                              {order.status === 'pendente' && (
                                <button 
                                  className="k-btn start"
                                  onClick={() => updateOrderStatus(order.id, 'preparando')}
                                >
                                  🔥 Iniciar Preparo
                                </button>
                              )}
                              {order.status === 'preparando' && (
                                <button 
                                  className="k-btn ready"
                                  onClick={() => updateOrderStatus(order.id, 'pronto')}
                                >
                                  ✅ Marcar Pronto
                                </button>
                              )}
                              {order.status === 'pronto' && (
                                <button 
                                  className="k-btn deliver"
                                  onClick={() => updateOrderStatus(order.id, 'entregue')}
                                >
                                  🏁 Entregue
                                </button>
                              )}
                            </>
                          ) : (
                            // STARTER: Apenas marcar como entregue
                            order.status !== 'entregue' && (
                              <button 
                                className="k-btn deliver"
                                onClick={() => updateOrderStatus(order.id, 'entregue')}
                                style={{ width: '100%' }}
                              >
                                ✅ Marcar como Entregue
                              </button>
                            )
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {columnOrders.length === 0 && (
                    <div style={{ 
                      textAlign: 'center', 
                      padding: '40px 20px', 
                      color: 'var(--text-muted)',
                      fontSize: '0.9rem'
                    }}>
                      Nenhum pedido {column.id === 'pendente' ? 'recebido' : column.id === 'preparando' ? 'em preparo' : 'pronto'}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Histórico por mesa */}
        <div style={{ marginTop: 32 }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 12,
            borderBottom: '1px solid #334155',
            paddingBottom: 12
          }}>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.25rem', color: '#D4AF37' }}>
              📁 Pedidos por Mesa
            </h2>
            <button
              onClick={() => setShowRoomView(true)}
              style={{
                background: 'linear-gradient(135deg, var(--primary-gold) 0%, #FFD700 100%)',
                color: '#000',
                border: 'none',
                padding: '10px 20px',
                borderRadius: 10,
                fontSize: '0.9rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                boxShadow: '0 4px 12px rgba(212, 175, 55, 0.3)',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.05)';
                e.currentTarget.style.boxShadow = '0 6px 20px rgba(212, 175, 55, 0.5)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(212, 175, 55, 0.3)';
              }}
            >
              🏛️ Visão de Salão
              <span style={{ 
                background: 'rgba(0,0,0,0.2)', 
                padding: '2px 8px', 
                borderRadius: 6,
                fontSize: '0.75rem'
              }}>
                {Object.keys(tableHistories).length} mesas ativas
              </span>
            </button>
          </div>

          {/* Preview rápido: Primeiras 4 mesas com pedidos pendentes */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
            {Object.keys(tableHistories)
              .map(Number)
              .filter(mesa => {
                const list = tableHistories[mesa] || [];
                return list.some((o: any) => o.status !== 'entregue');
              })
              .slice(0, 4)
              .map(mesa => {
              const list = tableHistories[mesa] || [];
              const deliveredCount = list.filter((o: any) => o.status === 'entregue').length;
              const pendingCount = list.filter((o: any) => o.status !== 'entregue').length;
              const isOpen = !!expandedTables[mesa];
              return (
                <div key={mesa} style={{
                  background: '#1e293b',
                  border: '1px solid #334155',
                  borderRadius: 12,
                  overflow: 'hidden'
                }}>
                  <button
                    onClick={() => setExpandedTables(prev => ({ ...prev, [mesa]: !prev[mesa] }))}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      background: 'rgba(0,0,0,0.2)',
                      padding: '12px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      color: '#fff',
                      fontWeight: 700
                    }}
                  >
                    <span>📦 Mesa #{mesa}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ color: '#10b981' }}>✓ {deliveredCount}</span>
                      <span style={{ color: '#D4AF37' }}>• {pendingCount}</span>
                      <span style={{ color: '#94a3b8' }}>{isOpen ? '▲' : '▼'}</span>
                    </span>
                  </button>

                  {isOpen && (
                    <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {list.length === 0 ? (
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '12px 0' }}>
                          Nenhum pedido registrado para a mesa {mesa}
                        </div>
                      ) : (
                        list.map((o: any) => (
                          <div key={o.id} className="order-ticket">
                            <div className="ticket-header">
                              <div>
                                <span className="ticket-id">#{o.id}</span>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                  {new Date(o.created_at).toLocaleString()}
                                </div>
                              </div>
                              <div className={`status-pill ${
                                o.status === 'pendente' ? 'pending' :
                                o.status === 'preparando' ? 'preparing' :
                                o.status === 'pronto' ? 'ready' : 'delivered'
                              }`}>
                                {o.status}
                              </div>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                              {o.items?.map((it: any, i: number) => (
                                <div key={i} className="ticket-item">
                                  <span className="qty">{it.quantity}x</span>
                                  <span className="name">{it.product?.name || it.name}</span>
                                  <span>R$ {parseFloat(it.price).toFixed(2)}</span>
                                </div>
                              ))}
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                              <strong style={{ color: 'var(--primary-gold)' }}>Total: R$ {o.total}</strong>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Botão para ver todas as mesas se houver mais de 4 */}
          {Object.keys(tableHistories).length > 4 && (
            <div style={{ textAlign: 'center', marginTop: 16 }}>
              <button
                onClick={() => setShowRoomView(true)}
                style={{
                  background: 'rgba(212, 175, 55, 0.1)',
                  border: '1px dashed var(--primary-gold)',
                  color: 'var(--primary-gold)',
                  padding: '12px 24px',
                  borderRadius: 10,
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(212, 175, 55, 0.2)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(212, 175, 55, 0.1)';
                }}
              >
                Ver todas as {Object.keys(tableHistories).length} mesas →
              </button>
            </div>
          )}
        </div>

        {/* TOTAL de pedidos das últimas 24 horas - apenas PRO/ENTERPRISE */}
        {can('analytics_dashboard') && (
        <div style={{ marginTop: 32 }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 12,
            borderBottom: '1px solid #334155',
            paddingBottom: 12
          }}>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.25rem', color: '#D4AF37' }}>
              📊 TOTAL de pedidos das últimas 24 horas
            </h2>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Entregues no período
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
            <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: 16 }}>
              <div style={{ color: '#94a3b8', fontSize: '0.8rem' }}>Pedidos entregues</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>#{last24Totals.count}</div>
            </div>
            <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: 16 }}>
              <div style={{ color: '#94a3b8', fontSize: '0.8rem' }}>Faturamento (24h)</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#D4AF37' }}>R$ {last24Totals.amount.toFixed(2)}</div>
            </div>
          </div>

          {/* Por mesa */}
          <div style={{ marginTop: 16 }}>
            <h3 style={{ fontSize: '1rem', color: '#94a3b8', marginBottom: 8 }}>Por mesa</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
              {Object.keys(last24Totals.byTable).length === 0 ? (
                <div style={{ color: 'var(--text-muted)' }}>Nenhum pedido entregue nas últimas 24h.</div>
              ) : (
                Object.entries(last24Totals.byTable).map(([mesa, data]) => (
                  <div key={mesa} style={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 10, padding: 12, display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontWeight: 700 }}>Mesa #{mesa}</span>
                    <span style={{ color: '#94a3b8' }}>#{data.count} • <strong style={{ color: '#D4AF37' }}>R$ {data.amount.toFixed(2)}</strong></span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Lista recente */}
          <div style={{ marginTop: 16 }}>
            <h3 style={{ fontSize: '1rem', color: '#94a3b8', marginBottom: 8 }}>Entregues recentemente</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {last24Delivered.length === 0 ? (
                <div style={{ color: 'var(--text-muted)' }}>Nada entregue nas últimas 24h.</div>
              ) : (
                last24Delivered.slice(0, 10).map((o: any) => (
                  <div key={o.id} className="order-ticket">
                    <div className="ticket-header">
                      <div>
                        <span className="ticket-id">#{o.id}</span>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          Mesa #{o.tableId} • {new Date(o.created_at).toLocaleString()}
                        </div>
                      </div>
                      <div className="status-pill delivered">entregue</div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-muted)' }}>{o.items?.length || 0} itens</span>
                      <strong style={{ color: 'var(--primary-gold)' }}>R$ {parseFloat(o.total || '0').toFixed(2)}</strong>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
        )}
        </>
      )}

      {/* Clear All Modal */}
      {showClearModal && (
        <div className="modal-overlay" onClick={() => setShowClearModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '400px', textAlign: 'center' }}>
            <div className="modal-header" style={{ justifyContent: 'center', borderBottom: 'none', paddingBottom: 0 }}>
              <h3 style={{ color: '#ef4444', fontSize: '1.5rem' }}>⚠️ Atenção</h3>
            </div>
            <div className="modal-body">
              <p style={{ marginBottom: '20px', fontSize: '1rem' }}>
                Tem certeza que deseja limpar <strong>TODOS</strong> os pedidos e chamados do dia? Essa ação não pode ser desfeita.
              </p>
              <input 
                type="password" 
                placeholder="Senha de Confirmação" 
                value={clearPassword}
                onChange={(e) => setClearPassword(e.target.value)}
                style={{ 
                  width: '100%', 
                  padding: '12px', 
                  borderRadius: '8px', 
                  border: '1px solid #334155', 
                  background: '#0f172a', 
                  color: '#fff',
                  marginBottom: '20px',
                  fontSize: '1rem',
                  textAlign: 'center'
                }}
              />
              <div style={{ display: 'flex', gap: '12px' }}>
                <button className="btn-secondary" onClick={() => setShowClearModal(false)}>Cancelar</button>
                <button 
                  className="btn-primary" 
                  onClick={handleClearAll}
                  style={{ background: '#ef4444', color: '#fff', boxShadow: 'none' }}
                >
                  Confirmar Limpeza
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Release Table Modal */}
      {showReleaseModal && tableToRelease && (
        <div className="modal-overlay" onClick={() => setShowReleaseModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '400px', textAlign: 'center', borderTop: '3px solid #10b981' }}>
            <div className="modal-header" style={{ justifyContent: 'center', borderBottom: 'none', paddingBottom: 0 }}>
              <div style={{ fontSize: '3rem', marginBottom: '10px' }}>🧾</div>
            </div>
            <div className="modal-body">
              <h3 style={{ color: '#10b981', fontSize: '1.5rem', marginBottom: '8px' }}>Liberar Mesa #{tableToRelease}?</h3>
              <p style={{ marginBottom: '24px', fontSize: '1rem', color: 'var(--text-muted)' }}>
                Isso irá arquivar os pedidos atuais e resetar o cardápio para o próximo cliente.
              </p>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button className="btn-secondary" onClick={() => setShowReleaseModal(false)}>Cancelar</button>
                <button 
                  className="btn-primary" 
                  onClick={confirmReleaseTable}
                  style={{ background: '#10b981', color: '#fff', boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)' }}
                >
                  ✅ Confirmar Liberação
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Visão de Salão (Todas as Mesas) */}
      {showRoomView && (
        <div className="modal-overlay" onClick={() => setShowRoomView(false)}>
          <div 
            className="modal-content" 
            onClick={(e) => e.stopPropagation()} 
            style={{ 
              maxWidth: '95vw', 
              width: '1400px',
              maxHeight: '90vh',
              overflow: 'auto',
              borderTop: '3px solid var(--primary-gold)' 
            }}
          >
            <div className="modal-header">
              <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', color: 'var(--primary-gold)' }}>
                🏛️ Visão de Salão
              </h2>
              <button 
                onClick={() => setShowRoomView(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#94a3b8',
                  fontSize: '1.5rem',
                  cursor: 'pointer',
                  padding: 4,
                  lineHeight: 1
                }}
              >
                ✕
              </button>
            </div>
            <div className="modal-body" style={{ padding: '0 24px 24px' }}>
              <div style={{ 
                display: 'flex', 
                gap: 12, 
                marginBottom: 20,
                flexWrap: 'wrap',
                background: 'rgba(212, 175, 55, 0.05)',
                padding: 16,
                borderRadius: 10,
                border: '1px solid rgba(212, 175, 55, 0.2)'
              }}>
                <div style={{ 
                  flex: 1, 
                  minWidth: 200,
                  textAlign: 'center',
                  padding: 12,
                  background: 'rgba(239, 68, 68, 0.1)',
                  borderRadius: 8,
                  border: '1px solid rgba(239, 68, 68, 0.3)'
                }}>
                  <div style={{ fontSize: '2rem', marginBottom: 8 }}>🔴</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#ef4444' }}>
                    {Object.values(tableHistories).flat().filter((o: any) => o.status === 'pendente').length}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Pendentes</div>
                </div>
                <div style={{ 
                  flex: 1, 
                  minWidth: 200,
                  textAlign: 'center',
                  padding: 12,
                  background: 'rgba(251, 191, 36, 0.1)',
                  borderRadius: 8,
                  border: '1px solid rgba(251, 191, 36, 0.3)'
                }}>
                  <div style={{ fontSize: '2rem', marginBottom: 8 }}>🟡</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#fbbf24' }}>
                    {Object.values(tableHistories).flat().filter((o: any) => o.status === 'preparando').length}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Em Preparo</div>
                </div>
                <div style={{ 
                  flex: 1, 
                  minWidth: 200,
                  textAlign: 'center',
                  padding: 12,
                  background: 'rgba(16, 185, 129, 0.1)',
                  borderRadius: 8,
                  border: '1px solid rgba(16, 185, 129, 0.3)'
                }}>
                  <div style={{ fontSize: '2rem', marginBottom: 8 }}>🟢</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#10b981' }}>
                    {Object.values(tableHistories).flat().filter((o: any) => o.status === 'pronto').length}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Prontos</div>
                </div>
                <div style={{ 
                  flex: 1, 
                  minWidth: 200,
                  textAlign: 'center',
                  padding: 12,
                  background: 'rgba(212, 175, 55, 0.1)',
                  borderRadius: 8,
                  border: '1px solid rgba(212, 175, 55, 0.3)'
                }}>
                  <div style={{ fontSize: '2rem', marginBottom: 8 }}>🍽️</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary-gold)' }}>
                    {Object.keys(tableHistories).length}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Mesas Ativas</div>
                </div>
              </div>

              {/* Grid de TODAS as mesas */}
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', 
                gap: 16 
              }}>
                {Object.keys(tableHistories)
                  .map(Number)
                  .sort((a, b) => {
                    // Priorizar mesas com pendentes primeiro
                    const aPending = (tableHistories[a] || []).some((o: any) => o.status !== 'entregue');
                    const bPending = (tableHistories[b] || []).some((o: any) => o.status !== 'entregue');
                    if (aPending && !bPending) return -1;
                    if (!aPending && bPending) return 1;
                    return a - b;
                  })
                  .map(mesa => {
                    const list = tableHistories[mesa] || [];
                    const deliveredCount = list.filter((o: any) => o.status === 'entregue').length;
                    const pendingCount = list.filter((o: any) => o.status !== 'entregue').length;
                    const isOpen = !!expandedTables[mesa];
                    const hasPending = pendingCount > 0;
                    
                    return (
                      <div 
                        key={mesa} 
                        style={{
                          background: hasPending ? 'rgba(212, 175, 55, 0.05)' : '#1e293b',
                          border: hasPending ? '2px solid var(--primary-gold)' : '1px solid #334155',
                          borderRadius: 12,
                          overflow: 'hidden',
                          boxShadow: hasPending ? '0 0 20px rgba(212, 175, 55, 0.2)' : 'none'
                        }}
                      >
                        <button
                          onClick={() => setExpandedTables(prev => ({ ...prev, [mesa]: !prev[mesa] }))}
                          style={{
                            width: '100%',
                            textAlign: 'left',
                            background: hasPending ? 'rgba(212, 175, 55, 0.15)' : 'rgba(0,0,0,0.2)',
                            padding: '12px 14px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            color: '#fff',
                            fontWeight: 700,
                            border: 'none',
                            cursor: 'pointer'
                          }}
                        >
                          <span style={{ fontSize: '1.1rem' }}>
                            {hasPending ? '⚡' : '📦'} Mesa #{mesa}
                          </span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            {pendingCount > 0 && (
                              <span style={{ 
                                background: 'var(--primary-gold)', 
                                color: '#000',
                                padding: '2px 8px',
                                borderRadius: 6,
                                fontSize: '0.75rem',
                                fontWeight: 700
                              }}>
                                {pendingCount} ativo{pendingCount > 1 ? 's' : ''}
                              </span>
                            )}
                            <span style={{ color: '#10b981', fontSize: '0.9rem' }}>✓ {deliveredCount}</span>
                            <span style={{ color: '#94a3b8' }}>{isOpen ? '▲' : '▼'}</span>
                          </span>
                        </button>

                        {isOpen && (
                          <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {list.length === 0 ? (
                              <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '12px 0' }}>
                                Nenhum pedido registrado
                              </div>
                            ) : (
                              list.map((o: any) => (
                                <div 
                                  key={o.id} 
                                  className="order-ticket"
                                  style={{
                                    opacity: o.status === 'entregue' ? 0.5 : 1,
                                    filter: o.status === 'entregue' ? 'grayscale(0.5)' : 'none'
                                  }}
                                >
                                  <div className="ticket-header">
                                    <div>
                                      <span className="ticket-id">#{o.id}</span>
                                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                        {new Date(o.created_at).toLocaleString('pt-BR', { 
                                          hour: '2-digit', 
                                          minute: '2-digit' 
                                        })}
                                      </div>
                                    </div>
                                    <div className={`status-pill ${
                                      o.status === 'pendente' ? 'pending' :
                                      o.status === 'preparando' ? 'preparing' :
                                      o.status === 'pronto' ? 'ready' : 'delivered'
                                    }`}>
                                      {o.status}
                                    </div>
                                  </div>
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                    {o.items?.map((it: any, i: number) => (
                                      <div key={i} className="ticket-item">
                                        <span className="qty">{it.quantity}x</span>
                                        <span className="name">{it.product?.name || it.name}</span>
                                      </div>
                                    ))}
                                  </div>
                                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                                    <strong style={{ color: 'var(--primary-gold)', fontSize: '0.9rem' }}>
                                      R$ {o.total}
                                    </strong>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>

              {Object.keys(tableHistories).length === 0 && (
                <div style={{ 
                  textAlign: 'center', 
                  padding: '60px 20px',
                  color: 'var(--text-muted)',
                  fontSize: '1.1rem'
                }}>
                  <div style={{ fontSize: '4rem', marginBottom: 16, opacity: 0.3 }}>🏛️</div>
                  <p>Nenhuma mesa ativa no momento</p>
                  <p style={{ fontSize: '0.9rem', marginTop: 8 }}>
                    Pedidos aparecerão aqui automaticamente quando os clientes fizerem pedidos
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
