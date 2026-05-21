'use client';

import { useState } from 'react';
import { DrinkEvent, Profile } from '@/types';

interface StatsPanelProps {
  events: DrinkEvent[];
  profiles: Profile[];
}

const viewLabels = ['hoy', 'semana', 'mes', 'año'] as const;

type ViewKey = typeof viewLabels[number];

function getRangeRange(view: ViewKey) {
  const now = new Date();
  const start = new Date(now);
  if (view === 'hoy') start.setHours(0, 0, 0, 0);
  if (view === 'semana') start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  if (view === 'mes') start.setDate(1);
  if (view === 'año') start.setMonth(0, 0);
  return start;
}

function countEvents(events: DrinkEvent[], after: Date) {
  return events.filter((event) => new Date(event.created_at) >= after);
}

export default function StatsPanel({ events, profiles }: StatsPanelProps) {
  const [view, setView] = useState<ViewKey>('hoy');
  const rangeStart = getRangeRange(view);
  const visibleEvents = countEvents(events, rangeStart);
  const totalCervezas = visibleEvents.filter((event) => event.type === 'cerveza').length;
  const totalCubatas = visibleEvents.filter((event) => event.type === 'cubata').length;
  const totalChupitos = visibleEvents.filter((event) => event.type === 'chupito').length;
  const average = profiles.length ? Math.round(visibleEvents.length / profiles.length) : 0;

  return (
    <section className="section-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Estadísticas</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Resumen del grupo</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {viewLabels.map((item) => (
            <button
              key={item}
              onClick={() => setView(item)}
              className={`rounded-full px-4 py-2 text-sm ${view === item ? 'bg-brand text-slate-950' : 'bg-slate-900 text-slate-400'}`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl bg-slate-950/80 p-5">
          <p className="text-sm text-slate-400">Total {view}</p>
          <p className="mt-3 text-4xl font-bold text-white">{visibleEvents.length}</p>
        </div>
        <div className="rounded-3xl bg-slate-950/80 p-5">
          <p className="text-sm text-slate-400">Media por usuario</p>
          <p className="mt-3 text-4xl font-bold text-white">{average}</p>
        </div>
        <div className="rounded-3xl bg-slate-950/80 p-5">
          <p className="text-sm text-slate-400">Ranking histórico</p>
          <ul className="mt-3 space-y-2 text-sm text-slate-200">
            {profiles
              .sort((a, b) => {
                const countA = events.filter((event) => event.user_id === a.id).length;
                const countB = events.filter((event) => event.user_id === b.id).length;
                return countB - countA;
              })
              .slice(0, 3)
              .map((profile, index) => (
                <li key={profile.id} className="flex items-center justify-between gap-2 rounded-2xl bg-slate-900/60 px-3 py-2">
                  <span>{index + 1}. {profile.nickname}</span>
                  <span className="text-slate-300">{events.filter((event) => event.user_id === profile.id).length}</span>
                </li>
              ))}
          </ul>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl bg-amber-500/10 p-5">
          <p className="text-sm text-amber-200">Cervezas</p>
          <p className="mt-3 text-3xl font-bold text-white">{totalCervezas}</p>
        </div>
        <div className="rounded-3xl bg-fuchsia-500/10 p-5">
          <p className="text-sm text-fuchsia-200">Cubatas</p>
          <p className="mt-3 text-3xl font-bold text-white">{totalCubatas}</p>
        </div>
        <div className="rounded-3xl bg-cyan-500/10 p-5">
          <p className="text-sm text-cyan-200">Chupitos</p>
          <p className="mt-3 text-3xl font-bold text-white">{totalChupitos}</p>
        </div>
      </div>
    </section>
  );
}
