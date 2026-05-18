import { useEffect, useRef, useState } from 'react';

interface Props {
  blockNumber: number;
  blockMinutes: number;
  taskText: string;
  onNextBlock: () => void;
  onDone: () => void;
}

const BREAK_MINUTES = 5;
const LONG_BREAK_EVERY = 4; // every 4 blocks, offer 15-min break

function useBreakTimer(totalSeconds: number, onEnd: () => void) {
  const [left, setLeft] = useState(totalSeconds);
  useEffect(() => {
    const id = setInterval(() => {
      setLeft(s => {
        if (s <= 1) { clearInterval(id); onEnd(); return 0; }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [totalSeconds, onEnd]);
  return left;
}

export default function PomodoroBreak({ blockNumber, taskText, onNextBlock, onDone }: Props) {
  const isLongBreak = blockNumber % LONG_BREAK_EVERY === 0;
  const breakSecs = (isLongBreak ? 15 : BREAK_MINUTES) * 60;
  const nextBlockRef = useRef<HTMLButtonElement>(null);

  const left = useBreakTimer(breakSecs, onNextBlock);
  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');
  const pct = left / breakSecs;

  const RADIUS = 36;
  const CIRC = 2 * Math.PI * RADIUS;

  useEffect(() => {
    nextBlockRef.current?.focus();
  }, []);

  return (
    <>
      <div style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.8)',
        backdropFilter: 'blur(3px)',
        zIndex: 60,
        animation: 'fadeIn 250ms ease both',
      }} />
      <div style={{
        position: 'fixed', bottom: 0, left: '50%',
        transform: 'translateX(-50%)',
        width: '100%', maxWidth: 480,
        background: '#0e0e0e',
        borderTop: '1px solid #1e1e1e',
        borderRadius: '20px 20px 0 0',
        padding: '36px 28px 52px',
        zIndex: 70,
        animation: 'slideUpIn 320ms cubic-bezier(0.22,1,0.36,1) both',
      }}>
        {/* Block badge */}
        <div style={{
          display: 'inline-flex', gap: 6, alignItems: 'center',
          background: 'rgba(34,197,94,0.08)',
          border: '1px solid rgba(34,197,94,0.15)',
          borderRadius: 20, padding: '4px 12px',
          marginBottom: 24,
        }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', display: 'block' }} />
          <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent)', letterSpacing: '0.1em' }}>
            BLOCK {blockNumber} DONE
          </span>
        </div>

        <p style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)', marginBottom: 6, letterSpacing: '-0.01em' }}>
          {isLongBreak ? 'Long break — you earned it.' : 'Nice block. Take a breath.'}
        </p>
        <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 32, lineHeight: 1.5 }}>
          "{taskText}"<br />
          <span style={{ color: '#333' }}>Block {blockNumber + 1} starts automatically</span>
        </p>

        {/* Break timer ring */}
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 32,
        }}>
          <div style={{ position: 'relative', width: 86, height: 86 }}>
            <svg width="86" height="86" style={{ position: 'absolute', inset: 0 }}>
              <circle cx="43" cy="43" r={RADIUS} fill="none" stroke="#1a1a1a" strokeWidth="2" />
              <circle
                cx="43" cy="43" r={RADIUS}
                fill="none"
                stroke="rgba(34,197,94,0.5)"
                strokeWidth="2"
                strokeDasharray={`${CIRC * pct} ${CIRC}`}
                strokeLinecap="round"
                transform="rotate(-90 43 43)"
                style={{ transition: 'stroke-dasharray 1s linear' }}
              />
            </svg>
            <div style={{
              position: 'absolute', inset: 0,
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
            }}>
              <span style={{
                fontSize: 18, fontVariantNumeric: 'tabular-nums',
                letterSpacing: '0.04em', color: 'var(--text)', fontWeight: 500,
              }}>{mm}:{ss}</span>
              <span style={{ fontSize: 9, color: '#333', letterSpacing: '0.1em', marginTop: 1 }}>BREAK</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button
            ref={nextBlockRef}
            onClick={onNextBlock}
            style={{
              width: '100%', padding: '15px',
              background: 'var(--accent)', color: '#0A0A0A',
              borderRadius: 'var(--radius-btn)',
              fontSize: 15, fontWeight: 700,
              transition: 'background 150ms ease',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'var(--accent-dim)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'var(--accent)'; }}
          >
            Skip break → Block {blockNumber + 1}
          </button>
          <button
            onClick={onDone}
            style={{
              width: '100%', padding: '13px',
              background: 'transparent', color: 'var(--text-muted)',
              border: '1px solid #1e1e1e',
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
              (e.currentTarget as HTMLButtonElement).style.borderColor = '#1e1e1e';
            }}
          >
            I'm done with this task
          </button>
        </div>
      </div>
    </>
  );
}
