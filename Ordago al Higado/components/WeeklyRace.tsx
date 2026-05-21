'use client';

import { Profile } from '@/types';

interface WeeklyRaceProps {
  ranking: Array<{ profile: Profile; count: number }>;
}

export default function WeeklyRace({ ranking }: WeeklyRaceProps) {
  const top = ranking.slice(0, 4);
  const maxCount = Math.max(top[0]?.count ?? 1, 1);

  return (
    <section className="section-card p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Carrera MVP</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Barra de progreso</h2>
        </div>
        <span className="badge">En vivo</span>
      </div>

      <div className="mt-6 space-y-4">
        {top.map((entry, index) => {
          const width = Math.max((entry.count / maxCount) * 100, 12);
          const types = ['bg-yellow-400', 'bg-orange-400', 'bg-pink-400', 'bg-slate-700'];
          return (
            <div key={entry.profile.id} className="space-y-2">
              <div className="flex items-center justify-between text-sm text-slate-300">
                <span>{index + 1}. {entry.profile.nickname}</span>
                <span className="font-semibold text-white">{entry.count}</span>
              </div>
              <div className="h-4 overflow-hidden rounded-full bg-slate-900">
                <div className={`h-full rounded-full ${types[index]}`} style={{ width: `${width}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
