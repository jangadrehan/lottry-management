import React from 'react';

export default function LoadingSpinner() {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '60vh',
      width: '100%',
      fontFamily: "'Nunito Sans', system-ui, sans-serif",
      color: '#c5a059',
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{
          width: 40, height: 40,
          borderRadius: '50%',
          border: '3px solid rgba(197,160,89,0.2)',
          borderTopColor: '#c5a059',
          animation: 'spin 0.8s ease-in-out infinite',
          margin: '0 auto 16px',
        }} />
        <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>Loading...</div>
      </div>
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}