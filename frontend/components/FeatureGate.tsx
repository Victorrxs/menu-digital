import { ReactNode } from 'react';
import { useRestaurant } from '../contexts/RestaurantContext';
import { PlanFeatures } from '../config/plans';

interface FeatureGateProps {
  feature: keyof PlanFeatures;
  children: ReactNode;
  fallback?: ReactNode;
  showUpgradePrompt?: boolean;
}

/**
 * Componente que mostra/oculta conteúdo baseado no plano
 * 
 * Exemplo:
 * <FeatureGate feature="ai_description">
 *   <button>✨ Melhorar com IA</button>
 * </FeatureGate>
 */
export function FeatureGate({ 
  feature, 
  children, 
  fallback, 
  showUpgradePrompt = true 
}: FeatureGateProps) {
  const { can, restaurant } = useRestaurant();

  if (can(feature)) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  if (showUpgradePrompt) {
    return (
      <div className="feature-locked">
        <div style={{
          background: 'rgba(212, 175, 55, 0.1)',
          border: '1px dashed rgba(212, 175, 55, 0.3)',
          borderRadius: '8px',
          padding: '12px 16px',
          fontSize: '0.85rem',
          color: '#999',
          textAlign: 'center',
        }}>
          🔒 Disponível no plano PRO ou superior.{' '}
          <a 
            href="/upgrade" 
            style={{ 
              color: '#D4AF37', 
              textDecoration: 'underline',
              fontWeight: '600'
            }}
          >
            Fazer upgrade
          </a>
        </div>
      </div>
    );
  }

  return null;
}

/**
 * Componente de botão que se adapta ao plano
 */
interface FeatureButtonProps {
  feature: keyof PlanFeatures;
  onClick?: () => void;
  children: ReactNode;
  className?: string;
  style?: React.CSSProperties;
  lockedLabel?: string;
}

export function FeatureButton({ 
  feature, 
  onClick, 
  children, 
  className = '',
  style = {},
  lockedLabel = '🔒 Upgrade Necessário'
}: FeatureButtonProps) {
  const { can } = useRestaurant();

  if (!can(feature)) {
    return (
      <a
        href="/upgrade"
        className={`${className} feature-locked-button`}
        style={{
          ...style,
          opacity: 0.6,
          cursor: 'pointer',
          position: 'relative',
        }}
        title={lockedLabel}
      >
        <span style={{ filter: 'blur(2px)' }}>{children}</span>
        <div style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '0.75rem',
          fontWeight: 'bold',
          color: '#D4AF37',
        }}>
          🔒
        </div>
      </a>
    );
  }

  return (
    <button onClick={onClick} className={className} style={style}>
      {children}
    </button>
  );
}

/**
 * Badge do plano atual
 */
export function PlanBadge() {
  const { restaurant } = useRestaurant();

  if (!restaurant) return null;

  const colors = {
    STARTER: '#6B7280',
    PRO: '#D4AF37',
    ENTERPRISE: '#8B5CF6',
  };

  return (
    <div style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      padding: '4px 12px',
      borderRadius: '12px',
      background: `${colors[restaurant.plan]}20`,
      border: `1px solid ${colors[restaurant.plan]}40`,
      fontSize: '0.75rem',
      fontWeight: 'bold',
      color: colors[restaurant.plan],
    }}>
      {restaurant.plan === 'ENTERPRISE' && '👑'}
      {restaurant.plan === 'PRO' && '🚀'}
      {restaurant.plan === 'STARTER' && '🌱'}
      {restaurant.plan}
    </div>
  );
}

/**
 * Contador de limite
 */
interface LimitCounterProps {
  limitType: 'max_products' | 'max_tables' | 'max_orders_per_day';
  current: number;
  label?: string;
}

export function LimitCounter({ limitType, current, label }: LimitCounterProps) {
  const { getLimit, restaurant } = useRestaurant();

  if (!restaurant) return null;

  const max = getLimit(limitType);
  const percentage = (current / max) * 100;
  const isNearLimit = percentage > 80;
  const isAtLimit = current >= max;

  return (
    <div style={{
      padding: '12px',
      borderRadius: '8px',
      background: isAtLimit 
        ? 'rgba(239, 68, 68, 0.1)' 
        : isNearLimit 
          ? 'rgba(245, 158, 11, 0.1)' 
          : 'rgba(34, 197, 94, 0.1)',
      border: `1px solid ${isAtLimit ? '#EF4444' : isNearLimit ? '#F59E0B' : '#22C55E'}40`,
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '8px',
      }}>
        <span style={{ fontSize: '0.85rem', color: '#999' }}>
          {label || limitType}
        </span>
        <span style={{ 
          fontSize: '0.9rem', 
          fontWeight: 'bold',
          color: isAtLimit ? '#EF4444' : isNearLimit ? '#F59E0B' : '#22C55E'
        }}>
          {current} / {max}
        </span>
      </div>
      
      <div style={{
        width: '100%',
        height: '6px',
        background: 'rgba(255, 255, 255, 0.1)',
        borderRadius: '3px',
        overflow: 'hidden',
      }}>
        <div style={{
          width: `${Math.min(percentage, 100)}%`,
          height: '100%',
          background: isAtLimit 
            ? 'linear-gradient(90deg, #EF4444, #DC2626)' 
            : isNearLimit 
              ? 'linear-gradient(90deg, #F59E0B, #D97706)' 
              : 'linear-gradient(90deg, #22C55E, #16A34A)',
          transition: 'width 0.3s ease',
        }} />
      </div>

      {isAtLimit && (
        <div style={{ marginTop: '8px', fontSize: '0.75rem', color: '#EF4444' }}>
          ⚠️ Limite atingido.{' '}
          <a href="/upgrade" style={{ textDecoration: 'underline', color: '#EF4444' }}>
            Fazer upgrade
          </a>
        </div>
      )}
    </div>
  );
}
