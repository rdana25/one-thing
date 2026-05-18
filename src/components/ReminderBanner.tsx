import { useState } from 'react';
import type { NotifPermission } from '../hooks/useReminders';

interface Props {
  permission: NotifPermission;
  onEnable: () => Promise<void>;
}

export default function ReminderBanner({ permission, onEnable }: Props) {
  const [loading, setLoading] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  if (dismissed || permission === 'granted' || permission === 'denied' || permission === 'unsupported') {
    return null;
  }

  const handleEnable = async () => {
    setLoading(true);
    await onEnable();
    setLoading(false);
  };

  return (
    <div
      style={{
        position: 'absolute', top: 16, left: '50%',
        transform: 'translateX(-50%)',
        background: '#141414',
        border: '1px solid #222',
        borderRadius: 10,
        padding: '10px 14px',
        display: 'flex', alignItems: 'center', gap: 10,
        zIndex: 5,
        animation: 'fadeIn 400ms ease both',
        animationDelay: '1500ms',
        opacity: 0,
        animationFillMode: 'forwards',
        whiteSpace: 'nowrap',
      }}
    >
      <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
        Get focus reminders?
      </span>
      <button
        onClick={handleEnable}
        disabled={loading}
        style={{
          fontSize: 12, fontWeight: 600,
          color: 'var(--accent)',
          padding: '4px 10px',
          border: '1px solid rgba(34,197,94,0.3)',
          borderRadius: 6,
          background: 'rgba(34,197,94,0.08)',
          transition: 'all 150ms ease',
          cursor: loading ? 'default' : 'pointer',
          opacity: loading ? 0.5 : 1,
        }}
      >
        {loading ? '...' : 'Enable'}
      </button>
      <button
        onClick={() => setDismissed(true)}
        style={{
          fontSize: 16, color: '#333', lineHeight: 1,
          transition: 'color 150ms ease',
        }}
        onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = '#666'; }}
        onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = '#333'; }}
      >
        ×
      </button>
    </div>
  );
}
