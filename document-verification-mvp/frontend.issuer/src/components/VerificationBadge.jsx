import React from 'react';

function VerificationBadge({ status }) {
  const getBadgeStyles = () => {
    switch (status) {
      case 'VERIFIED':
        return {
          container: 'bg-gradient-to-r from-green-500 to-emerald-500',
          text: 'text-white',
          icon: '✓',
          label: 'VERIFIED',
          subtitle: 'Document Authenticated'
        };
      case 'NOT_VERIFIED':
        return {
          container: 'bg-gradient-to-r from-red-500 to-rose-500',
          text: 'text-white',
          icon: '✗',
          label: 'NOT VERIFIED',
          subtitle: 'No Record Found'
        };
      case 'ERROR':
        return {
          container: 'bg-gradient-to-r from-yellow-500 to-orange-500',
          text: 'text-white',
          icon: '⚠',
          label: 'ERROR',
          subtitle: 'Verification Failed'
        };
      default:
        return {
          container: 'bg-gradient-to-r from-gray-500 to-slate-500',
          text: 'text-white',
          icon: '?',
          label: 'UNKNOWN',
          subtitle: 'Status Unknown'
        };
    }
  };

  const styles = getBadgeStyles();

  return (
    <div className={`${styles.container} ${styles.text} rounded-xl p-8 text-center shadow-2xl transform transition-all hover:scale-105`}>
      <div className="text-6xl mb-4 animate-pulse">{styles.icon}</div>
      <div className="text-3xl font-bold mb-2 tracking-wider">{styles.label}</div>
      <div className="text-lg opacity-90">{styles.subtitle}</div>
      <div className="mt-4 pt-4 border-t border-white/30">
        <div className="text-sm opacity-75">
          Powered by Blockchain Technology
        </div>
      </div>
    </div>
  );
}

export default VerificationBadge;
