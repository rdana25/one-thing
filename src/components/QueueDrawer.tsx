import { useEffect, useRef, useState } from 'react';
import type { Task } from '../types';

interface Props {
  queue: Task[];
  onClose: () => void;
  onDelete: (id: string) => void;
  onReorder: (queue: Task[]) => void;
  onMakeCurrent: (task: Task) => void;
}

export default function QueueDrawer({ queue, onClose, onDelete, onReorder, onMakeCurrent }: Props) {
  const [items, setItems] = useState(queue);
  const dragIndex = useRef<number | null>(null);
  const dragOverIndex = useRef<number | null>(null);

  // Sync external queue changes
  useEffect(() => setItems(queue), [queue]);

  const handleDragStart = (i: number) => {
    dragIndex.current = i;
  };

  const handleDragEnter = (i: number) => {
    dragOverIndex.current = i;
    if (dragIndex.current === null || dragIndex.current === i) return;
    const next = [...items];
    const [moved] = next.splice(dragIndex.current, 1);
    next.splice(i, 0, moved);
    dragIndex.current = i;
    setItems(next);
  };

  const handleDragEnd = () => {
    onReorder(items);
    dragIndex.current = null;
    dragOverIndex.current = null;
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

      {/* Drawer */}
      <div
        style={{
          position: 'fixed', top: 0, right: 0, bottom: 0,
          width: '100%', maxWidth: 360,
          background: '#0e0e0e',
          borderLeft: '1px solid #1a1a1a',
          display: 'flex', flexDirection: 'column',
          zIndex: 50,
          animation: 'slideRightIn 300ms cubic-bezier(0.22,1,0.36,1) both',
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '20px 20px 16px',
          borderBottom: '1px solid #1a1a1a',
        }}>
          <div>
            <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>Queue</p>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
              {items.length} {items.length === 1 ? 'task' : 'tasks'} · drag to reorder
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              width: 32, height: 32, borderRadius: 6,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--text-muted)',
              transition: 'color 200ms ease, background 200ms ease',
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLButtonElement).style.color = 'var(--text)';
              (e.currentTarget as HTMLButtonElement).style.background = '#1a1a1a';
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-muted)';
              (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
            }}
          >
            <CloseIcon />
          </button>
        </div>

        {/* List */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '12px 12px' }}>
          {items.length === 0 && (
            <p style={{
              textAlign: 'center', color: 'var(--text-muted)',
              fontSize: 14, marginTop: 48,
            }}>
              Queue is empty
            </p>
          )}
          {items.map((task, i) => (
            <div
              key={task.id}
              draggable
              onDragStart={() => handleDragStart(i)}
              onDragEnter={() => handleDragEnter(i)}
              onDragEnd={handleDragEnd}
              onDragOver={e => e.preventDefault()}
              style={{
                display: 'flex', alignItems: 'center', gap: 10,
                background: 'var(--bg-card)',
                border: '1px solid var(--bg-card-border)',
                borderRadius: 'var(--radius-card)',
                padding: '14px 12px',
                marginBottom: 8,
                cursor: 'grab',
                transition: 'border-color 200ms ease, background 200ms ease',
                animation: `fadeIn 250ms cubic-bezier(0.22,1,0.36,1) both`,
                animationDelay: `${i * 40}ms`,
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLDivElement).style.borderColor = '#2a2a2a';
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--bg-card-border)';
              }}
            >
              {/* Drag handle */}
              <span style={{ color: '#333', flexShrink: 0, cursor: 'grab', lineHeight: 0 }}>
                <DragIcon />
              </span>

              {/* Task text — tappable to make current */}
              <button
                onClick={() => onMakeCurrent(task)}
                style={{
                  flex: 1, textAlign: 'left',
                  fontSize: 14, fontWeight: 500,
                  color: 'var(--text)', lineHeight: 1.4,
                  background: 'none', padding: 0,
                  cursor: 'pointer',
                  transition: 'color 200ms ease',
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLButtonElement).style.color = 'var(--accent)';
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLButtonElement).style.color = 'var(--text)';
                }}
                title="Make current"
              >
                {task.text}
              </button>

              {/* Delete */}
              <button
                onClick={() => onDelete(task.id)}
                style={{
                  flexShrink: 0, width: 24, height: 24,
                  borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#2a2a2a', transition: 'color 200ms ease, background 200ms ease',
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLButtonElement).style.color = '#888';
                  (e.currentTarget as HTMLButtonElement).style.background = '#1e1e1e';
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLButtonElement).style.color = '#2a2a2a';
                  (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
                }}
                title="Remove"
              >
                <XIcon />
              </button>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function CloseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <line x1="3" y1="3" x2="13" y2="13" />
      <line x1="13" y1="3" x2="3" y2="13" />
    </svg>
  );
}

function DragIcon() {
  return (
    <svg width="12" height="14" viewBox="0 0 12 14" fill="currentColor">
      <circle cx="3" cy="3" r="1.2" />
      <circle cx="9" cy="3" r="1.2" />
      <circle cx="3" cy="7" r="1.2" />
      <circle cx="9" cy="7" r="1.2" />
      <circle cx="3" cy="11" r="1.2" />
      <circle cx="9" cy="11" r="1.2" />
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
