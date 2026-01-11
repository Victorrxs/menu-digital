/**
 * Sistema de Segurança de Sessão para Mesas
 * Gera e valida tokens únicos por mesa/sessão
 */

interface SessionToken {
  tableNumber: string;
  token: string;
  expiresAt: number; // timestamp
  createdAt: number;
}

// Gerar token único para sessão
export function generateSessionToken(tableNumber: string): SessionToken {
  const token = generateRandomToken();
  const now = Date.now();
  const expiresAt = now + (8 * 60 * 60 * 1000); // 8 horas de expiração
  
  const sessionToken: SessionToken = {
    tableNumber,
    token,
    expiresAt,
    createdAt: now
  };
  
  // Salvar no localStorage
  localStorage.setItem(`session_token_mesa_${tableNumber}`, JSON.stringify(sessionToken));
  
  return sessionToken;
}

// Validar token de sessão
export function validateSessionToken(tableNumber: string, token: string): boolean {
  const stored = localStorage.getItem(`session_token_mesa_${tableNumber}`);
  
  if (!stored) return false;
  
  try {
    const sessionToken: SessionToken = JSON.parse(stored);
    
    // Verificar se o token corresponde
    if (sessionToken.token !== token) {
      console.warn('Token inválido para mesa', tableNumber);
      return false;
    }
    
    // Verificar se não expirou
    if (Date.now() > sessionToken.expiresAt) {
      console.warn('Token expirado para mesa', tableNumber);
      clearSessionToken(tableNumber);
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Erro ao validar token:', error);
    return false;
  }
}

// Obter token existente
export function getSessionToken(tableNumber: string): SessionToken | null {
  const stored = localStorage.getItem(`session_token_mesa_${tableNumber}`);
  
  if (!stored) return null;
  
  try {
    const sessionToken: SessionToken = JSON.parse(stored);
    
    // Verificar se não expirou
    if (Date.now() > sessionToken.expiresAt) {
      clearSessionToken(tableNumber);
      return null;
    }
    
    return sessionToken;
  } catch {
    return null;
  }
}

// Limpar token de sessão
export function clearSessionToken(tableNumber: string): void {
  localStorage.removeItem(`session_token_mesa_${tableNumber}`);
}

// Gerar QR Code URL com token
export function generateSecureTableUrl(tableNumber: string, baseUrl: string = window.location.origin): string {
  const sessionToken = getSessionToken(tableNumber) || generateSessionToken(tableNumber);
  return `${baseUrl}/menu?mesa=${tableNumber}&token=${sessionToken.token}`;
}

// Verificar acesso à mesa (middleware)
export function checkTableAccess(tableNumber: string, tokenFromUrl?: string): {
  authorized: boolean;
  message?: string;
} {
  if (!tableNumber) {
    return { authorized: false, message: 'Mesa não especificada' };
  }
  
  // Se não há token na URL, verificar se já existe sessão válida
  if (!tokenFromUrl) {
    const existingToken = getSessionToken(tableNumber);
    if (existingToken) {
      return { authorized: true };
    }
    return { authorized: false, message: 'Token de acesso necessário' };
  }
  
  // Validar token da URL
  const isValid = validateSessionToken(tableNumber, tokenFromUrl);
  
  if (!isValid) {
    return { authorized: false, message: 'Token inválido ou expirado' };
  }
  
  return { authorized: true };
}

// Gerar token aleatório seguro
function generateRandomToken(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

// Renovar token (antes de expirar)
export function renewSessionToken(tableNumber: string): SessionToken | null {
  const existing = getSessionToken(tableNumber);
  
  if (!existing) return null;
  
  // Renovar se estiver próximo da expiração (menos de 1 hora)
  const timeLeft = existing.expiresAt - Date.now();
  const oneHour = 60 * 60 * 1000;
  
  if (timeLeft < oneHour) {
    console.log('Renovando token de sessão para mesa', tableNumber);
    return generateSessionToken(tableNumber);
  }
  
  return existing;
}

// Hook para verificar expiração periodicamente
export function startTokenExpirationCheck(tableNumber: string, onExpire: () => void): () => void {
  const intervalId = setInterval(() => {
    const token = getSessionToken(tableNumber);
    
    if (!token) {
      console.warn('Token expirado - encerrando sessão');
      onExpire();
      clearInterval(intervalId);
    } else {
      // Auto-renovar se necessário
      renewSessionToken(tableNumber);
    }
  }, 5 * 60 * 1000); // Verificar a cada 5 minutos
  
  // Retornar função de cleanup
  return () => clearInterval(intervalId);
}
