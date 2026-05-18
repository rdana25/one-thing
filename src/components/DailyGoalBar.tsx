import { useState } from 'react';
import type { DailyStats } from '../types';

interface Props {
  daily: DailyStats;
  onSetGoal: (goal: number) => void;
  compact?: boolean;
}

const GOAL_OPTIONS = [3, 5, 8, 10];

export default function DailyGoalBar({ daily, onSetGoal, compact = false }: Props) {
  const [settingGoal, setSettingGoal] = useState(false);
  const { goal, completed } = daily;
  const hitGoal = goal !== null && completed >= goal;

  // ── Compact badge shown on the task screen ──────────────────────────
  if (compact) {
    if (!goal) return null;
    const dots = Math.min(goal, 10);
    return (
      <div style={{
        position: 'absolute', top: 20, left: 24,
        display: 'flex', alignItems: 'center', gap: 7,
        background: '#111',
        border: `1px solid ${hitGoal ? 'rgba(34,197,94,0.25)' : '#1a1a1a'}`,
        borderRadius: 24,
        padding: '6px 12px 6px 10px',
        transition: 'border-color 400ms ease',
        animation: 'fadeIn 400ms ease both',
        animationDelay: '800ms',
        opacity: 0,
        animationFillMode: 'forwards',
      }}>
        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          {Array.from({ length: dots }).map((_, i) => (
            <div key={i} style={{
              width: 7, height: 7, borderRadius: '50%',
              background: i < completed ? 'var(--accent)' : '#1e1e1e',
              boxShadow: i < completed ? '0 0 6px rgba(34,197,94,0.6)' : 'none',
              transition: 'all 350ms ease',
              transitionDelay: `${i * 50}ms`,
            }} />
          ))}
        </div>
        <span style={{
          fontSize: 11, fontWeight: 700,
          color: hitGoal ? 'var(--accent)' : '#444',
          letterSpacing: '0.04em',
          fontVariantNumeric: 'tabular-nums',
        }}>
          {completed}/{goal}
        </span>
      </div>
    );
  }

  // ── Full view (idle / pick-next) ────────────────────────────────────

  // No goal set yet
  if (goal === null) {
    return (
      <div style={{
        maxWidth: 480, width: '100%', margin: '0 auto 28px',
        textAlign: 'center',
        animation: 'fadeIn 300ms ease both',
      }}>
        {settingGoal ? (
          <div style={{ animation: 'fadeIn 180ms ease both' }}>
            <p style={{
              fontSize: 13, color: 'var(--text-muted)', marginBottom: 14,
              fontWeight: 500, letterSpacing: '0.01em',
            }}>
              How many tasks today?
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8 }}>
              {GOAL_OPTIONS.map(n => (
                <button
                  key={n}
                  onClick={() => { onSetGoal(n); setSettingGoal(false); }}
                  style={{
                    width: 52, height: 52, borderRadius: 12,
                    border: '1px solid #222',
                    background: '#111',
                    color: 'var(--text-muted)',
                    fontSize: 18, fontWeight: 700,
                    transition: 'all 150ms ease', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                  onMouseEnter={e => {
                    const el = e.currentTarget as HTMLButtonElement;
                    el.style.color = 'var(--accent)';
                    el.style.borderColor = 'rgba(34,197,94,0.4)';
                    el.style.background = 'rgba(34,197,94,0.08)';
                    el.style.transform = 'scale(1.06)';
                  }}
                  onMouseLeave={e => {
                    const el = e.currentTarget as HTMLButtonElement;
                    el.style.color = 'var(--text-muted)';
                    el.style.borderColor = '#222';
                    el.style.background = '#111';
                    el.style.transform = 'scale(1)';
                  }}
                >
                  {n}
                </button>
              ))}
            </div>
            <button
              onClick={() => setSettingGoal(false)}
              style={{ fontSize: 12, color: '#333', padding: '10px 12px', marginTop: 8, cursor: 'pointer' }}
            >
              skip
            </button>
          </div>
        ) : (
          <button
            onClick={() => setSettingGoal(true)}
            style={{
              fontSize: 12, color: '#2a2a2a',
              border: '1px dashed #1a1a1a',
              borderRadius: 8, padding: '8px 16px',
              transition: 'all 200ms ease', cursor: 'pointer',
              letterSpacing: '0.04em',
            }}
            onMouseEnter={e => {
              const el = e.currentTarget as HTMLButtonElement;
              el.style.color = 'var(--text-muted)';
              el.style.borderColor = '#333';
            }}
            onMouseLeave={e => {
              const el = e.currentTarget as HTMLButtonElement;
              el.style.color = '#2a2a2a';
              el.style.borderColor = '#1a1a1a';
            }}
          >
            + set a daily goal
          </button>
        )}
      </div>
    );
  }

  // Goal is set — the main reward display
  const overGoal = completed > goal;
  const extraDone = overGoal ? completed - goal : 0;

  return (
    <div style={{
      maxWidth: 480, width: '100%', margin: '0 auto 32px',
      animation: 'fadeIn 300ms ease both',
    }}>
      {/* Big count */}
      <div style={{
        textAlign: 'center', marginBottom: 20,
        display: 'flex', flexDirection: 'column', alignItems: 'center',
      }}>
        <div style={{
          display: 'flex', alignItems: 'baseline', gap: 4,
          animation: 'countUp 300ms cubic-bezier(0.22,1,0.36,1) both',
        }}>
          <span style={{
            fontSize: 56, fontWeight: 800, lineHeight: 1,
            letterSpacing: '-0.04em',
            fontVariantNumeric: 'tabular-nums',
            color: hitGoal ? 'var(--accent)' : 'var(--text)',
            transition: 'color 400ms ease',
          }}>
            {completed}
          </span>
          <span style={{
            fontSize: 22, fontWeight: 400, color: 'var(--text-muted)',
            letterSpacing: '-0.01em',
          }}>
            /{goal}
          </span>
        </div>
        <p style={{
          fontSize: 11, fontWeight: 600, letterSpacing: '0.12em',
          color: hitGoal ? 'rgba(34,197,94,0.6)' : '#2a2a2a',
          textTransform: 'uppercase', marginTop: 4,
          transition: 'color 400ms ease',
        }}>
          {hitGoal ? 'goal reached' : 'tasks today'}
        </p>
      </div>

      {/* Dot grid */}
      <div style={{
        display: 'flex', justifyContent: 'center',
        flexWrap: 'wrap', gap: 10, marginBottom: hitGoal ? 20 : 0,
      }}>
        {Array.from({ length: goal }).map((_, i) => {
          const filled = i < completed;
          return (
            <div
              key={i}
              title={filled ? `Task ${i + 1} done` : `Task ${i + 1}`}
              style={{
                width: 36, height: 36,
                borderRadius: '50%',
                background: filled ? 'var(--accent)' : '#111',
                border: `2px solid ${filled ? 'var(--accent)' : '#1e1e1e'}`,
                boxShadow: filled
                  ? `0 0 14px rgba(34,197,94,0.45), 0 0 4px rgba(34,197,94,0.3)`
                  : 'none',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'background 300ms ease, box-shadow 300ms ease, border-color 300ms ease',
                transitionDelay: `${i * 60}ms`,
                animation: filled ? `dotPop 420ms cubic-bezier(0.22,1,0.36,1) both` : 'none',
                animationDelay: `${i * 60}ms`,
              }}
            >
              {filled && (
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none"
                  stroke="#0A0A0A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="2 7 5.5 10.5 12 3.5" />
                </svg>
              )}
            </div>
          );
        })}

        {/* Bonus dots if over goal */}
        {Array.from({ length: extraDone }).map((_, i) => (
          <div
            key={`extra-${i}`}
            style={{
              width: 36, height: 36, borderRadius: '50%',
              background: 'rgba(34,197,94,0.15)',
              border: '2px solid rgba(34,197,94,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              animation: `dotPop 420ms cubic-bezier(0.22,1,0.36,1) both`,
            }}
          >
            <span style={{ fontSize: 14, color: 'var(--accent)' }}>+</span>
          </div>
        ))}
      </div>

      {/* Goal hit celebration */}
      {hitGoal && (
        <div style={{
          padding: '16px 20px',
          background: 'rgba(34,197,94,0.06)',
          border: '1px solid rgba(34,197,94,0.15)',
          borderRadius: 14,
          textAlign: 'center',
          animation: 'fadeIn 500ms ease both',
          animationDelay: `${goal * 60 + 200}ms`,
          opacity: 0,
          animationFillMode: 'forwards',
        }}>
          <p style={{
            fontSize: 15, fontWeight: 700,
            color: 'var(--accent)', marginBottom: 4,
            letterSpacing: '-0.01em',
          }}>
            You hit your goal.
          </p>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5 }}>
            Take a break — you earned it.
            {overGoal && ` ${extraDone} bonus task${extraDone > 1 ? 's' : ''} done too.`}
          </p>
        </div>
      )}
    </div>
  );
}
