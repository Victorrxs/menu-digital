/**
 * 🎣 HOOK: useRealtimeCart
 * 
 * Sincronização Real-Time do carrinho via WebSockets
 * Substitui o localStorage polling do Modo Galera
 */

import { useEffect, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { toast } from 'sonner';

interface User {
  id: string;
  name: string;
  initials: string;
  joinedAt: string;
}

interface CartOwnership {
  [productId: string]: {
    userId: string;
    userName: string;
    addedAt: string;
  };
}

interface UseRealtimeCartProps {
  tableNumber: number | null;
  currentUser: User | null;
  onCartUpdate: (cart: Record<string, number>, ownership: CartOwnership) => void;
  onUserJoined: (user: User) => void;
  onUserLeft: (socketId: string) => void;
  onOrderConfirmed: (order: any) => void;
  onWaiterArrived: () => void;
}

export function useRealtimeCart({
  tableNumber,
  currentUser,
  onCartUpdate,
  onUserJoined,
  onUserLeft,
  onOrderConfirmed,
  onWaiterArrived
}: UseRealtimeCartProps) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  // Inicializar WebSocket
  useEffect(() => {
    if (!tableNumber || !currentUser) return;

    const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:4000';
    
    const newSocket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5
    });

    newSocket.on('connect', () => {
      console.log('✅ WebSocket conectado:', newSocket.id);
      setIsConnected(true);
      toast.success('🔗 Sincronização em tempo real ativa!');
      
      // Entrar na sala da mesa
      newSocket.emit('join-table', {
        tableNumber,
        user: currentUser
      });
    });

    newSocket.on('disconnect', () => {
      console.log('❌ WebSocket desconectado');
      setIsConnected(false);
      toast.warning('🔴 Modo offline - mudanças serão sincronizadas ao reconectar');
    });

    newSocket.on('reconnect', (attemptNumber) => {
      console.log(`🔄 Reconectado após ${attemptNumber} tentativa(s)`);
      toast.success('✅ Reconectado!');
      
      // Re-entrar na sala
      newSocket.emit('join-table', {
        tableNumber,
        user: currentUser
      });
    });

    // Novo usuário entrou na mesa
    newSocket.on('user-joined', (user: User) => {
      console.log('👤 Novo usuário:', user.name);
      toast.info(`👋 ${user.name} entrou na mesa!`, {
        icon: '👤'
      });
      onUserJoined(user);
    });

    // Usuário saiu da mesa
    newSocket.on('user-left', ({ socketId, timestamp }) => {
      console.log('👋 Usuário saiu:', socketId);
      onUserLeft(socketId);
    });

    // Carrinho sincronizado de outro dispositivo
    newSocket.on('cart-synced', ({ cart, cartOwnership, updatedBy, timestamp }) => {
      if (updatedBy !== currentUser.id) {
        console.log('🛒 Carrinho atualizado por outro usuário');
        onCartUpdate(cart, cartOwnership);
      }
    });

    // Item adicionado (feedback visual)
    newSocket.on('item-added-notification', ({ productName, userName, timestamp }) => {
      if (userName !== currentUser.name) {
        toast.info(`${userName} adicionou ${productName}`, {
          icon: '✨',
          duration: 3000
        });
      }
    });

    // Pedido confirmado
    newSocket.on('order-confirmed', (order) => {
      console.log('📋 Pedido confirmado:', order.orderId);
      onOrderConfirmed(order);
    });

    // Status do pedido atualizado
    newSocket.on('order-status-changed', ({ orderId, newStatus, timestamp }) => {
      console.log(`🔄 Pedido ${orderId} -> ${newStatus}`);
      
      const statusMessages: Record<string, string> = {
        preparando: '🔥 Seu pedido está sendo preparado!',
        pronto: '✅ Seu pedido está pronto!',
        entregue: '🎉 Bom apetite!'
      };
      
      if (statusMessages[newStatus]) {
        toast.success(statusMessages[newStatus]);
      }
    });

    // Garçom chegou
    newSocket.on('waiter-arrived', ({ timestamp }) => {
      console.log('✅ Garçom atendeu');
      onWaiterArrived();
      toast.success('✅ Garçom a caminho!');
    });

    setSocket(newSocket);

    // Cleanup
    return () => {
      newSocket.close();
    };
  }, [tableNumber, currentUser]);

  // Função para sincronizar carrinho
  const syncCart = useCallback((cart: Record<string, number>, cartOwnership: CartOwnership) => {
    if (!socket || !isConnected || !tableNumber || !currentUser) return;

    socket.emit('cart-update', {
      tableNumber,
      cart,
      cartOwnership,
      userId: currentUser.id
    });
  }, [socket, isConnected, tableNumber, currentUser]);

  // Função para notificar item adicionado
  const notifyItemAdded = useCallback((productId: string, productName: string) => {
    if (!socket || !isConnected || !tableNumber || !currentUser) return;

    socket.emit('item-added', {
      tableNumber,
      productId,
      productName,
      userName: currentUser.name
    });
  }, [socket, isConnected, tableNumber, currentUser]);

  // Função para enviar pedido
  const sendOrder = useCallback((order: any) => {
    if (!socket || !isConnected || !tableNumber) return;

    socket.emit('order-placed', {
      tableNumber,
      order
    });
  }, [socket, isConnected, tableNumber]);

  // Função para chamar garçom
  const callWaiter = useCallback((reason: string) => {
    if (!socket || !isConnected || !tableNumber || !currentUser) return;

    socket.emit('waiter-call', {
      tableNumber,
      reason,
      userName: currentUser.name
    });
  }, [socket, isConnected, tableNumber, currentUser]);

  return {
    isConnected,
    syncCart,
    notifyItemAdded,
    sendOrder,
    callWaiter
  };
}
