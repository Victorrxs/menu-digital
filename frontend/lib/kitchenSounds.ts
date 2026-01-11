/**
 * 🔊 SISTEMA DE SONS DO KDS (Kitchen Display System)
 * 
 * Sons diferentes para tipos de pedidos:
 * - Comida: Som de sino tradicional
 * - Bebida: Som de notificação rápida
 * - Garçom: Som distinto
 */

export type OrderCategory = 'food' | 'beverage' | 'waiter' | 'urgent';

interface SoundConfig {
  url: string;
  volume: number;
  description: string;
}

const SOUNDS: Record<OrderCategory, SoundConfig> = {
  food: {
    url: 'https://actions.google.com/sounds/v1/alarms/dinner_bell_triangle.ogg',
    volume: 1.0,
    description: 'Sino de refeição (pedidos de comida)'
  },
  beverage: {
    url: 'https://actions.google.com/sounds/v1/tools/glass_clinks.ogg',
    volume: 0.8,
    description: 'Taças tilintando (pedidos de bebida)'
  },
  waiter: {
    url: 'https://actions.google.com/sounds/v1/cartoon/cartoon_boing.ogg',
    volume: 0.9,
    description: 'Boing (chamado de garçom)'
  },
  urgent: {
    url: 'https://actions.google.com/sounds/v1/alarms/beep_short.ogg',
    volume: 1.0,
    description: 'Beep urgente (pedidos com >20min)'
  }
};

/**
 * Toca som baseado no tipo de pedido
 */
export function playKitchenSound(category: OrderCategory) {
  try {
    const config = SOUNDS[category];
    const audio = new Audio(config.url);
    audio.volume = config.volume;
    
    audio.play().catch(err => {
      console.warn(`Erro ao tocar som (${category}):`, err);
      // Navegadores podem bloquear autoplay - avisar usuário
      if (err.name === 'NotAllowedError') {
        console.info('Clique na página para habilitar sons');
      }
    });
  } catch (error) {
    console.error('Erro no sistema de som:', error);
  }
}

/**
 * Detecta categoria do pedido baseado nos itens
 */
export function detectOrderCategory(order: any): OrderCategory {
  if (!order.items || order.items.length === 0) return 'food';
  
  // Verifica se TODOS os itens são bebidas
  const allBeverages = order.items.every((item: any) => {
    const category = item.product?.category || item.category || '';
    return category.toLowerCase() === 'bebida' || category.toLowerCase() === 'drink';
  });
  
  if (allBeverages) return 'beverage';
  
  // Verifica se TEM ALGUMA bebida (pedido misto = som de comida)
  const hasBeverage = order.items.some((item: any) => {
    const category = item.product?.category || item.category || '';
    return category.toLowerCase() === 'bebida' || category.toLowerCase() === 'drink';
  });
  
  return hasBeverage ? 'food' : 'food'; // Pedido misto = som de comida
}

/**
 * Hook React para gerenciar sons do KDS
 */
export function useKitchenSounds() {
  const playOrderSound = (order: any) => {
    const category = detectOrderCategory(order);
    playKitchenSound(category);
  };
  
  const playWaiterSound = () => {
    playKitchenSound('waiter');
  };
  
  const playUrgentSound = () => {
    playKitchenSound('urgent');
  };
  
  return {
    playOrderSound,
    playWaiterSound,
    playUrgentSound,
    playSound: playKitchenSound
  };
}

/**
 * Testa todos os sons (útil para debugging)
 */
export function testAllSounds() {
  console.log('🔊 Testando sons do KDS...');
  
  Object.keys(SOUNDS).forEach((category, index) => {
    setTimeout(() => {
      console.log(`Tocando: ${SOUNDS[category as OrderCategory].description}`);
      playKitchenSound(category as OrderCategory);
    }, index * 1500); // Espaçamento de 1.5s entre sons
  });
}

export default {
  playKitchenSound,
  detectOrderCategory,
  useKitchenSounds,
  testAllSounds
};
