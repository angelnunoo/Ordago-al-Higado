'use client';

import { DrinkEvent, Profile } from '@/types';
import { formatRelativeTime, getRankName, getRecentRecord, getUserStreak, getUserTotal } from '@/lib/metrics';

interface UserCardProps {
  profile: Profile;
  events: DrinkEvent[];
  weeklyRank?: number;
  isMvp?: boolean;
  onClick?: () => void;
}

const stateStyles = {
  mvp: 'border-2 border-yellow-400 bg-amber-500/10 text-yellow-200',
  hot: 'border border-orange-400 bg-orange-500/10 text-orange-200 animate-fire',
  caution: 'border border-red-400 bg-red-500/10 text-red-200',
  inactive: 'border border-slate-500 bg-slate-800/80 text-slate-300',
};

function getState(events: DrinkEvent[], profile: Profile) {
  const now = new Date();
  const lastActive = profile.last_active ? new Date(profile.last_active) : null;
  const isInactive = !lastActive || now.getTime() - lastActive.getTime() > 1000 * 60 * 60 * 24;
  const weekStart = new Date();
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  const weeklyCount = events.filter((event) => new Date(event.created_at) >= weekStart).length;

  if (isInactive) return 'inactive';
  if (weeklyCount >= 12) return 'mvp';
  if (weeklyCount >= 6) return 'hot';
  if (weeklyCount <= 2) return 'caution';
  return 'default';
}

export default function UserCard({ profile, events, weeklyRank = 0, isMvp = false, onClick }: UserCardProps) {
  const userEvents = events.filter((event) => event.user_id === profile.id);
  const totalDrinks = getUserTotal(events, profile.id);
  const lastActivity = userEvents.length > 0 ? new Date(userEvents[userEvents.length - 1].created_at) : null;
  const weeklyEvents = userEvents.filter((event) => {
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setHours(0, 0, 0, 0);
    weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
    return new Date(event.created_at) >= weekStart;
  });
  const streak = Math.min(7, weeklyEvents.length);
  const state = getState(events, profile);
  const stateClass = isMvp ? stateStyles.mvp : stateStyles[state as keyof typeof stateStyles] || 'border border-slate-700';
  const rankLabel = getRankName(totalDrinks);
  const lastDrinkLabel = formatRelativeTime(lastActivity?.toISOString());
  const record = getRecentRecord(events, profile.id);

  return (
    <article
      onClick={onClick}
      className={`section-card p-5 ${stateClass} overflow-hidden ${onClick ? 'cursor-pointer hover:-translate-y-1 transition' : ''}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-slate-400">{rankLabel}</p>
          <h3 className="text-2xl font-semibold text-white">{profile.nickname.toUpperCase()}</h3>
        </div>
        <div className="rounded-3xl bg-slate-950/70 px-4 py-2 text-xs uppercase tracking-[0.18em] text-slate-300">
          {isMvp ? 'MVP' : `TOP ${weeklyRank || '-'}`}
        </div>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-3xl bg-slate-950/70 p-4">
          <p className="text-xs text-slate-400">TOTAL</p>
          <p className="mt-2 text-3xl font-bold text-white">{totalDrinks}</p>
        </div>
        <div className="rounded-3xl bg-slate-950/70 p-4">
          <p className="text-xs text-slate-400">RACHA</p>
          <p className="mt-2 text-3xl font-bold text-white">{streak} días</p>
        </div>
        <div className="rounded-3xl bg-slate-950/70 p-4">
          <p className="text-xs text-slate-400">ÚLTIMA</p>
          <p className="mt-2 text-lg font-semibold text-white">{lastDrinkLabel}</p>
        </div>
      </div>
      <div className="mt-5 rounded-3xl bg-slate-900/80 p-4 text-sm text-slate-300">
        <p>Récord diario: <span className="font-semibold text-white">{record}</span></p>
      </div>
      <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-slate-900/80 px-4 py-2 text-sm text-slate-300">
        {state === 'mvp' ? '👑 MVP' : state === 'hot' ? '🔥 Racha activa' : state === 'caution' ? '🚨 CUIDADO' : state === 'inactive' ? '🧊 Inactivo' : '👌 En ritmo'}
      </div>
    </article>
  );
}
