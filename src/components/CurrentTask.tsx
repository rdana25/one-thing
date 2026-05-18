import { useCallback, useEffect, useState } from 'react';
import type { WorkMode } from '../types';

interface Props {
  text: string;
  startedAt: number;
  workMode: WorkMode;
  onDone: () => void;
  onBrainDump: () => void;
  onOpenQueue: () => void;
  onPomodoroBlockEnd: (blockNumber: number) => void;
  queueCount: number;
  exiting: boolean;
}

function useElapsedSeconds(startedAt: number) {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const update = () => setElapsed(Math.floor((Date.now() - startedAt) / 1000));
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [startedAt]);
  return elapsed;
}

function useCountdown(totalSeconds: number, onEnd: () => void) {
  const [left, setLeft] = useState(totalSeconds);
  const endCalled = useCallback(onEnd, []); // stable ref

  useEffect(() => {
    setLeft(totalSeconds);
  }, [totalSeconds]);

  useEffect(() => {
    if (totalSeconds <= 0) return; // don't run in free/estimate mode
    const id = setInterval(() => {
      setLeft(s => {
        if (s <= 1) { clearInterval(id); endCalled(); return 0; }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [totalSeconds, endCalled]);

  return left;
}

function fmtSeconds(secs: number) {
  const m = String(Math.floor(secs / 60)).padStart(2, '0');
  const s = String(secs % 60).padStart(2, '0');
  return `${m}:${s}`;
}

// SVG ring arc — used by both estimate and pomodoro modes
function ArcTimer({
  displayTime,
  progress,       // 0–1: how full the ring is
  overEstimate,   // true when elapsed > estimate
  subLabel,
  color,
}: {
  displayTime: string;
  progress: number;
  overEstimate?: boolean;
  subLabel?: string;
  color: string;
}) {
  const R = 54;
  const CIRC = 2 * Math.PI * R;
  const fill = Math.min(progress, 1);

  return (
    <div style={{ position: 'relative', width: 128, height: 128 }}>
      <svg width="128" height="128" style={{ position: 'absolute', inset: 0 }}>
        {/* Track */}
        <circle cx="64" cy="64" r={R} fill="none" stroke="#141414" strokeWidth="2.5" />
        {/* Fill */}
        <circle
          cx="64" cy="64" r={R}
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeDasharray={`${CIRC * fill} ${CIRC}`}
          strokeLinecap="round"
          transform="rotate(-90 64 64)"
          style={{ transition: 'stroke-dasharray 1s linear, stroke 500ms ease' }}
        />
        {/* Over-estimate second ring (subtle) */}
        {overEstimate && (
          <circle cx="64" cy="64" r={R} fill="none" stroke={color}
            strokeWidth="1" strokeDasharray="2 4" strokeLinecap="round"
            opacity="0.3" />
        )}
      </svg>
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        gap: 2,
      }}>
        <span style={{
          fontSize: 20, fontVariantNumeric: 'tabular-nums',
          letterSpacing: '0.06em', fontWeight: 400,
          color: overEstimate ? color : 'var(--text-muted)',
          transition: 'color 500ms ease',
        }}>
          {displayTime}
        </span>
        {subLabel && (
          <span style={{
            fontSize: 9, letterSpacing: '0.12em',
            color: '#2e2e2e', fontWeight: 600, textTransform: 'uppercase',
          }}>
            {subLabel}
          </span>
        )}
      </div>
    </div>
  );
}

export default function CurrentTask({
  text, startedAt, workMode, onDone, onBrainDump, onOpenQueue,
  onPomodoroBlockEnd, queueCount, exiting,
}: Props) {
  const elapsed = useElapsedSeconds(startedAt);
  const blockNumber = workMode.type === 'pomodoro' ? workMode.blockNumber : 1;
  const pomodoroTotal = workMode.type === 'pomodoro' ? workMode.blockMinutes * 60 : 0;

  const handlePomodoroEnd = useCallback(() => {
    onPomodoroBlockEnd(blockNumber);
  }, [blockNumber, onPomodoroBlockEnd]);

  const countdown = useCountdown(
    workMode.type === 'pomodoro' ? pomodoroTotal : 0,
    handlePomodoroEnd,
  );

  // Determine timer display
  let timerNode: React.ReactNode;

  if (workMode.type === 'free') {
    timerNode = (
      <p style={{
        marginTop: 20,
        fontSize: 16, fontVariantNumeric: 'tabular-nums',
        letterSpacing: '0.08em',
        color: 'var(--text-muted)', fontWeight: 400,
      }}>
        {fmtSeconds(elapsed)}
      </p>
    );
  } else if (workMode.type === 'estimate') {
    const totalSecs = workMode.estimatedMinutes * 60;
    const progress = elapsed / totalSecs;
    const over = progress > 1;
    const color = progress > 1.2 ? '#ef4444' : progress > 1.0 ? '#f59e0b' : '#22C55E';
    timerNode = (
      <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <ArcTimer
          displayTime={fmtSeconds(elapsed)}
          progress={progress}
          overEstimate={over}
          subLabel={over ? `+${fmtSeconds(elapsed - totalSecs)} over` : `of ${workMode.estimatedMinutes}m`}
          color={color}
        />
      </div>
    );
  } else {
    // Pomodoro
    const progress = countdown / pomodoroTotal;
    const low = progress < 0.1;
    const color = progress < 0.1 ? '#ef4444' : progress < 0.25 ? '#f59e0b' : 'rgba(34,197,94,0.6)';
    timerNode = (
      <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <ArcTimer
          displayTime={fmtSeconds(countdown)}
          progress={progress}
          subLabel={`Block ${blockNumber}`}
          color={color}
        />
        {low && (
          <p style={{
            fontSize: 11, color: '#ef4444', letterSpacing: '0.1em',
            fontWeight: 600, textTransform: 'uppercase',
            animation: 'fadeIn 300ms ease both',
          }}>
            Almost done
          </p>
        )}
      </div>
    );
  }

  return (
    <div style={{
      position: 'fixed', inset: 0,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: '24px',
      animation: exiting
        ? 'taskSlideOut 280ms cubic-bezier(0.22,1,0.36,1) both'
        : 'fadeIn 300ms cubic-bezier(0.22,1,0.36,1) both',
    }}>
      {/* Logo — top left */}
      <div style={{
        position: 'absolute', top: 22, left: 24,
        display: 'flex', alignItems: 'center', gap: 7,
      }}>
        <LogoMark />
        <span style={{
          fontSize: 12, fontWeight: 700, letterSpacing: '0.12em',
          color: '#2a2a2a', textTransform: 'uppercase',
        }}>One Thing</span>
      </div>

      {/* Queue button */}
      <button
        onClick={onOpenQueue}
        title="View queue"
        style={{
          position: 'absolute', top: 24, right: 24,
          display: 'flex', alignItems: 'center', gap: 6,
          color: 'var(--text-muted)', fontSize: 13, fontWeight: 500,
          padding: '6px 10px', borderRadius: 'var(--radius-btn)',
          transition: 'color 200ms ease, background 200ms ease',
        }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLButtonElement).style.color = 'var(--text)';
          (e.currentTarget as HTMLButtonElement).style.background = '#161616';
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-muted)';
          (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
        }}
      >
        <QueueIcon />
        {queueCount > 0 && <span>{queueCount} left</span>}
      </button>

      {/* Task text + timer */}
      <div style={{ maxWidth: 700, width: '100%', textAlign: 'center' }}>
        <p style={{
          fontSize: 'clamp(28px, 5vw, 48px)',
          fontWeight: 700, lineHeight: 1.15,
          letterSpacing: '-0.02em', color: 'var(--text)',
          wordBreak: 'break-word',
        }}>
          {text}
        </p>
        {timerNode}
      </div>

      {/* Bottom controls */}
      <div style={{
        position: 'absolute', bottom: 32, left: 24, right: 24,
        display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end',
      }}>
        <button
          onClick={onBrainDump}
          style={{
            fontSize: 14, fontWeight: 500,
            color: 'var(--text-muted)',
            border: '1px solid var(--text-dim)',
            borderRadius: 'var(--radius-btn)', padding: '10px 16px',
            transition: 'color 200ms ease, border-color 200ms ease',
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLButtonElement).style.color = 'var(--text)';
            (e.currentTarget as HTMLButtonElement).style.borderColor = '#555';
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-muted)';
            (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--text-dim)';
          }}
        >
          + thought
        </button>

        <button
          onClick={onDone}
          style={{
            fontSize: 15, fontWeight: 600, color: '#0A0A0A',
            background: 'var(--accent)', borderRadius: 'var(--radius-btn)',
            padding: '12px 24px', display: 'flex', alignItems: 'center', gap: 8,
            transition: 'background 200ms ease, transform 150ms ease',
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLButtonElement).style.background = 'var(--accent-dim)';
            (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.02)';
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLButtonElement).style.background = 'var(--accent)';
            (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)';
          }}
          onMouseDown={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'scale(0.97)'; }}
          onMouseUp={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.02)'; }}
        >
          Done ✓
        </button>
      </div>

      {/* Credit — bottom center */}
      <p style={{
        position: 'absolute', bottom: 14, left: 0, right: 0,
        textAlign: 'center',
        fontSize: 11, color: 'var(--accent)',
        letterSpacing: '0.03em',
        opacity: 0.5,
        pointerEvents: 'none',
      }}>
        Made with ADHD Love by Riccardo Dana
      </p>
    </div>
  );
}

function LogoMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <rect width="18" height="18" rx="5" fill="#22C55E" fillOpacity="0.12" />
      <rect x="1" y="1" width="16" height="16" rx="4" stroke="#22C55E" strokeWidth="1" strokeOpacity="0.3" />
      <circle cx="9" cy="9" r="3.5" fill="#22C55E" fillOpacity="0.9" />
    </svg>
  );
}

function QueueIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <line x1="2" y1="4" x2="14" y2="4" />
      <line x1="2" y1="8" x2="14" y2="8" />
      <line x1="2" y1="12" x2="10" y2="12" />
    </svg>
  );
}
