'use client';

import { DrinkEvent, Profile } from '@/types';
import { groupEventsByDay } from '@/lib/metrics';

interface HistoryPanelProps {
  events: DrinkEvent[];
  profiles: Profile[];
}

export default function HistoryPanel({ events, profiles }: HistoryPanelProps) {
  const days = groupEventsByDay(events);

  return (
    <section className="section-card p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Historial</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Registro completo</h2>
        </div>
        <span className="badge">Últimos 7 días</span>
      </div>

      <div className="mt-6 space-y-5">
        {days.map((group) => (
          <div key={group.day} className="rounded-3xl bg-slate-950/80 p-4">
            <div className="flex items-center justify-between gap-3 border-b border-slate-700 pb-3">
              <p className="font-semibold text-white">{group.label}</p>
              <p className="text-sm text-slate-400">{group.events.length} eventos</p>
            </div>
            <div className="mt-4 space-y-3">
              {group.events.map((event) => {
                const user = profiles.find((profile) => profile.id === event.user_id);
                return (
                  <div key={event.id} className="flex items-center justify-between gap-3 rounded-3xl bg-slate-900/80 p-3">
                    <div>
                      <p className="text-sm text-slate-300">{user?.nickname || 'Anónimo'}</p>
                      <p className="text-base text-white">{event.type} · {new Date(event.created_at).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                    <span className="rounded-full bg-slate-800 px-3 py-1 text-xs uppercase tracking-[0.18em] text-slate-300">Evento</span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
