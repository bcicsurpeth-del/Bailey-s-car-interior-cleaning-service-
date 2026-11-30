import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

function formatCurrentTime(now: Date): { timeText: string; dateText: string } {
  const timeText = now.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const dateText = now.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  return { timeText, dateText };
}

interface LiveClockProps {
  variant?: 'banner' | 'compact';
}

export function LiveClock({ variant = 'banner' }: LiveClockProps) {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const { timeText, dateText } = formatCurrentTime(now);

  const inner =
    variant === 'compact' ? (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap">
        <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400 shrink-0" aria-hidden="true" />
        <span>Current time:</span>
        <time
          dateTime={now.toISOString()}
          className="font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums"
        >
          {timeText}
        </time>
        <span className="hidden sm:inline text-slate-400 dark:text-slate-500">· {dateText}</span>
      </span>
    ) : (
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/95 dark:bg-slate-900/95 border border-sky-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 shadow-2xs whitespace-nowrap">
        <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400 shrink-0" aria-hidden="true" />
        <span className="font-semibold text-slate-600 dark:text-slate-300">Current time:</span>
        <time
          dateTime={now.toISOString()}
          className="font-mono font-extrabold text-slate-900 dark:text-white tabular-nums"
        >
          {timeText}
        </time>
        <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
          |
        </span>
        <span className="font-medium text-slate-600 dark:text-slate-300">{dateText}</span>
      </div>
    );

  return (
    <a
      href="https://timeinuk.co.uk/uk-time-now/"
      target="_blank"
      rel="noopener noreferrer"
      title="View Live Current Time in the UK at TimeInUK"
      aria-label="View Live Current Time in the UK at TimeInUK"
      className="inline-block hover:opacity-95 hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer"
    >
      {inner}
    </a>
  );
}
