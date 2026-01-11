/**
 * 👤 SISTEMA DE AVATARES PARA MODO GALERA
 * 
 * Gera avatares únicos e coloridos para cada usuário da mesa
 * Usa DiceBear API (grátis) ou avatares locais baseados em iniciais
 */

interface UserAvatar {
  userId: string;
  userName: string;
  initials: string;
  color: string;
  avatarUrl?: string;
}

// Paleta de cores vibrantes para avatares
const AVATAR_COLORS = [
  '#D4AF37', // Dourado (primário)
  '#FF6B6B', // Vermelho coral
  '#4ECDC4', // Turquesa
  '#45B7D1', // Azul claro
  '#FFA07A', // Salmão
  '#98D8C8', // Menta
  '#F7DC6F', // Amarelo suave
  '#BB8FCE', // Roxo suave
  '#85C1E2', // Azul céu
  '#F8B739', // Laranja dourado
];

/**
 * Gera cor consistente baseada no userId
 */
function getUserColor(userId: string): string {
  // Hash simples do userId para escolher cor
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = userId.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % AVATAR_COLORS.length;
  return AVATAR_COLORS[index];
}

/**
 * Extrai iniciais do nome (máx 2 caracteres)
 */
function getInitials(name: string): string {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Cria objeto de avatar para um usuário
 */
export function createUserAvatar(userId: string, userName: string): UserAvatar {
  return {
    userId,
    userName,
    initials: getInitials(userName),
    color: getUserColor(userId),
    // Opcional: usar DiceBear API
    avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(userName)}&backgroundColor=${getUserColor(userId).replace('#', '')}`
  };
}

/**
 * Componente de Avatar React
 */
interface AvatarProps {
  user: { id: string; name: string };
  size?: 'small' | 'medium' | 'large';
  showName?: boolean;
}

export function UserAvatar({ user, size = 'medium', showName = false }: AvatarProps) {
  const avatar = createUserAvatar(user.id, user.name);
  
  const sizeMap = {
    small: { width: '24px', height: '24px', fontSize: '0.7rem' },
    medium: { width: '32px', height: '32px', fontSize: '0.85rem' },
    large: { width: '48px', height: '48px', fontSize: '1.1rem' }
  };
  
  const style = sizeMap[size];
  
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
      <div
        style={{
          width: style.width,
          height: style.height,
          borderRadius: '50%',
          background: avatar.color,
          color: '#000',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: style.fontSize,
          fontWeight: 'bold',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)',
          border: '2px solid rgba(255, 255, 255, 0.3)',
          flexShrink: 0
        }}
        title={user.name}
      >
        {avatar.initials}
      </div>
      {showName && (
        <span style={{ fontSize: '0.85rem', fontWeight: '500', color: avatar.color }}>
          {user.name}
        </span>
      )}
    </div>
  );
}

/**
 * Badge de múltiplos usuários (ex: +3 pessoas)
 */
interface UserStackProps {
  users: Array<{ id: string; name: string }>;
  maxVisible?: number;
}

export function UserStack({ users, maxVisible = 3 }: UserStackProps) {
  const visibleUsers = users.slice(0, maxVisible);
  const remaining = users.length - maxVisible;
  
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
      {visibleUsers.map((user, index) => (
        <div
          key={user.id}
          style={{
            position: 'relative',
            marginLeft: index > 0 ? '-8px' : '0',
            zIndex: visibleUsers.length - index
          }}
        >
          <UserAvatar user={user} size="small" />
        </div>
      ))}
      {remaining > 0 && (
        <div
          style={{
            width: '24px',
            height: '24px',
            borderRadius: '50%',
            background: 'rgba(212, 175, 55, 0.2)',
            border: '2px solid #D4AF37',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '0.7rem',
            fontWeight: 'bold',
            color: '#D4AF37',
            marginLeft: '-8px'
          }}
        >
          +{remaining}
        </div>
      )}
    </div>
  );
}

/**
 * Indicador de quem adicionou o item (para carrinho compartilhado)
 */
interface ItemOwnerBadgeProps {
  owner: { userId: string; userName: string };
  currentUserId: string;
}

export function ItemOwnerBadge({ owner, currentUserId }: ItemOwnerBadgeProps) {
  const avatar = createUserAvatar(owner.userId, owner.userName);
  const isMe = owner.userId === currentUserId;
  
  if (isMe) return null; // Não mostrar badge para itens próprios
  
  return (
    <div style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px',
      background: `${avatar.color}20`,
      border: `1px solid ${avatar.color}40`,
      borderRadius: '12px',
      padding: '2px 8px 2px 2px',
      fontSize: '0.75rem'
    }}>
      <div
        style={{
          width: '20px',
          height: '20px',
          borderRadius: '50%',
          background: avatar.color,
          color: '#000',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '0.65rem',
          fontWeight: 'bold'
        }}
      >
        {avatar.initials}
      </div>
      <span style={{ color: avatar.color, fontWeight: '600' }}>
        {owner.userName.split(' ')[0]}
      </span>
    </div>
  );
}

/**
 * Lista de todos na mesa (para modal/header)
 */
interface TableUsersListProps {
  users: Array<{ id: string; name: string; joinedAt: string }>;
  currentUserId: string;
}

export function TableUsersList({ users, currentUserId }: TableUsersListProps) {
  return (
    <div style={{
      background: 'rgba(212, 175, 55, 0.1)',
      border: '1px solid rgba(212, 175, 55, 0.3)',
      borderRadius: '12px',
      padding: '12px'
    }}>
      <div style={{
        fontSize: '0.85rem',
        fontWeight: 'bold',
        marginBottom: '8px',
        color: '#D4AF37'
      }}>
        👥 Na mesa ({users.length})
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {users.map(user => {
          const isMe = user.id === currentUserId;
          return (
            <div key={user.id} style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px',
              background: isMe ? 'rgba(212, 175, 55, 0.2)' : 'transparent',
              borderRadius: '8px'
            }}>
              <UserAvatar user={user} size="medium" showName />
              {isMe && (
                <span style={{
                  marginLeft: 'auto',
                  fontSize: '0.75rem',
                  background: '#D4AF37',
                  color: '#000',
                  padding: '2px 8px',
                  borderRadius: '10px',
                  fontWeight: 'bold'
                }}>
                  Você
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default {
  createUserAvatar,
  UserAvatar,
  UserStack,
  ItemOwnerBadge,
  TableUsersList,
  getUserColor,
  getInitials
};
