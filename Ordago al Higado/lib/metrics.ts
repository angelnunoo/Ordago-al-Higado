import { DrinkEvent, Profile } from '@/types';

export function getWeekStart(date: Date) {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  return start;
}

export function formatRelativeTime(timestamp: string | null | undefined) {
  if (!timestamp) return 'sin actividad';
  const diff = Date.now() - new Date(timestamp).getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  if (hours === 0) return 'hace menos de 1h';
  if (hours === 1) return 'hace 1h';
  if (hours < 24) return `hace ${hours}h`;
  const days = Math.floor(hours / 24);
  return `hace ${days}d`;
}

export function getRankName(total: number) {
  if (total >= 3500) return '👑 Challenger';
  if (total >= 2500) return '🔥 Gran Maestro';
  if (total >= 1800) return '🧠 Maestro';
  if (total >= 1200) return '🔷 Diamante';
  if (total >= 800) return '💚 Esmeralda';
  if (total >= 500) return '💎 Platino';
  if (total >= 300) return '🥇 Oro';
  if (total >= 150) return '🥈 Plata';
  if (total >= 50) return '🥉 Bronce';
  return '🪨 Hierro';
}

export function getUserRank(total: number, lastActive?: string) {
  const baseRank = getRankName(total);
  if (!lastActive) return `${baseRank} (inactivo)`;
  const last = new Date(lastActive).getTime();
  if (Date.now() - last > 1000 * 60 * 60 * 48) return `${baseRank} (casi inactivo)`;
  return baseRank;
}

export function groupEventsByDay(events: DrinkEvent[]) {
  const groups: Record<string, DrinkEvent[]> = {};
  events
    .slice()
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .forEach((event) => {
      const day = new Date(event.created_at);
      const key = day.toISOString().slice(0, 10);
      groups[key] = groups[key] || [];
      groups[key].push(event);
    });

  return Object.entries(groups).map(([day, events]) => ({
    day,
    label: new Date(day).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'short' }),
    events,
  }));
}

export function countEventsByType(events: DrinkEvent[]) {
  return {
    cerveza: events.filter((event) => event.type === 'cerveza').length,
    cubata: events.filter((event) => event.type === 'cubata').length,
    chupito: events.filter((event) => event.type === 'chupito').length,
  };
}

export function getTopHour(events: DrinkEvent[]) {
  const hours: Record<number, number> = {};
  events.forEach((event) => {
    const hour = new Date(event.created_at).getHours();
    hours[hour] = (hours[hour] || 0) + 1;
  });
  const topHour = Object.entries(hours).sort((a, b) => b[1] - a[1])[0];
  if (!topHour) return 'Nunca';
  return `${topHour[0].padStart(2, '0')}:00`;
}

export function getWeeklyCount(events: DrinkEvent[], reference: Date) {
  const start = getWeekStart(reference);
  return events.filter((event) => new Date(event.created_at) >= start).length;
}

export function getGroupTotals(events: DrinkEvent[], profilesCount: number) {
  const total = events.length;
  const weeklyAverage = profilesCount ? Math.round(total / Math.max(profilesCount, 1)) : 0;
  return { total, weeklyAverage };
}

export function getTrend(current: number, previous: number) {
  if (previous === 0) return current === 0 ? 0 : 100;
  return Math.round(((current - previous) / previous) * 100);
}

export function getUserStreak(events: DrinkEvent[], userId: string) {
  const days = new Set(events.filter((event) => event.user_id === userId).map((event) => new Date(event.created_at).toISOString().slice(0, 10)));
  return days.size;
}

export function getRecentRecord(events: DrinkEvent[], userId: string) {
  const dayCounts: Record<string, number> = {};
  events
    .filter((event) => event.user_id === userId)
    .forEach((event) => {
      const day = new Date(event.created_at).toISOString().slice(0, 10);
      dayCounts[day] = (dayCounts[day] || 0) + 1;
    });
  return Math.max(...Object.values(dayCounts), 0);
}

export function getUserTotal(events: DrinkEvent[], userId: string) {
  return events.filter((event) => event.user_id === userId).length;
}

export function getUserRangeCount(events: DrinkEvent[], userId: string, start: Date) {
  return events.filter((event) => event.user_id === userId && new Date(event.created_at) >= start).length;
}

export function getRoleForProfile(profile: Profile, weeklyRank: number, lastActive: string | undefined) {
  const now = Date.now();
  const inactive = !lastActive || now - new Date(lastActive).getTime() > 1000 * 60 * 60 * 24;
  if (inactive) return '🧊 Inactivo';
  if (weeklyRank === 1) return '👑 Líder';
  if (weeklyRank <= 3) return '🔥 Challenger';
  return '🚨 Peligro público';
}
