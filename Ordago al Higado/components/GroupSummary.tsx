'use client';

import { DrinkEvent, Profile } from '@/types';
import { countEventsByType, getTopHour, getTrend, getWeeklyCount, getGroupTotals } from '@/lib/metrics';

interface GroupSummaryProps {
  events: DrinkEvent[];
  profiles: Profile[];
}

export default function GroupSummary({ events, profiles }: GroupSummaryProps) {
  const totals = getGroupTotals(events, profiles.length);
  const topHour = getTopHour(events);
  const currentWeek = getWeeklyCount(events, new Date());
  const previousWeek = getWeeklyCount(events, new Date(Date.now() - 1000 * 60 * 60 * 24 * 7));
  const trend = getTrend(currentWeek, previousWeek);
  const breakdown = countEventsByType(events);

  return (
    <section className="section-card p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Ordago al Hígado</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Perfil del grupo</h2>
        </div>
        <div className="rounded-full bg-slate-900/90 px-4 py-2 text-sm text-slate-300">
          Hora top: <span className="font-semibold text-white">{topHour}</span>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl bg-slate-950/80 p-5">
          <p className="text-sm text-slate-400">Total histórico</p>
          <p className="mt-3 text-4xl font-bold text-white">{totals.total}</p>
          <p className="mt-2 text-sm text-slate-500">Estos amigos no aflojan.</p>
        </div>

        <div className="rounded-3xl bg-slate-950/80 p-5">
          <p className="text-sm text-slate-400">Media semanal</p>
          <p className="mt-3 text-4xl font-bold text-white">{totals.weeklyAverage}</p>
          <p className="mt-2 text-sm text-slate-500">Consumo promedio por amigo.</p>
        </div>

        <div className="rounded-3xl bg-slate-950/80 p-5">
          <p className="text-sm text-slate-400">Comparativa</p>
          <p className="mt-3 text-4xl font-bold text-white">{trend}%</p>
          <p className="mt-2 text-sm text-slate-500">vs semana anterior</p>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-3xl bg-amber-500/10 p-5">
          <p className="text-sm text-amber-200">Cervezas</p>
          <p className="mt-2 text-3xl font-bold text-white">{breakdown.cerveza}</p>
        </div>
        <div className="rounded-3xl bg-fuchsia-500/10 p-5">
          <p className="text-sm text-fuchsia-200">Cubatas</p>
          <p className="mt-2 text-3xl font-bold text-white">{breakdown.cubata}</p>
        </div>
        <div className="rounded-3xl bg-cyan-500/10 p-5">
          <p className="text-sm text-cyan-200">Chupitos</p>
          <p className="mt-2 text-3xl font-bold text-white">{breakdown.chupito}</p>
        </div>
      </div>
    </section>
  );
}
