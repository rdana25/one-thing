import type { WorkMode } from '../types';

const ESTIMATE_OPTIONS = [15, 30, 45, 60, 90];
const POMODORO_OPTIONS = [15, 25, 45];

interface Props {
  value: WorkMode;
  onChange: (mode: WorkMode) => void;
}

export default function WorkModePicker({ value, onChange }: Props) {
  const type = value.type;

  const pill = (label: string, active: boolean, onClick: () => void) => (
    <button
      onClick={onClick}
      style={{
        fontSize: 12, fontWeight: 500,
        padding: '5px 12px',
        borderRadius: 20,
        border: `1px solid ${active ? '#333' : '#1a1a1a'}`,
        background: active ? '#1a1a1a' : 'transparent',
        color: active ? 'var(--text)' : 'var(--text-muted)',
        transition: 'all 180ms ease',
        cursor: 'pointer',
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </button>
  );

  const durationBtn = (mins: number, current: number | undefined, onClick: () => void) => {
    const active = current === mins;
    return (
      <button
        key={mins}
        onClick={onClick}
        style={{
          fontSize: 11, fontWeight: 600,
          padding: '4px 10px',
          borderRadius: 16,
          border: `1px solid ${active ? 'var(--accent)' : '#1e1e1e'}`,
          background: active ? 'rgba(34,197,94,0.1)' : 'transparent',
          color: active ? 'var(--accent)' : 'var(--text-muted)',
          transition: 'all 150ms ease',
          cursor: 'pointer',
          letterSpacing: '0.02em',
        }}
      >
        {mins}m
      </button>
    );
  };

  return (
    <div style={{ marginTop: 28, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
      {/* Mode pills */}
      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        {pill('Free', type === 'free', () => onChange({ type: 'free' }))}
        {pill('Estimate', type === 'estimate', () =>
          onChange({ type: 'estimate', estimatedMinutes: type === 'estimate' ? (value as any).estimatedMinutes : 30 })
        )}
        {pill('Pomodoro', type === 'pomodoro', () =>
          onChange({ type: 'pomodoro', blockMinutes: type === 'pomodoro' ? (value as any).blockMinutes : 25, blockNumber: 1 })
        )}
      </div>

      {/* Duration row */}
      {type === 'estimate' && (
        <div style={{
          display: 'flex', gap: 6, alignItems: 'center',
          animation: 'fadeIn 200ms ease both',
        }}>
          {ESTIMATE_OPTIONS.map(m =>
            durationBtn(m, (value as any).estimatedMinutes, () =>
              onChange({ type: 'estimate', estimatedMinutes: m })
            )
          )}
        </div>
      )}

      {type === 'pomodoro' && (
        <div style={{
          display: 'flex', gap: 6, alignItems: 'center',
          animation: 'fadeIn 200ms ease both',
        }}>
          {POMODORO_OPTIONS.map(m =>
            durationBtn(m, (value as any).blockMinutes, () =>
              onChange({ type: 'pomodoro', blockMinutes: m, blockNumber: 1 })
            )
          )}
          <span style={{ fontSize: 11, color: '#2a2a2a', marginLeft: 4 }}>per block</span>
        </div>
      )}
    </div>
  );
}
