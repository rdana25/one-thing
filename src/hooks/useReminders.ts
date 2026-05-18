import { useCallback, useEffect, useRef } from 'react';

// Minutes away → notification message factory
const AWAY_STAGES: Array<{ minutes: number; message: (task: string) => string }> = [
  {
    minutes: 3,
    message: task => `Hey — still working on "${task}"?`,
  },
  {
    minutes: 8,
    message: task => `You've been gone 8 minutes. "${task}" is waiting.`,
  },
  {
    minutes: 15,
    message: task => `Still scrolling? Get back to "${task}". One thing.`,
  },
  {
    minutes: 25,
    message: _task => `25 minutes away. Instagram will be there later. Let's go.`,
  },
  {
    minutes: 45,
    message: () => `Okay. Seriously. Come back. You had a plan.`,
  },
];

// Periodic on-task check-ins (minutes since task started)
const CHECKIN_STAGES: Array<{ minutes: number; message: (task: string) => string }> = [
  { minutes: 20, message: task => `20 minutes on "${task}". Keep going. 💪` },
  { minutes: 45, message: task => `45 minutes deep on "${task}". Still in the zone?` },
  { minutes: 90, message: task => `1.5 hrs on "${task}". Take a breath. Then finish it.` },
];

export type NotifPermission = 'granted' | 'denied' | 'default' | 'unsupported';

export function useReminders(taskText: string | null, taskStartedAt: number | null) {
  const awayTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const checkinTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const isAway = useRef(false);

  const clearAwayTimers = useCallback(() => {
    awayTimers.current.forEach(clearTimeout);
    awayTimers.current = [];
  }, []);

  const clearCheckinTimers = useCallback(() => {
    checkinTimers.current.forEach(clearTimeout);
    checkinTimers.current = [];
  }, []);

  const notify = useCallback((title: string, body: string) => {
    if (Notification.permission !== 'granted') return;
    try {
      const n = new Notification(title, {
        body,
        icon: '/favicon.svg',
        badge: '/favicon.svg',
        tag: 'onething-reminder',
        requireInteraction: false,
        silent: false,
      });
      n.onclick = () => {
        window.focus();
        n.close();
      };
    } catch {
      // Notification blocked or not supported
    }
  }, []);

  // Called when page becomes hidden — schedule escalating away notifications
  const startAwayNotifications = useCallback((task: string) => {
    clearAwayTimers();
    isAway.current = true;

    AWAY_STAGES.forEach(stage => {
      const id = setTimeout(() => {
        if (!isAway.current) return;
        notify('One Thing', stage.message(task));
      }, stage.minutes * 60 * 1000);
      awayTimers.current.push(id);
    });
  }, [clearAwayTimers, notify]);

  // Called when page becomes visible again
  const stopAwayNotifications = useCallback(() => {
    isAway.current = false;
    clearAwayTimers();
  }, [clearAwayTimers]);

  // Schedule periodic on-task check-ins from task start time
  const scheduleCheckins = useCallback((task: string, startedAt: number) => {
    clearCheckinTimers();
    const elapsed = Date.now() - startedAt;

    CHECKIN_STAGES.forEach(stage => {
      const delay = stage.minutes * 60 * 1000 - elapsed;
      if (delay <= 0) return;
      const id = setTimeout(() => {
        // Only notify if page is visible (user is actually here)
        if (!document.hidden) {
          notify('One Thing', stage.message(task));
        }
      }, delay);
      checkinTimers.current.push(id);
    });
  }, [clearCheckinTimers, notify]);

  // Listen to visibility changes
  useEffect(() => {
    if (!taskText) {
      clearAwayTimers();
      return;
    }

    const handleVisibility = () => {
      if (document.hidden) {
        startAwayNotifications(taskText);
      } else {
        stopAwayNotifications();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      clearAwayTimers();
    };
  }, [taskText, startAwayNotifications, stopAwayNotifications, clearAwayTimers]);

  // Schedule check-ins when task changes
  useEffect(() => {
    if (!taskText || !taskStartedAt) {
      clearCheckinTimers();
      return;
    }
    scheduleCheckins(taskText, taskStartedAt);
    return clearCheckinTimers;
  }, [taskText, taskStartedAt, scheduleCheckins, clearCheckinTimers]);

  const requestPermission = useCallback(async (): Promise<NotifPermission> => {
    if (!('Notification' in window)) return 'unsupported';
    if (Notification.permission === 'granted') return 'granted';
    if (Notification.permission === 'denied') return 'denied';
    try {
      const result = await Notification.requestPermission();
      return result as NotifPermission;
    } catch {
      return 'denied';
    }
  }, []);

  const currentPermission = (): NotifPermission => {
    if (!('Notification' in window)) return 'unsupported';
    return Notification.permission as NotifPermission;
  };

  return { requestPermission, currentPermission };
}
