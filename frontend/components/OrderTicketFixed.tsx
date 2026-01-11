/**
 * 🎫 ORDER TICKET - KDS com Cores por Tempo
 * 
 * Componente visual para cozinha com indicador de urgência
 */

import React, { useState, useEffect } from 'react';

interface OrderTicketProps {
  order: {
    id: string;
    tableId?: number;
    status: string;
    created_at: string;
    items?: Array<{
      id: string;
      quantity: number;
      product?: {
        name: string;
      };
      name?: string;
    }>;
    table?: {
      number: number;
    };
  };
  onStatusChange?: (orderId: string, newStatus: string) => void;
}

export default function OrderTicket({ order, onStatusChange }: OrderTicketProps) {
  const [elapsedMinutes, setElapsedMinutes] = useState(0);

  // Guard Clause: Verifica se o pedido existe
  if (!order) {
    return null;
  }

  // Calcula tempo decorrido desde a criação do pedido
  useEffect(() => {
    if (!order.created_at) return;

    const calculateTime = () => {
      const now = new Date();
      const created = new Date(order.created_at);
      const diff = Math.floor((now.getTime() - created.getTime()) / 60000); // Diferença em minutos
      setElapsedMinutes(diff >= 0 ? diff : 0);
    };

    calculateTime(); // Calcula imediatamente na montagem
    
    const interval = setInterval(calculateTime, 10000); // Atualiza a cada 10s
    return () => clearInterval(interval);
  }, [order.created_at]);

  // 🚦 Lógica de Cores (Sinal de Trânsito)
  const getStatusColor = () => {
    if (elapsedMinutes >= 20) {
      return {
        border: 'border-red-500',
        bg: 'bg-red-900/20',
        text: 'text-red-400',
        animation: 'animate-pulse',
        label: '🔴 CRÍTICO'
      };
    }
    if (elapsedMinutes >= 10) {
      return {
        border: 'border-amber-500',
        bg: 'bg-amber-900/10',
        text: 'text-amber-400',
        animation: '',
        label: '⚠️ ATENÇÃO'
      };
    }
    return {
      border: 'border-green-500',
      bg: 'bg-slate-800',
      text: 'text-green-400',
      animation: '',
      label: '✅ OK'
    };
  };

  const colorScheme = getStatusColor();
  const tableNumber = order.table?.number || order.tableId || '?';

  return (
    <div 
      className={`p-4 rounded-xl border-l-4 ${colorScheme.border} ${colorScheme.bg} ${colorScheme.animation} shadow-lg flex flex-col gap-3`}
      style={{
        background: colorScheme.bg === 'bg-slate-800' ? '#1e293b' : undefined
      }}
    >
      
      {/* Header do Ticket */}
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-xl font-bold text-white">
            Mesa {tableNumber}
          </h3>
          <span className="text-xs text-slate-400">
            #{order.id ? order.id.slice(0, 8) : '---'}
          </span>
        </div>
        <div className="text-right">
          <span className={`text-2xl font-mono font-bold ${colorScheme.text}`}>
            {elapsedMinutes}'
          </span>
          <p className="text-xs text-slate-400">minutos</p>
          <span className={`text-xs font-bold ${colorScheme.text}`}>
            {colorScheme.label}
          </span>
        </div>
      </div>

      <hr className="border-white/10" />

      {/* Lista de Itens */}
      <div className="space-y-2">
        {order.items && order.items.length > 0 ? (
          order.items.map((item, index) => (
            <div key={item.id || index} className="flex gap-2 items-center text-slate-200">
              <div className="w-6 h-6 bg-slate-700 rounded flex items-center justify-center text-xs font-bold">
                {item.quantity}x
              </div>
              <span className={item.quantity > 1 ? 'font-bold text-amber-400' : ''}>
                {item.product?.name || item.name || 'Item desconhecido'}
              </span>
            </div>
          ))
        ) : (
          <p className="text-xs text-slate-500">Sem itens</p>
        )}
      </div>

      {/* Ações */}
      {onStatusChange && (
        <div className="mt-2 pt-2 border-t border-white/5 flex gap-2">
          {order.status === 'pendente' && (
            <button 
              onClick={() => onStatusChange(order.id, 'preparando')}
              className="flex-1 py-2 bg-slate-700 hover:bg-slate-600 rounded text-sm font-bold transition-colors text-white"
            >
              🔥 Iniciar
            </button>
          )}
          {order.status === 'preparando' && (
            <button 
              onClick={() => onStatusChange(order.id, 'pronto')}
              className="flex-1 py-2 bg-amber-600 hover:bg-amber-500 rounded text-sm font-bold text-white transition-colors"
            >
              ✅ Marcar Pronto
            </button>
          )}
          {order.status === 'pronto' && (
            <button 
              onClick={() => onStatusChange(order.id, 'entregue')}
              className="flex-1 py-2 bg-green-600 hover:bg-green-500 rounded text-sm font-bold text-white transition-colors"
            >
              🏁 Entregar
            </button>
          )}
        </div>
      )}
    </div>
  );
}
