import Link from 'next/link';
import { motion } from 'framer-motion';

export default function Home() {
  return (
    <div className="landing-container">
      <motion.div 
        initial={{ opacity: 0, scale: 0.8 }} 
        animate={{ opacity: 1, scale: 1 }} 
        transition={{ duration: 0.5 }}
        className="landing-content animate-fade-in"
      >
        <div className="scan-box">
          <motion.span 
            style={{ fontSize: '4rem', display: 'block' }}
            animate={{ rotate: [0, -10, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
          >
            🍣
          </motion.span>
          <h1 className="brand-title">SAKURA DINING</h1>
          <p className="brand-subtitle">Cardápio Japonês High-End</p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginTop: '16px', maxWidth: '320px', margin: '16px auto 0' }}>
            Escaneie o QR Code da sua mesa para começar
          </p>
        </div>
        
        <div className="dev-tools">
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '16px', opacity: 0.7 }}>Modo de Teste - Escolha uma mesa:</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '12px', marginBottom: '24px', maxWidth: '400px', margin: '0 auto 24px' }}>
            {[1, 2, 3, 4, 5].map(mesa => (
              <Link 
                key={mesa}
                href={`/menu?mesa=${mesa}`}
                style={{ 
                  padding: '16px', 
                  background: 'var(--bg-card)', 
                  border: '2px solid var(--bg-elevated)',
                  borderRadius: 'var(--radius-btn)', 
                  fontWeight: '700',
                  fontSize: '1.2rem',
                  textDecoration: 'none',
                  color: 'var(--primary-gold)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '4px',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--primary-gold)';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--bg-elevated)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Mesa</span>
                {mesa}
              </Link>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '32px' }}>
            <Link 
              href="/admin/kitchen?mode=kitchen" 
              style={{ 
                padding: '12px 24px', 
                background: 'transparent',
                border: '1px solid var(--bg-elevated)', 
                borderRadius: 'var(--radius-btn)',
                color: 'var(--text-muted)',
                fontSize: '0.9rem',
                textDecoration: 'none',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--primary-gold)';
                e.currentTarget.style.color = 'var(--primary-gold)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--bg-elevated)';
                e.currentTarget.style.color = 'var(--text-muted)';
              }}
            >
              🍳 Acessar Cozinha
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
