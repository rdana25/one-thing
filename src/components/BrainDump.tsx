import { useEffect, useRef, useState } from 'react';

interface Props {
  onSave: (text: string) => void;
  onClose: () => void;
}

export default function BrainDump({ onSave, onClose }: Props) {
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Small delay to let the animation start before focus
    const t = setTimeout(() => inputRef.current?.focus(), 50);
    return () => clearTimeout(t);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && value.trim()) {
      onSave(value.trim());
    }
    if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <>
      {/* Overlay */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0,
          background: 'var(--overlay)',
          animation: 'fadeIn 200ms ease both',
          zIndex: 40,
        }}
      />

      {/* Bottom sheet */}
      <div
        style={{
          position: 'fixed', bottom: 0, left: '50%',
          transform: 'translateX(-50%)',
          width: '100%', maxWidth: 480,
          background: '#111',
          borderTop: '1px solid #1E1E1E',
          borderRadius: '16px 16px 0 0',
          padding: '28px 24px 48px',
          zIndex: 50,
          animation: 'slideUpIn 320ms cubic-bezier(0.22,1,0.36,1) both',
        }}
      >
        {/* Drag handle visual */}
        <div style={{
          width: 36, height: 4,
          background: '#2a2a2a', borderRadius: 2,
          margin: '0 auto 24px',
        }} />

        <p style={{
          fontSize: 12, fontWeight: 600, letterSpacing: '0.1em',
          color: 'var(--text-muted)', textTransform: 'uppercase',
          marginBottom: 16,
        }}>
          Capture a thought
        </p>

        <input
          ref={inputRef}
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="What's in your head?"
          style={{
            width: '100%',
            background: 'transparent',
            border: 'none',
            borderBottom: '1px solid #222',
            outline: 'none',
            fontSize: 22,
            fontWeight: 500,
            color: 'var(--text)',
            padding: '8px 0 12px',
            caretColor: 'var(--accent)',
          }}
        />

        <div style={{
          display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', marginTop: 20,
        }}>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            Esc to cancel
          </span>
          <button
            onClick={() => value.trim() && onSave(value.trim())}
            disabled={!value.trim()}
            style={{
              fontSize: 14, fontWeight: 600,
              color: value.trim() ? '#0A0A0A' : 'var(--text-muted)',
              background: value.trim() ? 'var(--accent)' : '#1a1a1a',
              borderRadius: 'var(--radius-btn)',
              padding: '10px 20px',
              transition: 'all 200ms ease',
              cursor: value.trim() ? 'pointer' : 'default',
            }}
          >
            Add to queue ↵
          </button>
        </div>
      </div>
    </>
  );
}
