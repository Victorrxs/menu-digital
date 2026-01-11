import React from 'react';

export default function LoadingSpinner() {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '50vh',
      gap: '16px'
    }}>
      <div className="spinner" />
      <p style={{ 
        color: 'var(--text-muted)', 
        fontSize: '0.9rem',
        fontWeight: 500
      }}>
        Carregando...
      </p>
      <style jsx>{`
        .spinner {
          width: 48px;
          height: 48px;
          border: 4px solid var(--bg-elevated);
          border-top-color: var(--primary-gold);
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
