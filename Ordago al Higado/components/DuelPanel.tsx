'use client';

import { Duel, DrinkEvent, Profile } from '@/types';

interface DuelPanelProps {
  duels: Duel[];
  profiles: Profile[];
  events: DrinkEvent[];
}

function formatDuration(end: string) {
  const diff = Math.max(new Date(end).getTime() - Date.now(), 0);
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  return `${hours}h ${minutes}m`;
}

function getDuelScore(duel: Duel, events: DrinkEvent[]) {
  const start = new Date(duel.start_at).getTime();
  const end = new Date(duel.end_at).getTime();
  const scores = { challenger: 0, opponent: 0 };
  for (const event of events) {
    const ts = new Date(event.created_at).getTime();
    if (ts < start || ts > end) continue;
    if (event.user_id === duel.challenger_id) scores.challenger += 1;
    if (event.user_id === duel.opponent_id) scores.opponent += 1;
  }
  return scores;
}

export default function DuelPanel({ duels, profiles, events }: DuelPanelProps) {
  const active = duels.find((duel) => duel.status === 'active');

  if (!active) {
    return (
      <section className="section-card p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Duelo</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">Desafíos en la liga</h2>
          </div>
          <span className="badge">Sin duelos activos</span>
        </div>
        <p className="mt-4 text-slate-300">Usa un reto para competir 24h y sumar puntos de liga.</p>
        <button className="mt-5 rounded-full bg-brand px-5 py-3 font-semibold text-slate-950 transition hover:bg-yellow-400">
          Retar a un amigo
        </button>
      </section>
    );
  }

  const challenger = profiles.find((profile) => profile.id === active.challenger_id);
  const opponent = profiles.find((profile) => profile.id === active.opponent_id);
  const score = getDuelScore(active, events);

  return (
    <section className="section-card p-5 border-2 border-amber-400/20">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Duelo activo</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">{challenger?.nickname ?? '—'} vs {opponent?.nickname ?? '—'}</h2>
        </div>
        <span className="badge bg-amber-500/15 text-amber-200">{formatDuration(active.end_at)} restantes</span>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-3xl bg-slate-950/80 p-5">
          <p className="text-sm text-slate-400">{challenger?.nickname}</p>
          <p className="mt-3 text-4xl font-bold text-white">{score.challenger}</p>
        </div>
        <div className="rounded-3xl bg-slate-950/80 p-5">
          <p className="text-sm text-slate-400">{opponent?.nickname}</p>
          <p className="mt-3 text-4xl font-bold text-white">{score.opponent}</p>
        </div>
      </div>

      <div className="mt-5 rounded-3xl bg-slate-900/80 p-4 text-slate-300">
        <p className="text-sm">El ganador suma +3 puntos, empate +1.</p>
        <p className="mt-2 text-sm">Las bebidas se cuentan solo durante el reto.</p>
      </div>
    </section>
  );
}
