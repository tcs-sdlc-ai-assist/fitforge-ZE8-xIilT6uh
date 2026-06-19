import { useState, useEffect, useCallback, useRef } from 'react';
import clsx from 'clsx';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface RestTimerProps {
  defaultSeconds?: number;
}

const PRESETS = [30, 60, 90, 120, 180] as const;

function playBeep(): void {
  try {
    const ctx = new AudioContext();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.5);
  } catch {
    // Web Audio API not available — silently ignore
  }
}

export const RestTimer: React.FC<RestTimerProps> = ({ defaultSeconds = 90 }) => {
  const [duration, setDuration] = useState(defaultSeconds);
  const [remaining, setRemaining] = useState(defaultSeconds);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hasBeepedRef = useRef(false);

  const clearTimer = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (running && remaining > 0) {
      intervalRef.current = setInterval(() => {
        setRemaining((prev) => {
          if (prev <= 1) {
            clearTimer();
            setRunning(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return clearTimer;
  }, [running, remaining, clearTimer]);

  useEffect(() => {
    if (remaining === 0 && !hasBeepedRef.current) {
      hasBeepedRef.current = true;
      playBeep();
    }
    if (remaining > 0) {
      hasBeepedRef.current = false;
    }
  }, [remaining]);

  const handleStart = () => {
    if (remaining === 0) {
      setRemaining(duration);
    }
    setRunning(true);
  };

  const handlePause = () => {
    setRunning(false);
  };

  const handleReset = () => {
    setRunning(false);
    clearTimer();
    setRemaining(duration);
    hasBeepedRef.current = false;
  };

  const handlePreset = (seconds: number) => {
    setDuration(seconds);
    setRemaining(seconds);
    setRunning(false);
    clearTimer();
    hasBeepedRef.current = false;
  };

  const progress = duration > 0 ? remaining / duration : 0;
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference * (1 - progress);

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const display = `${minutes}:${seconds.toString().padStart(2, '0')}`;

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative flex h-32 w-32 items-center justify-center">
        <svg
          className="absolute inset-0 -rotate-90"
          viewBox="0 0 100 100"
          aria-hidden="true"
        >
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            className="text-neutral-200"
          />
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className={clsx(
              'transition-all duration-300',
              remaining === 0 ? 'text-error-500' : 'text-primary-600',
            )}
          />
        </svg>
        <span
          className={clsx(
            'relative z-10 text-2xl font-bold tabular-nums',
            remaining === 0 ? 'text-error-600' : 'text-neutral-900',
          )}
          aria-live="polite"
          aria-label={`${minutes} minutes ${seconds} seconds remaining`}
        >
          {display}
        </span>
      </div>

      <div className="flex items-center gap-2">
        {running ? (
          <Button variant="secondary" size="sm" onClick={handlePause}>
            <Pause className="h-4 w-4" aria-hidden="true" />
            Pause
          </Button>
        ) : (
          <Button variant="primary" size="sm" onClick={handleStart}>
            <Play className="h-4 w-4" aria-hidden="true" />
            Start
          </Button>
        )}
        <Button variant="ghost" size="sm" onClick={handleReset}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Reset
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => handlePreset(preset)}
            className={clsx(
              'rounded-lg px-3 py-1 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1',
              duration === preset
                ? 'bg-primary-600 text-white'
                : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200',
            )}
          >
            {preset >= 60 ? `${preset / 60}m` : `${preset}s`}
          </button>
        ))}
      </div>
    </div>
  );
};
