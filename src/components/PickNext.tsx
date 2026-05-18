import { useEffect, useRef, useState } from 'react';
import type { Task, WorkMode, DailyStats } from '../types';
import WorkModePicker from './WorkModePicker';
import DailyGoalBar from './DailyGoalBar';

interface Props {
  queue: Task[];
  daily: DailyStats;
  onPick: (task: Task, mode: WorkMode) => void;
  onAddNew: (text: string, mode: WorkMode) => void;
  onSetGoal: (goal: number) => void;
}

export default function PickNext({ queue, daily, onPick, onAddNew, onSetGoal }: Props) {
  const [newTask, setNewTask] = useState('');
  const [mode, setMode] = useState<WorkMode>({ type: 'free' });
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (queue.length === 0) {
      const t = setTimeout(() => inputRef.current?.focus(), 100);
      return () => clearTimeout(t);
    }
  }, [queue.length]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && newTask.trim()) {
      onAddNew(newTask.trim(), mode);
    }
  };

  if (queue.length === 0) {
    return (
      <div style={{
        position: 'fixed', inset: 0,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: '24px 24px 48px',
        overflowY: 'auto',
        animation: 'fadeIn 350ms cubic-bezier(0.22,1,0.36,1) both',
        animationDelay: '80ms',
      }}>
        <DailyGoalBar daily={daily} onSetGoal={onSetGoal} />

        <p style={{
          fontSize: 15, color: 'var(--text-muted)', marginBottom: 32,
          letterSpacing: '0.01em', textAlign: 'center',
        }}>
          Queue empty. What's next?
        </p>
        <input
          ref={inputRef}
          value={newTask}
          onChange={e => setNewTask(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="What are you working on?"
          style={{
            background: 'transparent', border: 'none',
            borderBottom: '1px solid #222', outline: 'none',
            fontSize: 28, fontWeight: 600, color: 'var(--text)',
            textAlign: 'center', padding: '8px 16px 12px',
            width: '100%', maxWidth: 600, caretColor: 'var(--accent)',
          }}
          autoComplete="off"
        />
        <WorkModePicker value={mode} onChange={setMode} />
        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 20 }}>Press Enter to start</p>
      </div>
    );
  }

  return (
    <div style={{
      position: 'fixed', inset: 0,
      display: 'flex', flexDirection: 'column',
      padding: '40px 24px 32px',
      overflowY: 'auto',
      animation: 'fadeIn 300ms cubic-bezier(0.22,1,0.36,1) both',
      animationDelay: '100ms',
    }}>
      <DailyGoalBar daily={daily} onSetGoal={onSetGoal} />

      <p style={{
        fontSize: 13, fontWeight: 600, letterSpacing: '0.1em',
        color: 'var(--text-muted)', textTransform: 'uppercase',
        textAlign: 'center', marginBottom: 6,
      }}>
        Pick your next one
      </p>
      <p style={{ fontSize: 12, color: '#2a2a2a', textAlign: 'center', marginBottom: 24 }}>
        Tap to start
      </p>

      {/* Mode picker — applies to whichever task you pick */}
      <div style={{ maxWidth: 480, width: '100%', margin: '0 auto 20px' }}>
        <WorkModePicker value={mode} onChange={setMode} />
      </div>

      <div style={{
        display: 'flex', flexDirection: 'column', gap: 10,
        maxWidth: 480, width: '100%', margin: '0 auto',
      }}>
        {queue.map((task, i) => (
          <button
            key={task.id}
            onClick={() => onPick(task, mode)}
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--bg-card-border)',
              borderRadius: 'var(--radius-card)',
              padding: '20px 24px',
              textAlign: 'left', color: 'var(--text)',
              fontSize: 17, fontWeight: 500, lineHeight: 1.4, cursor: 'pointer',
              transition: 'border-color 200ms ease, background 200ms ease, transform 150ms ease',
              animation: `fadeIn 280ms cubic-bezier(0.22,1,0.36,1) both`,
              animationDelay: `${150 + i * 50}ms`,
            }}
            onMouseEnter={e => {
              const el = e.currentTarget as HTMLButtonElement;
              el.style.borderColor = '#2e2e2e'; el.style.background = '#181818';
              el.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={e => {
              const el = e.currentTarget as HTMLButtonElement;
              el.style.borderColor = 'var(--bg-card-border)'; el.style.background = 'var(--bg-card)';
              el.style.transform = 'translateY(0)';
            }}
          >
            {task.text}
          </button>
        ))}
      </div>
    </div>
  );
}
