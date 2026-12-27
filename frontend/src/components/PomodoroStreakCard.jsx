import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";

const MODES = {
  Focus: 1500,
  Break: 300,
};

const STREAK_KEY = "studyhub_streak";

function getLocalDateKey(offsetDays = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function readStreak() {
  try {
    const raw = localStorage.getItem(STREAK_KEY);
    if (!raw) return { count: 0, lastDate: null, sessionsToday: 0 };
    const parsed = JSON.parse(raw);
    const today = getLocalDateKey(0);
    return {
      count: Number(parsed.count) || 0,
      lastDate: parsed.lastDate || null,
      sessionsToday: parsed.lastDate === today ? Number(parsed.sessionsToday) || 0 : 0,
    };
  } catch {
    return { count: 0, lastDate: null, sessionsToday: 0 };
  }
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

export default function PomodoroStreakCard() {
  const [mode, setMode] = useState("Focus");
  const [timeLeft, setTimeLeft] = useState(MODES.Focus);
  const [isRunning, setIsRunning] = useState(false);
  const [streak, setStreak] = useState(readStreak);

  function recordCompletedSession() {
    if (mode !== "Focus") {
      toast.success("Break over! Ready for next focus session.");
      return;
    }

    const today = getLocalDateKey(0);
    const yesterday = getLocalDateKey(-1);

    setStreak((prev) => {
      let nextCount = 1;
      let nextSessionsToday = 1;

      if (prev.lastDate === today) {
        nextCount = Math.max(1, prev.count);
        nextSessionsToday = prev.sessionsToday + 1;
      } else if (prev.lastDate === yesterday) {
        nextCount = prev.count + 1;
        nextSessionsToday = 1;
      }

      const updated = {
        count: nextCount,
        lastDate: today,
        sessionsToday: nextSessionsToday,
      };
      localStorage.setItem(STREAK_KEY, JSON.stringify(updated));
      return updated;
    });

    toast.success("Focus session complete! Streak updated.");
  }

  useEffect(() => {
    if (!isRunning) return undefined;

    const intervalId = setInterval(() => {
      setTimeLeft((seconds) => {
        if (seconds <= 1) {
          setIsRunning(false);
          recordCompletedSession();
          return 0;
        }
        return seconds - 1;
      });
    }, 1000);

    return () => clearInterval(intervalId);
  }, [isRunning, mode]);

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(MODES[mode]);
  };

  const switchMode = () => {
    const nextMode = mode === "Focus" ? "Break" : "Focus";
    setIsRunning(false);
    setMode(nextMode);
    setTimeLeft(MODES[nextMode]);
  };

  return (
    <section className="rounded-2xl border border-stone-800 bg-stone-900/95 p-6 text-stone-100 shadow-lg">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-amber-500">Pomodoro</p>
          <h2 className="mt-1 text-lg font-semibold">{mode} session</h2>
        </div>
        <span className="rounded-full bg-stone-950 px-3 py-1 text-xs text-stone-400">
          {mode === "Focus" ? "25 min" : "5 min"}
        </span>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-stone-800 bg-stone-950 px-4 py-3">
          <p className="text-xs text-stone-400">Daily Streak</p>
          <p className="mt-1 text-xl font-bold text-amber-400">
            {streak.count} {streak.count === 1 ? "day" : "days"}
          </p>
        </div>
        <div className="rounded-xl border border-stone-800 bg-stone-950 px-4 py-3">
          <p className="text-xs text-stone-400">Sessions Today</p>
          <p className="mt-1 text-xl font-bold text-stone-100">{streak.sessionsToday}</p>
        </div>
      </div>

      <div
        className="mb-5 rounded-xl bg-stone-950 px-4 py-6 text-center"
        aria-live="polite"
        aria-label={`${mode} timer, ${formatTime(timeLeft)} remaining`}
      >
        <span className="font-mono text-5xl font-semibold tabular-nums tracking-tight text-amber-500">
          {formatTime(timeLeft)}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => setIsRunning((running) => !running)}
          className="rounded-lg bg-amber-500 px-3 py-2 text-sm font-semibold text-stone-950 transition hover:bg-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-300"
        >
          {isRunning ? "Pause" : "Start"}
        </button>
        <button
          type="button"
          onClick={resetTimer}
          className="rounded-lg border border-stone-800 bg-stone-950 px-3 py-2 text-sm font-medium text-stone-200 transition hover:border-stone-700 focus:outline-none focus:ring-2 focus:ring-amber-500"
        >
          Reset
        </button>
        <button
          type="button"
          onClick={switchMode}
          className="rounded-lg border border-stone-800 bg-stone-950 px-3 py-2 text-sm font-medium text-stone-200 transition hover:border-stone-700 focus:outline-none focus:ring-2 focus:ring-amber-500"
        >
          Switch Mode
        </button>
      </div>
    </section>
  );
}
