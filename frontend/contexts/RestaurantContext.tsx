import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { PlanType, PLAN_FEATURES, PlanFeatures } from '../config/plans';

interface Restaurant {
  id: string;
  name: string;
  slug: string;
  plan: PlanType;
  planStartedAt: string;
}

interface RestaurantContextData {
  restaurant: Restaurant | null;
  setRestaurant: (restaurant: Restaurant | null) => void;
  can: (feature: keyof PlanFeatures) => boolean;
  getLimit: (limit: 'max_products' | 'max_tables' | 'max_orders_per_day') => number;
  isLoading: boolean;
}

const RestaurantContext = createContext<RestaurantContextData>({} as RestaurantContextData);

export function RestaurantProvider({ children }: { children: ReactNode }) {
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Carregar dados do restaurante (por enquanto do localStorage, depois da API)
  useEffect(() => {
    const loadRestaurant = () => {
      try {
        const stored = localStorage.getItem('current_restaurant');
        if (stored) {
          const data = JSON.parse(stored);
          setRestaurant(data);
        } else {
          // Criar restaurante padrão para desenvolvimento
          const defaultRestaurant: Restaurant = {
            id: 'dev-restaurant-1',
            name: 'Sakura Sushi Bar',
            slug: 'sakura',
            plan: 'STARTER', // Começar com STARTER para demonstração
            planStartedAt: new Date().toISOString(),
          };
          setRestaurant(defaultRestaurant);
          localStorage.setItem('current_restaurant', JSON.stringify(defaultRestaurant));
        }
      } catch (error) {
        console.error('Erro ao carregar restaurante:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadRestaurant();
  }, []);

  /**
   * Verificar se o restaurante tem acesso a uma feature
   */
  const can = (feature: keyof PlanFeatures): boolean => {
    if (!restaurant) return false;
    return PLAN_FEATURES[restaurant.plan][feature] as boolean;
  };

  /**
   * Obter limite numérico do plano
   */
  const getLimit = (limit: 'max_products' | 'max_tables' | 'max_orders_per_day'): number => {
    if (!restaurant) return 0;
    return PLAN_FEATURES[restaurant.plan][limit];
  };

  return (
    <RestaurantContext.Provider
      value={{
        restaurant,
        setRestaurant,
        can,
        getLimit,
        isLoading,
      }}
    >
      {children}
    </RestaurantContext.Provider>
  );
}

/**
 * Hook personalizado para acessar features do plano
 */
export function useRestaurant() {
  const context = useContext(RestaurantContext);
  
  if (!context) {
    throw new Error('useRestaurant deve ser usado dentro de RestaurantProvider');
  }
  
  return context;
}

/**
 * Alias para facilitar uso
 */
export const useFeature = useRestaurant;
