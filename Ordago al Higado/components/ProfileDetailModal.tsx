'use client';

import { DrinkEvent, Duel, Profile } from '@/types';
import { countEventsByType, formatRelativeTime, getRecentRecord, getRankName, getUserRangeCount, getUserStreak } from '@/lib/metrics';

interface ProfileDetailModalProps {
  profile: Profile;
  events: DrinkEvent[];
  duels: Duel[];
  onClose: () => void;
}

function getPeriodStart(period: 'week' | 'month' | 'year') {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  if (period === 'week') {
    date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  }
  if (period === 'month') {
    date.setDate(1);
  }
  if (period === 'year') {
    date.setMonth(0, 0);
  }
  return date;
}

export default function ProfileDetailModal({ profile, events, duels, onClose }: ProfileDetailModalProps) {
  const userEvents = events.filter((event) => event.user_id === profile.id);
  const totals = countEventsByType(userEvents);
  const totalDrinks = userEvents.length;
  const streak = getUserStreak(events, profile.id);
  const recordDaily = getRecentRecord(events, profile.id);
  const rank = getRankName(totalDrinks);
  const lastDrink = formatRelativeTime(userEvents.length ? userEvents[0].created_at : null);
  const weekCount = getUserRangeCount(events, profile.id, getPeriodStart('week'));
  const monthCount = getUserRangeCount(events, profile.id, getPeriodStart('month'));
  const yearCount = getUserRangeCount(events, profile.id, getPeriodStart('year'));
  const duelHistory = duels.filter((duel) => duel.challenger_id === profile.id || duel.opponent_id === profile.id);
  const wins = duelHistory.filter((duel) => duel.winner_id === profile.id).length;
  const losses = duelHistory.filter((duel) => duel.winner_id && duel.winner_id !== profile.id).length;
  const draws = duelHistory.filter((duel) => !duel.winner_id && duel.status === 'finished').length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4">
      <div className="max-w-4xl rounded-[2rem] border border-slate-700 bg-slate-900 p-6 shadow-neon w-full overflow-y-auto max-h-[95vh]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Perfil</p>
            <h2 className="mt-2 text-3xl font-semibold text-white">{profile.nickname}</h2>
            <p className="mt-2 text-slate-400">Rango actual: <span className="font-semibold text-white">{rank}</span></p>
          </div>
          <button onClick={onClose} className="rounded-full border border-slate-700 bg-slate-950 px-4 py-2 text-sm text-slate-100 transition hover:border-brand hover:text-brand">Cerrar</button>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-3xl bg-slate-950/80 p-5">
            <p className="text-sm text-slate-400">Total histórico</p>
            <p className="mt-3 text-4xl font-bold text-white">{totalDrinks}</p>
          </div>
          <div className="rounded-3xl bg-slate-950/80 p-5">
            <p className="text-sm text-slate-400">Última bebida</p>
            <p className="mt-3 text-4xl font-bold text-white">{lastDrink}</p>
          </div>
          <div className="rounded-3xl bg-slate-950/80 p-5">
            <p className="text-sm text-slate-400">Racha</p>
            <p className="mt-3 text-4xl font-bold text-white">{streak} días</p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <div className="rounded-3xl bg-slate-950/80 p-5">
            <h3 className="text-lg font-semibold text-white">Estadísticas por periodo</h3>
            <div className="mt-5 grid gap-3">
              <div className="flex items-center justify-between rounded-3xl bg-slate-900/80 p-4">
                <span className="text-slate-300">Esta semana</span>
                <span className="font-semibold text-white">{weekCount}</span>
              </div>
              <div className="flex items-center justify-between rounded-3xl bg-slate-900/80 p-4">
                <span className="text-slate-300">Este mes</span>
                <span className="font-semibold text-white">{monthCount}</span>
              </div>
              <div className="flex items-center justify-between rounded-3xl bg-slate-900/80 p-4">
                <span className="text-slate-300">Este año</span>
                <span className="font-semibold text-white">{yearCount}</span>
              </div>
              <div className="flex items-center justify-between rounded-3xl bg-slate-900/80 p-4">
                <span className="text-slate-300">Récord diario</span>
                <span className="font-semibold text-white">{recordDaily}</span>
              </div>
            </div>
          </div>
          <div className="rounded-3xl bg-slate-950/80 p-5">
            <h3 className="text-lg font-semibold text-white">Resumen de bebidas</h3>
            <div className="mt-5 grid gap-3">
              <div className="rounded-3xl bg-slate-900/80 p-4">
                <p className="text-sm text-slate-400">Cervezas</p>
                <p className="mt-2 text-3xl font-bold text-white">{totals.cerveza}</p>
              </div>
              <div className="rounded-3xl bg-slate-900/80 p-4">
                <p className="text-sm text-slate-400">Cubatas</p>
                <p className="mt-2 text-3xl font-bold text-white">{totals.cubata}</p>
              </div>
              <div className="rounded-3xl bg-slate-900/80 p-4">
                <p className="text-sm text-slate-400">Chupitos</p>
                <p className="mt-2 text-3xl font-bold text-white">{totals.chupito}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-3xl bg-slate-950/80 p-5">
          <h3 className="text-lg font-semibold text-white">Duelos</h3>
          <div className="mt-4 space-y-3">
            <p className="text-slate-300">Historial de duelos: {duelHistory.length} retos</p>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-3xl bg-slate-900/80 p-4 text-center">
                <p className="text-sm text-slate-400">Victorias</p>
                <p className="mt-2 text-2xl font-bold text-white">{wins}</p>
              </div>
              <div className="rounded-3xl bg-slate-900/80 p-4 text-center">
                <p className="text-sm text-slate-400">Empates</p>
                <p className="mt-2 text-2xl font-bold text-white">{draws}</p>
              </div>
              <div className="rounded-3xl bg-slate-900/80 p-4 text-center">
                <p className="text-sm text-slate-400">Derrotas</p>
                <p className="mt-2 text-2xl font-bold text-white">{losses}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
