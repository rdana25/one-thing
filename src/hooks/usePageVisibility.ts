import { useEffect, useRef, useState } from 'react';

export interface VisibilityState {
  isVisible: boolean;
  /** seconds away, only set once user returns (resets to 0 when they go away again) */
  secondsAway: number;
}

export function usePageVisibility(): VisibilityState {
  const [state, setState] = useState<VisibilityState>({
    isVisible: !document.hidden,
    secondsAway: 0,
  });

  const hiddenAt = useRef<number | null>(null);

  useEffect(() => {
    const handleChange = () => {
      if (document.hidden) {
        hiddenAt.current = Date.now();
        setState({ isVisible: false, secondsAway: 0 });
      } else {
        const away = hiddenAt.current
          ? Math.floor((Date.now() - hiddenAt.current) / 1000)
          : 0;
        hiddenAt.current = null;
        setState({ isVisible: true, secondsAway: away });
      }
    };

    document.addEventListener('visibilitychange', handleChange);
    return () => document.removeEventListener('visibilitychange', handleChange);
  }, []);

  return state;
}
