import { useMemo, useState } from 'react';
import { type User } from 'firebase/auth';
import { LogOut } from 'lucide-react';
import { clamp, getLastNDaysKeys, getTodayDateKey, VALIDATION } from '../lib/validation';
import {
  type Bookmark,
  type LibraryEntry,
  type ReadingLog,
  type ReadingNote,
  type UserPreferences,
} from '../types';

interface StatsViewProps {
  user: User | null;
  preferences: Omit<UserPreferences, 'ownerId'>;
  libraryMap: Record<string, LibraryEntry>;
  bookmarks: Bookmark[];
  notes: ReadingNote[];
  readingLogs: Record<string, ReadingLog>;
  onUpdateGoal: (minutes: number) => void;
  onSignIn: () => void;
  onLogOut: () => void;
}

export function StatsView({
  user,
  preferences,
  libraryMap,
  bookmarks,
  notes,
  readingLogs,
  onUpdateGoal,
  onSignIn,
  onLogOut,
}: StatsViewProps) {
  const [goalInput, setGoalInput] = useState(String(preferences.dailyGoalMinutes));

  const last7Days = useMemo(() => getLastNDaysKeys(7), []);
  const todayKey = getTodayDateKey();
  const todayMinutes = readingLogs[todayKey]?.minutes || 0;
  const goalPct = Math.min(
    100,
    Math.round((todayMinutes / Math.max(1, preferences.dailyGoalMinutes)) * 100),
  );

  const weeklyData = useMemo(() => {
    return last7Days.map((day) => ({
      ...day,
      minutes: readingLogs[day.dateKey]?.minutes || 0,
      pagesRead: readingLogs[day.dateKey]?.pagesRead || 0,
    }));
  }, [last7Days, readingLogs]);

  const maxWeeklyMinutes = useMemo(
    () => Math.max(preferences.dailyGoalMinutes, ...weeklyData.map((d) => d.minutes), 15),
    [weeklyData, preferences.dailyGoalMinutes],
  );

  const totalWeeklyMinutes = useMemo(
    () => weeklyData.reduce((acc, d) => acc + d.minutes, 0),
    [weeklyData],
  );

  const completedBooks = useMemo(
    () => Object.values(libraryMap).filter((e) => e.status === 'finished').length,
    [libraryMap],
  );

  const totalTrackedMinutes = useMemo(
    () => Object.values(readingLogs).reduce((acc, l) => acc + l.minutes, 0),
    [readingLogs],
  );

  const handleGoalSave = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = clamp(
      Number(goalInput) || preferences.dailyGoalMinutes,
      VALIDATION.GOAL_MIN,
      VALIDATION.GOAL_MAX,
    );
    setGoalInput(String(parsed));
    onUpdateGoal(parsed);
  };

  return (
    <div className="mx-auto max-w-5xl px-6 md:px-10 py-10 md:py-14 space-y-12">
      <div className="space-y-1.5">
        <h1 className="font-serif text-3xl md:text-4xl font-semibold tracking-tight text-[#141413]">
          Okuma İstatistikleri
        </h1>
        <p className="text-sm text-[#5C5C58]">
          Günlük okuma hedefinizi takip edin ve son yedi günlük ritminizi görün
        </p>
      </div>

      {/* KPI Row */}
      <section className="grid grid-cols-2 md:grid-cols-4 border-y border-[#E6E6E1] divide-y md:divide-y-0 md:divide-x divide-[#E6E6E1]">
        <div className="py-6 pr-6 md:px-6 md:pl-0">
          <p className="text-xs text-[#5C5C58]">Tamamlanan Kitap</p>
          <p className="mt-1.5 font-mono text-3xl font-medium text-[#141413] tabular-nums">
            {completedBooks}
          </p>
        </div>
        <div className="py-6 pl-6 md:px-6">
          <p className="text-xs text-[#5C5C58]">Toplam Süre</p>
          <p className="mt-1.5 font-mono text-3xl font-medium text-[#141413] tabular-nums">
            {totalTrackedMinutes} dk
          </p>
        </div>
        <div className="py-6 pr-6 md:px-6">
          <p className="text-xs text-[#5C5C58]">Alıntı ve Not</p>
          <p className="mt-1.5 font-mono text-3xl font-medium text-[#141413] tabular-nums">
            {notes.length}
          </p>
        </div>
        <div className="py-6 pl-6 md:px-6 md:pr-0">
          <p className="text-xs text-[#5C5C58]">Yer İmi</p>
          <p className="mt-1.5 font-mono text-3xl font-medium text-[#141413] tabular-nums">
            {bookmarks.length}
          </p>
        </div>
      </section>

      {/* Daily Goal + 7-Day Activity Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-5 rounded-xl border border-[#E6E6E1] bg-white p-7 space-y-6">
          <div className="space-y-1">
            <h2 className="font-serif text-xl font-semibold text-[#141413]">Günlük Hedef</h2>
            <p className="text-xs text-[#5C5C58]">
              Bugün {todayMinutes} / {preferences.dailyGoalMinutes} dakika okundu
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-end justify-between">
              <span className="font-mono text-4xl font-medium tracking-tight text-[#141413] tabular-nums">
                %{goalPct}
              </span>
              <span className="text-xs text-[#5C5C58]">
                {goalPct >= 100
                  ? 'Bugünkü hedef tamamlandı'
                  : `${Math.max(0, preferences.dailyGoalMinutes - todayMinutes)} dk kaldı`}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#ECECE7]">
              <div
                className="h-full bg-[#1E3A5F] transition-all duration-300"
                style={{ width: `${goalPct}%` }}
              />
            </div>
          </div>

          <form onSubmit={handleGoalSave} className="flex items-center gap-3 pt-2 border-t border-[#ECECE7]">
            <label htmlFor="daily-goal-input" className="text-xs text-[#5C5C58] whitespace-nowrap">
              Günlük hedef (dk)
            </label>
            <input
              id="daily-goal-input"
              type="number"
              min={VALIDATION.GOAL_MIN}
              max={VALIDATION.GOAL_MAX}
              value={goalInput}
              onChange={(e) => setGoalInput(e.target.value)}
              className="w-20 rounded-lg border border-[#E6E6E1] bg-[#F9F9F7] px-3 py-1.5 font-mono text-sm text-[#141413] tabular-nums"
            />
            <button
              type="submit"
              className="ml-auto rounded-lg bg-[#141413] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#2A2A27] cursor-pointer"
            >
              Güncelle
            </button>
          </form>
        </section>

        <section className="lg:col-span-7 rounded-xl border border-[#E6E6E1] bg-white p-7 space-y-6">
          <div className="flex items-baseline justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-serif text-xl font-semibold text-[#141413]">Son 7 Gün</h2>
              <p className="text-xs text-[#5C5C58]">Günlük okuma süresi dağılımı</p>
            </div>
            <span className="font-mono text-sm font-medium text-[#141413] tabular-nums">
              Toplam {totalWeeklyMinutes} dk
            </span>
          </div>

          <div className="grid grid-cols-7 gap-3 items-end h-44 pt-4">
            {weeklyData.map((day) => {
              const heightPct =
                day.minutes > 0 ? Math.max(8, Math.round((day.minutes / maxWeeklyMinutes) * 100)) : 3;
              const isToday = day.dateKey === todayKey;
              return (
                <div key={day.dateKey} className="flex flex-col items-center gap-2 h-full">
                  <div className="flex-1 w-full flex items-end justify-center">
                    <div
                      title={`${day.label}: ${day.minutes} dk`}
                      className={`w-full max-w-[36px] rounded-t-md transition-all duration-300 ${
                        day.minutes === 0
                          ? 'bg-[#ECECE7]'
                          : isToday
                            ? 'bg-[#1E3A5F]'
                            : 'bg-[#141413]/75'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <div className="text-center space-y-0.5">
                    <p
                      className={`text-[11px] font-medium ${
                        isToday ? 'text-[#141413]' : 'text-[#5C5C58]'
                      }`}
                    >
                      {day.label}
                    </p>
                    <p className="font-mono text-[10px] text-[#7A7A75] tabular-nums">
                      {day.minutes}d
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Account Section */}
      <section className="rounded-xl border border-[#E6E6E1] bg-white p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-1">
          <h2 className="font-serif text-lg font-semibold text-[#141413]">Hesap ve Eşitleme</h2>
          {user ? (
            <p className="text-sm text-[#5C5C58]">
              <span className="font-medium text-[#141413]">
                {user.displayName || user.email}
              </span>{' '}
              · Kütüphaneniz bulutla eşitleniyor
            </p>
          ) : (
            <p className="text-sm text-[#5C5C58]">
              Şu anda misafir olarak okuyorsunuz. Kitaplarınızı ve notlarınızı cihazlar arasında
              saklamak için Google ile giriş yapın.
            </p>
          )}
        </div>

        {user ? (
          <button
            type="button"
            onClick={onLogOut}
            className="inline-flex items-center gap-2 rounded-lg border border-[#D4D4CE] bg-white px-4 py-2 text-xs font-medium text-[#141413] hover:bg-[#F2F2ED] cursor-pointer self-start sm:self-auto"
          >
            <LogOut className="h-3.5 w-3.5" />
            Çıkış Yap
          </button>
        ) : (
          <button
            type="button"
            onClick={onSignIn}
            className="inline-flex items-center justify-center rounded-lg bg-[#141413] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#2A2A27] cursor-pointer self-start sm:self-auto"
          >
            Google ile Giriş Yap
          </button>
        )}
      </section>
    </div>
  );
}
