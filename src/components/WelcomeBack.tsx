import { useEffect, useRef } from 'react';

interface Props {
  taskText: string;
  secondsAway: number;
  onKeepGoing: () => void;
  onMarkDone: () => void;
  onSwitch: () => void;
}

function formatAway(secs: number): string {
  if (secs < 60) return `${secs}s`;
  if (secs < 3600) return `${Math.floor(secs / 60)}m`;
  return `${Math.floor(secs / 3600)}h ${Math.floor((secs % 3600) / 60)}m`;
}

function getMessage(secs: number, task: string): { headline: string; sub: string } {
  const mins = secs / 60;
  if (mins < 3) {
    return {
      headline: 'Welcome back.',
      sub: `Still on "${task}"?`,
    };
  }
  if (mins < 10) {
    return {
      headline: 'Hey, you drifted.',
      sub: `That's okay. You're back now. Still working on "${task}"?`,
    };
  }
  if (mins < 25) {
    return {
      headline: 'You were gone a while.',
      sub: `Let's get back to "${task}".`,
    };
  }
  return {
    headline: "Good, you're back.",
    sub: `${formatAway(secs)} away. Time to focus. "${task}" — let's go.`,
  };
}

export default function WelcomeBack({ taskText, secondsAway, onKeepGoing, onMarkDone, onSwitch }: Props) {
  const { headline, sub } = getMessage(secondsAway, taskText);
  const keepGoingRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    keepGoingRef.current?.focus();
  }, []);

  return (
    <>
      <div
        onClick={onKeepGoing}
        style={{
          position: 'fixed', inset: 0,
          background: 'rgba(0,0,0,0.75)',
          backdropFilter: 'blur(2px)',
          zIndex: 60,
          animation: 'fadeIn 200ms ease both',
        }}
      />
      <div
        style={{
          position: 'fixed', bottom: 0, left: '50%',
          transform: 'translateX(-50%)',
          width: '100%', maxWidth: 480,
          background: '#111',
          borderTop: '1px solid #1e1e1e',
          borderRadius: '20px 20px 0 0',
          padding: '32px 24px 48px',
          zIndex: 70,
          animation: 'slideUpIn 320ms cubic-bezier(0.22,1,0.36,1) both',
        }}
      >
        {/* Away time badge */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          background: 'rgba(234,179,8,0.1)',
          border: '1px solid rgba(234,179,8,0.2)',
          borderRadius: 20, padding: '4px 12px',
          marginBottom: 20,
        }}>
          <span style={{ fontSize: 11, color: '#ca8a04', fontWeight: 600, letterSpacing: '0.05em' }}>
            AWAY {formatAway(secondsAway)}
          </span>
        </div>

        <p style={{
          fontSize: 22, fontWeight: 700, color: 'var(--text)',
          marginBottom: 8, lineHeight: 1.3, letterSpacing: '-0.01em',
        }}>
          {headline}
        </p>
        <p style={{
          fontSize: 15, color: 'var(--text-muted)',
          marginBottom: 32, lineHeight: 1.5,
        }}>
          {sub}
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button
            ref={keepGoingRef}
            onClick={onKeepGoing}
            style={{
              width: '100%', padding: '16px',
              background: 'var(--accent)', color: '#0A0A0A',
              borderRadius: 'var(--radius-btn)',
              fontSize: 15, fontWeight: 700,
              transition: 'background 150ms ease, transform 100ms ease',
              letterSpacing: '-0.01em',
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLButtonElement).style.background = 'var(--accent-dim)';
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLButtonElement).style.background = 'var(--accent)';
            }}
          >
            Yes, keep going ✓
          </button>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              onClick={onMarkDone}
              style={{
                flex: 1, padding: '13px',
                background: '#1a1a1a', color: 'var(--text-muted)',
                border: '1px solid #222',
                borderRadius: 'var(--radius-btn)',
                fontSize: 14, fontWeight: 500,
                transition: 'all 150ms ease',
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLButtonElement).style.color = 'var(--text)';
                (e.currentTarget as HTMLButtonElement).style.borderColor = '#333';
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-muted)';
                (e.currentTarget as HTMLButtonElement).style.borderColor = '#222';
              }}
            >
              Actually, I'm done
            </button>
            <button
              onClick={onSwitch}
              style={{
                flex: 1, padding: '13px',
                background: '#1a1a1a', color: 'var(--text-muted)',
                border: '1px solid #222',
                borderRadius: 'var(--radius-btn)',
                fontSize: 14, fontWeight: 500,
                transition: 'all 150ms ease',
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLButtonElement).style.color = 'var(--text)';
                (e.currentTarget as HTMLButtonElement).style.borderColor = '#333';
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-muted)';
                (e.currentTarget as HTMLButtonElement).style.borderColor = '#222';
              }}
            >
              Switch task
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
