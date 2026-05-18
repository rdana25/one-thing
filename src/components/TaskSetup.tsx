import { useEffect, useRef, useState } from 'react';
import type { WorkMode } from '../types';
import WorkModePicker from './WorkModePicker';

interface SetupTask {
  id: string;
  text: string;
}

interface Props {
  onStart: (first: string, rest: string[], mode: WorkMode) => void;
}

export default function TaskSetup({ onStart }: Props) {
  const [input, setInput] = useState('');
  const [tasks, setTasks] = useState<SetupTask[]>([]);
  const [mode, setMode] = useState<WorkMode>({ type: 'free' });
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 80);
    return () => clearTimeout(t);
  }, []);

  const addTask = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setTasks(prev => [...prev, { id: `${Date.now()}-${Math.random()}`, text: trimmed }]);
    setInput('');
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const removeTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const handleStart = () => {
    const pending = input.trim();
    const all = pending
      ? [...tasks.map(t => t.text), pending]
      : tasks.map(t => t.text);
    if (!all.length) return;
    onStart(all[0], all.slice(1), mode);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (input.trim()) {
        addTask(input);
      } else if (tasks.length > 0) {
        // Empty Enter with tasks ready → start
        handleStart();
      }
    }
    if (e.key === 'Backspace' && input === '' && tasks.length > 0) {
      // Remove last task on backspace from empty input
      setTasks(prev => prev.slice(0, -1));
    }
  };

  const hasAnything = tasks.length > 0 || input.trim().length > 0;

  return (
    <div style={{
      position: 'absolute', inset: 0,
      display: 'flex', flexDirection: 'column',
      padding: '0 24px',
      overflowY: 'auto',
      animation: 'fadeIn 300ms cubic-bezier(0.22,1,0.36,1) both',
    }}>
      {/* Logo — top left */}
      <div style={{
        position: 'absolute', top: 22, left: 24,
        display: 'flex', alignItems: 'center', gap: 7,
        pointerEvents: 'none',
      }}>
        <LogoMark />
        <span style={{
          fontSize: 12, fontWeight: 700, letterSpacing: '0.12em',
          color: '#2a2a2a', textTransform: 'uppercase',
        }}>One Thing</span>
      </div>
      {/* Scrollable content, vertically centered when short */}
      <div style={{
        flex: 1,
        display: 'flex', flexDirection: 'column',
        justifyContent: tasks.length > 0 ? 'flex-start' : 'center',
        paddingTop: tasks.length > 0 ? 48 : 0,
        paddingBottom: 120,
        transition: 'justify-content 300ms ease',
      }}>

        <p style={{
          fontSize: 11, fontWeight: 700, letterSpacing: '0.18em',
          color: 'var(--text-muted)', textTransform: 'uppercase',
          textAlign: 'center',
          marginBottom: tasks.length > 0 ? 28 : 40,
          transition: 'margin 300ms ease',
        }}>
          One Thing
        </p>

        {/* Task list */}
        {tasks.length > 0 && (
          <div style={{
            display: 'flex', flexDirection: 'column', gap: 8,
            marginBottom: 20, width: '100%',
          }}>
            {tasks.map((task, i) => (
              <div
                key={task.id}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  background: '#111',
                  border: '1px solid #1a1a1a',
                  borderRadius: 10,
                  padding: '12px 14px',
                  animation: 'fadeIn 220ms cubic-bezier(0.22,1,0.36,1) both',
                }}
              >
                {/* Number badge */}
                <span style={{
                  flexShrink: 0,
                  width: 22, height: 22,
                  borderRadius: '50%',
                  background: i === 0 ? 'var(--accent)' : '#1e1e1e',
                  color: i === 0 ? '#0A0A0A' : '#444',
                  fontSize: 11, fontWeight: 700,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'background 200ms ease, color 200ms ease',
                }}>
                  {i + 1}
                </span>

                <span style={{
                  flex: 1,
                  fontSize: 15, fontWeight: 500,
                  color: i === 0 ? 'var(--text)' : 'var(--text-muted)',
                  lineHeight: 1.4,
                  transition: 'color 200ms ease',
                }}>
                  {task.text}
                </span>

                {i === 0 && (
                  <span style={{
                    fontSize: 10, fontWeight: 700, letterSpacing: '0.1em',
                    color: 'rgba(34,197,94,0.5)', textTransform: 'uppercase',
                    flexShrink: 0,
                  }}>
                    first
                  </span>
                )}

                <button
                  onClick={() => removeTask(task.id)}
                  style={{
                    flexShrink: 0, width: 24, height: 24,
                    borderRadius: 6,
                    color: '#2a2a2a',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'color 150ms ease, background 150ms ease',
                  }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLButtonElement).style.color = '#888';
                    (e.currentTarget as HTMLButtonElement).style.background = '#1e1e1e';
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLButtonElement).style.color = '#2a2a2a';
                    (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
                  }}
                >
                  <XIcon />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Input */}
        <input
          ref={inputRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={tasks.length === 0 ? 'What are you working on?' : 'Add another task…'}
          style={{
            background: 'transparent', border: 'none',
            borderBottom: `1px solid ${tasks.length > 0 ? '#1a1a1a' : '#1e1e1e'}`,
            outline: 'none',
            fontSize: tasks.length === 0 ? 'clamp(20px, 5vw, 28px)' : 18,
            fontWeight: tasks.length === 0 ? 600 : 500,
            color: 'var(--text)',
            textAlign: tasks.length === 0 ? 'center' : 'left',
            padding: '8px 0 12px',
            width: '100%',
            caretColor: 'var(--accent)',
            transition: 'font-size 250ms ease, text-align 250ms ease, border-color 200ms ease',
          }}
          onFocus={e => { (e.target as HTMLInputElement).style.borderBottomColor = '#333'; }}
          onBlur={e => { (e.target as HTMLInputElement).style.borderBottomColor = tasks.length > 0 ? '#1a1a1a' : '#1e1e1e'; }}
          autoComplete="off" autoCorrect="off" spellCheck={false}
        />

        {/* Hint */}
        <p style={{
          fontSize: 11, color: '#222',
          marginTop: 10,
          textAlign: tasks.length === 0 ? 'center' : 'left',
          transition: 'text-align 250ms ease',
          letterSpacing: '0.02em',
        }}>
          {tasks.length === 0
            ? 'Enter to add · Enter again to start'
            : `Enter to add · ${tasks.length + (input.trim() ? 1 : 0)} task${tasks.length + (input.trim() ? 1 : 0) !== 1 ? 's' : ''} queued`}
        </p>

        <WorkModePicker value={mode} onChange={setMode} />
      </div>

      {/* Credit */}
      <p style={{
        position: 'absolute', bottom: hasAnything ? 100 : 20, left: 0, right: 0,
        textAlign: 'center',
        fontSize: 11, color: 'var(--accent)',
        letterSpacing: '0.03em',
        opacity: 0.5,
        transition: 'bottom 200ms ease',
        pointerEvents: 'none',
      }}>
        Made with ADHD Love by Riccardo Dana
      </p>

      {/* Start button — fixed at bottom */}
      {hasAnything && (
        <div style={{
          position: 'absolute', bottom: 32, left: 24, right: 24,
          animation: 'fadeIn 200ms ease both',
        }}>
          <button
            onClick={handleStart}
            style={{
              width: '100%',
              padding: '15px',
              background: 'var(--accent)',
              color: '#0A0A0A',
              borderRadius: 'var(--radius-btn)',
              fontSize: 15, fontWeight: 700,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              transition: 'background 150ms ease, transform 100ms ease',
              letterSpacing: '-0.01em',
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLButtonElement).style.background = 'var(--accent-dim)';
              (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.01)';
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLButtonElement).style.background = 'var(--accent)';
              (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)';
            }}
            onMouseDown={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'scale(0.98)'; }}
            onMouseUp={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.01)'; }}
          >
            Start
            {tasks.length > 1 || (tasks.length === 1 && input.trim()) ? (
              <span style={{
                fontSize: 12, fontWeight: 600,
                background: 'rgba(0,0,0,0.15)',
                borderRadius: 12, padding: '2px 8px',
              }}>
                {tasks.length + (input.trim() ? 1 : 0)} tasks
              </span>
            ) : (
              <ArrowIcon />
            )}
          </button>
        </div>
      )}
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

function XIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <line x1="2" y1="2" x2="10" y2="10" />
      <line x1="10" y1="2" x2="2" y2="10" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="8" x2="13" y2="8" />
      <polyline points="9 4 13 8 9 12" />
    </svg>
  );
}
