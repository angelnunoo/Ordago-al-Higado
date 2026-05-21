'use client';

import UserCard from '@/components/UserCard';
import { DrinkEvent, Profile } from '@/types';

interface GlobalUserCardsProps {
  profiles: Profile[];
  events: DrinkEvent[];
  onSelect: (profile: Profile) => void;
  mvpId?: string;
}

export default function GlobalUserCards({ profiles, events, onSelect, mvpId }: GlobalUserCardsProps) {
  const weeklyTotals = profiles
    .map((profile) => {
      const count = events.filter((event) => event.user_id === profile.id && new Date(event.created_at) >= new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length;
      return { profile, weeklyCount: count };
    })
    .sort((a, b) => b.weeklyCount - a.weeklyCount);

  return (
    <section className="mt-8">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Cartas globales</p>
          <h2 className="mt-2 text-3xl font-semibold text-white">Ranking de jugadores</h2>
        </div>
        <p className="text-sm text-slate-400">Toca una carta para ver el perfil completo</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {weeklyTotals.map(({ profile, weeklyCount }, index) => (
          <UserCard
            key={profile.id}
            profile={profile}
            events={events}
            weeklyRank={index + 1}
            isMvp={profile.id === mvpId}
            onClick={() => onSelect(profile)}
          />
        ))}
      </div>
    </section>
  );
}
