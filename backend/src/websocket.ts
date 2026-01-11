/**
 * 🔌 WEBSOCKETS PARA SINCRONIZAÇÃO REAL-TIME
 * 
 * Backend Socket.io para "Modo Galera"
 * Sincroniza carrinho entre múltiplos dispositivos na mesma mesa
 */

import express from 'express';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import type { Socket } from 'socket.io';

// Tipos
interface TableSession {
  tableId: string;
  restaurantId: string;
  sessionToken: string;
  users: Map<string, UserInfo>;
  cart: CartItem[];
  lastActivity: Date;
}

interface UserInfo {
  userId: string;
  name: string;
  avatar: string;
  joinedAt: Date;
  isActive: boolean;
}

interface CartItem {
  id: string;
  productId: string;
  name: string;
  quantity: number;
  price: number;
  addedBy: string; // userId
  addedAt: Date;
}

interface CartUpdate {
  action: 'add' | 'remove' | 'update' | 'clear';
  item?: CartItem;
  itemId?: string;
  userId: string;
  timestamp: Date;
}

// Armazenamento em memória (substituir por Redis em produção)
const activeSessions = new Map<string, TableSession>();

/**
 * Inicializa Socket.io no servidor Express
 */
export function setupWebSocket(app: express.Application): http.Server {
  const server = http.createServer(app);
  
  const io = new SocketIOServer(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:3001',
      methods: ['GET', 'POST'],
      credentials: true
    },
    pingTimeout: 60000,
    pingInterval: 25000
  });

  // Middleware de autenticação
  io.use((socket, next) => {
    const { restaurantId, tableId, sessionToken, userId, userName } = socket.handshake.auth;
    
    if (!restaurantId || !tableId || !sessionToken || !userId) {
      return next(new Error('Informações de sessão inválidas'));
    }
    
    // Anexar dados ao socket
    socket.data = {
      restaurantId,
      tableId,
      sessionToken,
      userId,
      userName: userName || 'Usuário'
    };
    
    next();
  });

  // Conexão
  io.on('connection', (socket: Socket) => {
    const { restaurantId, tableId, sessionToken, userId, userName } = socket.data;
    const sessionKey = `${restaurantId}:${tableId}:${sessionToken}`;
    
    console.log(`🔌 Cliente conectado: ${userName} (${userId}) na mesa ${tableId}`);
    
    // Entrar na sala da mesa
    socket.join(sessionKey);
    
    // Inicializar sessão se não existir
    if (!activeSessions.has(sessionKey)) {
      activeSessions.set(sessionKey, {
        tableId,
        restaurantId,
        sessionToken,
        users: new Map(),
        cart: [],
        lastActivity: new Date()
      });
    }
    
    const session = activeSessions.get(sessionKey)!;
    
    // Registrar usuário
    session.users.set(userId, {
      userId,
      name: userName,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${userId}`,
      joinedAt: new Date(),
      isActive: true
    });
    
    // Notificar outros usuários
    socket.to(sessionKey).emit('user:joined', {
      userId,
      userName,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${userId}`,
      totalUsers: session.users.size
    });
    
    // Enviar estado atual para o novo usuário
    socket.emit('session:init', {
      users: Array.from(session.users.values()),
      cart: session.cart,
      tableId,
      sessionToken
    });

    // ==================== EVENTOS DE CARRINHO ====================
    
    /**
     * Adicionar item ao carrinho
     */
    socket.on('cart:add', (data: { item: CartItem }) => {
      const session = activeSessions.get(sessionKey);
      if (!session) return;
      
      const newItem = {
        ...data.item,
        addedBy: userId,
        addedAt: new Date()
      };
      
      session.cart.push(newItem);
      session.lastActivity = new Date();
      
      // Broadcast para todos na mesa
      io.to(sessionKey).emit('cart:updated', {
        action: 'add',
        item: newItem,
        cart: session.cart,
        updatedBy: userName
      });
      
      console.log(`🛒 ${userName} adicionou: ${newItem.name}`);
    });

    /**
     * Remover item do carrinho
     */
    socket.on('cart:remove', (data: { itemId: string }) => {
      const session = activeSessions.get(sessionKey);
      if (!session) return;
      
      const itemIndex = session.cart.findIndex(item => item.id === data.itemId);
      if (itemIndex === -1) return;
      
      const removedItem = session.cart[itemIndex];
      session.cart.splice(itemIndex, 1);
      session.lastActivity = new Date();
      
      io.to(sessionKey).emit('cart:updated', {
        action: 'remove',
        itemId: data.itemId,
        cart: session.cart,
        updatedBy: userName
      });
      
      console.log(`🗑️ ${userName} removeu: ${removedItem.name}`);
    });

    /**
     * Atualizar quantidade
     */
    socket.on('cart:update', (data: { itemId: string; quantity: number }) => {
      const session = activeSessions.get(sessionKey);
      if (!session) return;
      
      const item = session.cart.find(item => item.id === data.itemId);
      if (!item) return;
      
      item.quantity = data.quantity;
      session.lastActivity = new Date();
      
      io.to(sessionKey).emit('cart:updated', {
        action: 'update',
        item,
        cart: session.cart,
        updatedBy: userName
      });
    });

    /**
     * Limpar carrinho (após pedido enviado)
     */
    socket.on('cart:clear', () => {
      const session = activeSessions.get(sessionKey);
      if (!session) return;
      
      session.cart = [];
      session.lastActivity = new Date();
      
      io.to(sessionKey).emit('cart:updated', {
        action: 'clear',
        cart: [],
        updatedBy: userName
      });
      
      console.log(`🧹 ${userName} limpou o carrinho`);
    });

    // ==================== EVENTOS DE USUÁRIO ====================
    
    /**
     * Atualizar status de digitação
     */
    socket.on('user:typing', () => {
      socket.to(sessionKey).emit('user:typing', {
        userId,
        userName
      });
    });

    /**
     * Atualizar avatar/nome
     */
    socket.on('user:update', (data: { name?: string; avatar?: string }) => {
      const session = activeSessions.get(sessionKey);
      if (!session) return;
      
      const user = session.users.get(userId);
      if (!user) return;
      
      if (data.name) user.name = data.name;
      if (data.avatar) user.avatar = data.avatar;
      
      io.to(sessionKey).emit('user:updated', {
        userId,
        name: user.name,
        avatar: user.avatar
      });
    });

    // ==================== DESCONEXÃO ====================
    
    socket.on('disconnect', () => {
      console.log(`🔌 Cliente desconectado: ${userName} (${userId})`);
      
      const session = activeSessions.get(sessionKey);
      if (!session) return;
      
      // Marcar como inativo (não remover imediatamente)
      const user = session.users.get(userId);
      if (user) {
        user.isActive = false;
      }
      
      // Notificar outros
      socket.to(sessionKey).emit('user:left', {
        userId,
        userName,
        totalUsers: Array.from(session.users.values()).filter(u => u.isActive).length
      });
      
      // Limpar sessões antigas (mais de 2 horas inativas)
      cleanupInactiveSessions();
    });
  });

  /**
   * Limpar sessões inativas
   */
  function cleanupInactiveSessions() {
    const TWO_HOURS = 2 * 60 * 60 * 1000;
    const now = new Date();
    
    activeSessions.forEach((session, key) => {
      const timeSinceActivity = now.getTime() - session.lastActivity.getTime();
      const activeUsers = Array.from(session.users.values()).filter(u => u.isActive);
      
      // Remover se sem usuários ativos OU inativa há mais de 2h
      if (activeUsers.length === 0 || timeSinceActivity > TWO_HOURS) {
        console.log(`🧹 Limpando sessão inativa: ${key}`);
        activeSessions.delete(key);
      }
    });
  }

  // Limpeza periódica a cada 15 minutos
  setInterval(cleanupInactiveSessions, 15 * 60 * 1000);

  return server;
}

/**
 * Obter estatísticas em tempo real
 */
export function getSocketStats() {
  return {
    activeSessions: activeSessions.size,
    totalUsers: Array.from(activeSessions.values()).reduce(
      (sum, session) => sum + session.users.size,
      0
    ),
    sessions: Array.from(activeSessions.entries()).map(([key, session]) => ({
      key,
      tableId: session.tableId,
      restaurantId: session.restaurantId,
      users: session.users.size,
      cartItems: session.cart.length,
      lastActivity: session.lastActivity
    }))
  };
}

export default setupWebSocket;
