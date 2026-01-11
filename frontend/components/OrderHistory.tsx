import React from 'react';

interface OrderHistoryProps {
  orders: any[];
  billRequestedAt?: string | null;
  onRequestBill?: () => void;
  onCancelBill?: () => void;
  onCancelItem?: (orderId: string, itemIndex: number) => void;
  onReportProblem?: (orderId: string) => void;
  onSuggestDessert?: () => void;
  isStarterPlan?: boolean; // Plano STARTER - apenas status "Novo" e "Entregue"
}

export default function OrderHistory({ orders, billRequestedAt, onRequestBill, onCancelBill, onCancelItem, onReportProblem, onSuggestDessert, isStarterPlan = false }: OrderHistoryProps) {
  if (!orders || orders.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <div style={{ fontSize: '3rem', marginBottom: '16px' }}>📋</div>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Você ainda não fez pedidos</p>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '8px' }}>Seus pedidos aparecerão aqui</p>
      </div>
    );
  }

  const getStatusInfo = (status: string) => {
    // Para plano STARTER: apenas "Novo" e "Entregue"
    if (isStarterPlan) {
      if (status === 'entregue' || status === 'finalizado_pgto') {
        return { label: '✅ Entregue', color: 'delivered', icon: '✅' };
      }
      // pendente, preparando, pronto = todos aparecem como "Novo"
      return { label: '🆕 Novo', color: 'pending', icon: '🆕' };
    }
    
    // Para planos PRO/ENTERPRISE: status completo
    const statusMap: Record<string, { label: string; color: string; icon: string }> = {
      'pendente': { label: '🕒 Enviado', color: 'pending', icon: '🕐' },
      'preparando': { label: '🔥 Preparando', color: 'preparing', icon: '🔥' },
      'pronto': { label: '✅ Pronto', color: 'ready', icon: '✅' },
      'entregue': { label: '🏁 Entregue', color: 'delivered', icon: '✅' },
      'finalizado_pgto': { label: 'Finalizado', color: 'delivered', icon: '✅' }
    };
    return statusMap[status] || { label: status, color: 'pending', icon: '📍' };
  };

  const grandTotal = orders.reduce((acc, order) => acc + parseFloat(order.total || 0), 0);

  return (
    <div className="orders-view animate-fade-in">
      <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.8rem', marginBottom: '20px', color: '#D4AF37' }}>
        Sua Comanda
      </h2>
      
      {orders.map((order: any) => {
        const statusInfo = getStatusInfo(order.status);
        return (
          <div key={order.id} className="order-ticket">
            <div className="ticket-header">
              <span className="ticket-id">#{order.id?.substring(0, 8) || 'N/A'}</span>
              <div className={`status-pill ${statusInfo.color}`}>
                <span>{statusInfo.icon}</span>
                <span>{statusInfo.label}</span>
              </div>
            </div>
            <div className="ticket-items">
              {order.items?.map((item: any, idx: number) => (
                <div key={idx} className="ticket-item">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                    <span className="qty">{item.quantity}x</span>
                    <span className="name">{item.product?.name || item.name || 'Produto'}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span className="subtotal">
                      R$ {(parseFloat(item.product?.price || item.price || 0) * item.quantity).toFixed(2)}
                    </span>
                    {order.status === 'pendente' && onCancelItem && (
                      <button 
                        className="btn-item-cancel"
                        onClick={() => onCancelItem(order.id, idx)}
                        title="Cancelar Item"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px', paddingTop: '12px', borderTop: '1px dashed #475569' }}>
              {order.status === 'entregue' && onReportProblem && (
                <button 
                  className="btn-link-problem"
                  onClick={() => onReportProblem(order.id)}
                >
                  ⚠️ Problema?
                </button>
              )}
              <strong style={{ color: '#D4AF37', marginLeft: 'auto' }}>
                R$ {parseFloat(order.total || 0).toFixed(2)}
              </strong>
            </div>
          </div>
        );
      })}
      
      <div className="bill-panel">
        <div className="total">
          <span>Total Consumido</span>
          <span>R$ {grandTotal.toFixed(2)}</span>
        </div>
        <p className="tax-note">*Taxa de serviço (10%) não inclusa</p>
        
        {billRequestedAt && (
          <div style={{ marginTop: 12, fontSize: '0.8rem', color: 'var(--text-muted)', background: '#0f172a', padding: '10px 12px', borderRadius: 10, border: '1px solid #334155', textAlign: 'center' }}>
            Conta solicitada às <strong style={{ color: 'var(--primary-gold)' }}>{new Date(billRequestedAt).toLocaleTimeString()}</strong>.
            <p style={{ fontSize: '0.75rem', marginTop: '8px', color: '#94a3b8' }}>
              ⏳ Enquanto aguarda, que tal uma sobremesa?
            </p>
          </div>
        )}
        
        {billRequestedAt ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
            {onSuggestDessert && (
              <button 
                className="btn-primary" 
                style={{ 
                  width: '100%',
                  background: 'linear-gradient(135deg, #D4AF37 0%, #F4D03F 100%)',
                  color: '#000', 
                  fontWeight: 700,
                  padding: '16px',
                  borderRadius: '12px',
                  fontSize: '1rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  border: 'none',
                  boxShadow: '0 4px 12px rgba(212, 175, 55, 0.4)',
                  animation: 'pulse 2s ease-in-out infinite'
                }} 
                onClick={onSuggestDessert}
              >
                🍰 Ver Sobremesas
              </button>
            )}
            
            <button 
              className="btn-secondary" 
              style={{ 
                width: '100%',
                background: '#1e293b', 
                border: '2px solid #64748b',
                color: '#f1f5f9', 
                fontWeight: 600,
                padding: '14px',
                borderRadius: '12px',
                fontSize: '0.95rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }} 
              onClick={onCancelBill}
            >
              🍽️ Voltar ao Cardápio
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div style={{ marginTop: 12, fontSize: '0.75rem', color: 'var(--text-muted)' }}>Faça um pedido para solicitar a conta.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '12px' }}>
            {onSuggestDessert && (
              <button 
                className="btn-secondary" 
                style={{ 
                  width: '100%',
                  background: '#1e293b', 
                  border: '2px solid #D4AF37',
                  color: '#D4AF37', 
                  fontWeight: 700,
                  padding: '16px',
                  borderRadius: '12px',
                  fontSize: '0.95rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }} 
                onClick={onSuggestDessert}
              >
                🍰 Quer uma sobremesa?
              </button>
            )}
            <button 
              className="btn-pay" 
              style={{ 
                width: '100%',
                background: 'var(--primary-gold)', 
                color: '#000', 
                fontWeight: 700,
                padding: '16px',
                borderRadius: '12px',
                fontSize: '1rem'
              }} 
              onClick={onRequestBill}
            >
              💳 Solicitar Conta
            </button>
          </div>
        )}
        
        {/* Botão Voltar ao Cardápio - sempre visível */}
        {orders.length > 0 && !billRequestedAt && (
          <button 
            className="btn-secondary" 
            style={{ 
              width: '100%',
              background: 'transparent', 
              border: '2px solid #475569',
              color: '#94a3b8', 
              fontWeight: 600,
              padding: '12px',
              borderRadius: '12px',
              fontSize: '0.9rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              marginTop: '12px'
            }} 
            onClick={onCancelBill}
          >
            🍽️ Voltar ao Cardápio
          </button>
        )}
      </div>
    </div>
  );
}
