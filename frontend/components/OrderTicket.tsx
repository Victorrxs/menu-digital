import React from 'react';
import { getElapsedMinutes } from '../lib/utils';

export default function OrderTicket({ order }: { order: any }) {
  const elapsed = getElapsedMinutes(order.created_at);
  
  return (
    <div className="kitchen-card">
      <div className="k-card-header">
        <span>Mesa {order.tableId}</span>
        <span className="k-time">{elapsed}min atrás</span>
      </div>
      <div className="k-items">
        {order.items?.map((it: any, idx: number) => (
          <div key={it.id || idx} className="k-item">
            <span className="k-qty">{it.quantity}x</span>
            <span>{it.name || it.product?.name || 'Produto'}</span>
            <span className="k-price">R$ {(parseFloat(it.price || 0) * it.quantity).toFixed(2)}</span>
          </div>
        ))}
      </div>
      <div className="k-total" style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.1)', fontWeight: 'bold', fontSize: '1.1rem' }}>
        Total: R$ {order.total}
      </div>
      <div className="k-actions">
        <button className="k-btn start">Iniciar</button>
      </div>
    </div>
  );
}
