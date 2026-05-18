import { useCallback, useEffect, useState } from 'react';
import type { AppState, Task, WorkMode } from './types';
import { generateId, loadState, saveState } from './store';
import { usePageVisibility } from './hooks/usePageVisibility';
import { useReminders } from './hooks/useReminders';
import CurrentTask from './components/CurrentTask';
import BrainDump from './components/BrainDump';
import PickNext from './components/PickNext';
import QueueDrawer from './components/QueueDrawer';
import WelcomeBack from './components/WelcomeBack';
import ReminderBanner from './components/ReminderBanner';
import PomodoroBreak from './components/PomodoroBreak';
import DailyGoalBar from './components/DailyGoalBar';
import TaskSetup from './components/TaskSetup';
import './index.css';

type Phase =
  | { name: 'idle' }
  | { name: 'task' }
  | { name: 'completing' }
  | { name: 'pickNext' };

const WELCOME_BACK_THRESHOLD = 90; // seconds

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [phase, setPhase] = useState<Phase>(() =>
    loadState().currentTask ? { name: 'task' } : { name: 'idle' }
  );
  const [showBrainDump, setShowBrainDump] = useState(false);
  const [showQueueDrawer, setShowQueueDrawer] = useState(false);
  const [showWelcomeBack, setShowWelcomeBack] = useState(false);
  const [showPomodoroBreak, setShowPomodoroBreak] = useState(false);
  const [secondsAway, setSecondsAway] = useState(0);
  const [taskExiting, setTaskExiting] = useState(false);
  const [notifPermission, setNotifPermission] = useState<'granted' | 'denied' | 'default' | 'unsupported'>(() => {
    if (!('Notification' in window)) return 'unsupported';
    return Notification.permission as 'granted' | 'denied' | 'default';
  });

  const visibility = usePageVisibility();
  const { requestPermission } = useReminders(
    state.currentTask?.text ?? null,
    state.currentTask?.startedAt ?? null,
  );

  useEffect(() => { saveState(state); }, [state]);

  // Welcome back on returning from distraction
  useEffect(() => {
    if (
      visibility.isVisible &&
      visibility.secondsAway >= WELCOME_BACK_THRESHOLD &&
      phase.name === 'task' &&
      state.currentTask
    ) {
      setSecondsAway(visibility.secondsAway);
      setShowWelcomeBack(true);
    }
  }, [visibility.isVisible, visibility.secondsAway, phase.name, state.currentTask]);

  const startTask = useCallback((text: string, mode: WorkMode, queue?: Task[]) => {
    const workMode: WorkMode = mode.type === 'pomodoro'
      ? { ...mode, blockNumber: 1 }
      : mode;
    setState(prev => ({
      ...prev,
      currentTask: { text, startedAt: Date.now(), workMode },
      queue: queue ?? prev.queue,
    }));
    setPhase({ name: 'task' });
    setTaskExiting(false);
    setShowWelcomeBack(false);
    setShowPomodoroBreak(false);
  }, []);

  const handleSetupStart = useCallback((first: string, rest: string[], mode: WorkMode) => {
    const restTasks = rest.map(text => ({ id: generateId(), text, createdAt: Date.now() }));
    setState(prev => ({ ...prev, queue: [...restTasks, ...prev.queue] }));
    startTask(first, mode, [...restTasks, ...state.queue]);
  }, [state.queue, startTask]);

  const handleDone = useCallback(() => {
    setTaskExiting(true);
    setShowWelcomeBack(false);
    setShowPomodoroBreak(false);
    setTimeout(() => {
      setState(prev => ({
        ...prev,
        currentTask: null,
        completedCount: prev.completedCount + 1,
        daily: { ...prev.daily, completed: prev.daily.completed + 1 },
      }));
      setPhase({ name: 'completing' });
      setTimeout(() => setPhase({ name: 'pickNext' }), 600);
    }, 280);
  }, []);

  // Pomodoro: block ended → show break overlay
  const handlePomodoroBlockEnd = useCallback((_blockNumber: number) => {
    setShowPomodoroBreak(true);
    if (Notification.permission === 'granted') {
      new Notification('One Thing', {
        body: `Block done! Take a ${5}-min break.`,
        tag: 'pomodoro-break',
      });
    }
  }, []);

  // Pomodoro: start next block
  const handleNextPomodoroBlock = useCallback(() => {
    setShowPomodoroBreak(false);
    setState(prev => {
      if (!prev.currentTask || prev.currentTask.workMode.type !== 'pomodoro') return prev;
      const oldMode = prev.currentTask.workMode;
      return {
        ...prev,
        currentTask: {
          ...prev.currentTask,
          startedAt: Date.now(),
          workMode: { ...oldMode, blockNumber: oldMode.blockNumber + 1 },
        },
      };
    });
  }, []);

  const handlePickNext = useCallback((task: Task, mode: WorkMode) => {
    const newQueue = state.queue.filter(q => q.id !== task.id);
    setState(prev => ({ ...prev, queue: newQueue }));
    startTask(task.text, mode, newQueue);
  }, [state.queue, startTask]);

  const handleAddNewFromPickNext = useCallback((text: string, mode: WorkMode) => {
    startTask(text, mode, state.queue);
  }, [state.queue, startTask]);

  const handleBrainDump = useCallback((text: string) => {
    setState(prev => ({
      ...prev,
      queue: [...prev.queue, { id: generateId(), text, createdAt: Date.now() }],
    }));
    setShowBrainDump(false);
  }, []);

  const handleDeleteFromQueue = useCallback((id: string) => {
    setState(prev => ({ ...prev, queue: prev.queue.filter(q => q.id !== id) }));
  }, []);

  const handleReorderQueue = useCallback((queue: Task[]) => {
    setState(prev => ({ ...prev, queue }));
  }, []);

  const handleMakeCurrent = useCallback((task: Task) => {
    setState(prev => {
      const newQueue = prev.queue.filter(q => q.id !== task.id);
      if (prev.currentTask) {
        newQueue.unshift({ id: generateId(), text: prev.currentTask.text, createdAt: Date.now() });
      }
      const workMode = prev.currentTask?.workMode ?? { type: 'free' as const };
      return {
        ...prev,
        currentTask: { text: task.text, startedAt: Date.now(), workMode },
        queue: newQueue,
      };
    });
    setShowQueueDrawer(false);
    setPhase({ name: 'task' });
    setTaskExiting(false);
  }, []);

  const handleSetGoal = useCallback((goal: number) => {
    setState(prev => ({ ...prev, daily: { ...prev.daily, goal } }));
  }, []);

  const handleEnableReminders = async () => {
    const result = await requestPermission();
    setNotifPermission(result === 'unsupported' ? 'unsupported' : result as 'granted' | 'denied' | 'default');
  };

  return (
    <div style={{ height: '100%', background: 'var(--bg)', position: 'relative' }}>
      <div style={{
        position: 'relative', width: '100%', maxWidth: 480,
        margin: '0 auto', height: '100%', overflow: 'hidden',
      }}>

        {/* ── Idle / Task setup ── */}
        {phase.name === 'idle' && (
          <TaskSetup onStart={handleSetupStart} />
        )}

        {/* ── Active task ── */}
        {(phase.name === 'task' || (taskExiting && phase.name !== 'completing')) && state.currentTask && (
          <>
            <CurrentTask
              text={state.currentTask.text}
              startedAt={state.currentTask.startedAt}
              workMode={state.currentTask.workMode}
              onDone={handleDone}
              onBrainDump={() => setShowBrainDump(true)}
              onOpenQueue={() => setShowQueueDrawer(true)}
              onPomodoroBlockEnd={handlePomodoroBlockEnd}
              queueCount={state.queue.length}
              exiting={taskExiting}
            />
            {!taskExiting && (
              <>
                <DailyGoalBar daily={state.daily} onSetGoal={handleSetGoal} compact />
                <ReminderBanner permission={notifPermission} onEnable={handleEnableReminders} />
              </>
            )}
          </>
        )}

        {/* ── Done flash ── */}
        {phase.name === 'completing' && (
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'var(--bg)',
            animation: 'flashGreen 600ms ease-out both', zIndex: 10,
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <div style={{
                width: 56, height: 56, borderRadius: '50%',
                background: 'rgba(34,197,94,0.12)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                animation: 'checkBounce 350ms cubic-bezier(0.22,1,0.36,1) both',
                animationDelay: '60ms',
              }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
                  stroke="#22C55E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <p style={{
                fontSize: 14, fontWeight: 600, color: 'var(--accent)',
                animation: 'fadeIn 250ms ease both', animationDelay: '120ms',
              }}>Done</p>
              {state.daily.goal && (
                <p style={{
                  fontSize: 12, color: 'var(--text-muted)',
                  animation: 'fadeIn 250ms ease both', animationDelay: '250ms',
                }}>
                  {state.daily.completed + 1} of {state.daily.goal} today
                </p>
              )}
            </div>
          </div>
        )}

        {/* ── Pick next ── */}
        {phase.name === 'pickNext' && (
          <PickNext
            queue={state.queue}
            daily={state.daily}
            onPick={handlePickNext}
            onAddNew={handleAddNewFromPickNext}
            onSetGoal={handleSetGoal}
          />
        )}

        {/* ── Pomodoro break ── */}
        {showPomodoroBreak && state.currentTask?.workMode.type === 'pomodoro' && (
          <PomodoroBreak
            blockNumber={state.currentTask.workMode.blockNumber}
            blockMinutes={state.currentTask.workMode.blockMinutes}
            taskText={state.currentTask.text}
            onNextBlock={handleNextPomodoroBlock}
            onDone={handleDone}
          />
        )}

        {/* ── Welcome back ── */}
        {showWelcomeBack && state.currentTask && (
          <WelcomeBack
            taskText={state.currentTask.text}
            secondsAway={secondsAway}
            onKeepGoing={() => setShowWelcomeBack(false)}
            onMarkDone={handleDone}
            onSwitch={() => { setShowWelcomeBack(false); setShowQueueDrawer(true); }}
          />
        )}

        {/* ── Brain dump ── */}
        {showBrainDump && (
          <BrainDump onSave={handleBrainDump} onClose={() => setShowBrainDump(false)} />
        )}

        {/* ── Queue drawer ── */}
        {showQueueDrawer && (
          <QueueDrawer
            queue={state.queue}
            onClose={() => setShowQueueDrawer(false)}
            onDelete={handleDeleteFromQueue}
            onReorder={handleReorderQueue}
            onMakeCurrent={handleMakeCurrent}
          />
        )}
      </div>
    </div>
  );
}
