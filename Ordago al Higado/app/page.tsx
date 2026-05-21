'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import InstallGuide from '@/components/InstallGuide';
import DrinkButtons from '@/components/DrinkButtons';
import UserCard from '@/components/UserCard';
import GlobalUserCards from '@/components/GlobalUserCards';
import ProfileDetailModal from '@/components/ProfileDetailModal';
import StatsPanel from '@/components/StatsPanel';
import PopupBanner from '@/components/PopupBanner';
import GroupSummary from '@/components/GroupSummary';
import WeeklyRace from '@/components/WeeklyRace';
import DuelPanel from '@/components/DuelPanel';
import HistoryPanel from '@/components/HistoryPanel';
import SoundToggle from '@/components/SoundToggle';
import { getWeekStart } from '@/lib/metrics';
import { Profile, DrinkEvent, Duel, DrinkType } from '@/types';

function getRandomPhrase(type: DrinkType) {
  const phrases = {
    cerveza: ['¡A la salud del equipo!', 'Parece que hay partido hoy.', 'Cerveza activada.'],
    cubata: ['El club pide más cubatas.', 'Toque social detectado.', '¡Cubata en camino!'],
    chupito: ['Shot time.', 'Chupito desbloqueado.', 'Cuidado con la velocidad.'],
  } as const;
  const list = phrases[type];
  return list[Math.floor(Math.random() * list.length)];
}

const emptyProfile: Profile = {
  id: '',
  nickname: '',
  email: '',
  created_at: new Date().toISOString(),
};

export default function Page() {
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [session, setSession] = useState<any>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [events, setEvents] = useState<DrinkEvent[]>([]);
  const [duels, setDuels] = useState<Duel[]>([]);
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(false);
  const [showInstall, setShowInstall] = useState(false);
  const [installDone, setInstallDone] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);
  const [popup, setPopup] = useState<{ message: string; type: 'success' | 'warning' | 'info' } | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const leaderRef = useRef<string | null>(null);

  useEffect(() => {
    const saved = window.localStorage.getItem('ordago_install_done');
    setInstallDone(saved === 'true');
    if (!saved) setShowInstall(true);
    const sound = window.localStorage.getItem('ordago_sound_enabled');
    setSoundEnabled(sound === 'true');

    const registerSw = async () => {
      if ('serviceWorker' in navigator) {
        try {
          await navigator.serviceWorker.register('/sw.js');
        } catch (error) {
          console.warn('Service worker failed', error);
        }
      }
    };
    registerSw();
  }, []);

  useEffect(() => {
    const loadSession = async () => {
      const { data } = await supabase.auth.getSession();
      setSession(data.session);
      if (data.session) await fetchData(data.session.user.id);
    };

    loadSession();
    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, sessionData) => {
      setSession(sessionData?.session ?? null);
      if (sessionData?.session) await fetchData(sessionData.session.user.id);
    });
    return () => {
      listener?.subscription.unsubscribe();
    };
  }, []);

  const fetchData = async (userId: string) => {
    setLoading(true);
    const [profileRes, eventsRes, profilesRes, duelsRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', userId).single(),
      supabase.from('events').select('*').order('created_at', { ascending: false }),
      supabase.from('profiles').select('*'),
      supabase.from('duels').select('*').order('end_at', { ascending: false }),
    ]);

    if (profileRes.data) setProfile(profileRes.data as Profile);
    if (eventsRes.data) setEvents(eventsRes.data as DrinkEvent[]);
    if (profilesRes.data) setProfiles(profilesRes.data as Profile[]);
    if (duelsRes.data) setDuels(duelsRes.data as Duel[]);
    if (duelsRes.error) {
      console.warn('Duels loading error:', duelsRes.error.message);
      setDuels([]);
    }
    setLoading(false);
  };

  const handleLogin = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setPopup({ message: error.message, type: 'warning' });
    setLoading(false);
  };

  const handleRegister = async () => {
    if (!nickname.trim()) {
      setPopup({ message: 'Introduce un nickname válido.', type: 'warning' });
      return;
    }
    setLoading(true);
    const { error: authError, data } = await supabase.auth.signUp({ email, password });
    if (authError) {
      setPopup({ message: authError.message, type: 'warning' });
      setLoading(false);
      return;
    }
    if (data.session?.user) {
      await supabase.from('profiles').insert({ id: data.session.user.id, email, nickname, created_at: new Date().toISOString() });
      await fetchData(data.session.user.id);
      setPopup({ message: 'Registro completado, bienvenido al grupo.', type: 'success' });
    } else {
      setPopup({ message: 'Revisa tu correo para confirmar el registro.', type: 'info' });
    }
    setLoading(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setProfile(null);
  };

  const triggerPopup = (message: string, type: 'success' | 'warning' | 'info' = 'info') => {
    setPopup({ message, type });
    window.setTimeout(() => setPopup(null), 5000);
  };

  const handleDrink = async (type: DrinkType) => {
    if (cooldown) return;
    if (!profile) return;
    setCooldown(true);
    window.setTimeout(() => setCooldown(false), 2600);

    const newEvent = { user_id: profile.id, type };
    const { error } = await supabase.from('events').insert(newEvent);
    await supabase.from('profiles').update({ last_active: new Date().toISOString() }).eq('id', profile.id);
    if (error) {
      triggerPopup('No se pudo registrar la bebida.', 'warning');
      return;
    }
    triggerPopup(getRandomPhrase(type), 'success');
    await fetchData(profile.id);
  };

  const handleSoundToggle = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    window.localStorage.setItem('ordago_sound_enabled', next ? 'true' : 'false');
    triggerPopup(next ? 'Sonido activado' : 'Sonido desactivado', 'info');
  };

  const weeklyStart = useMemo(() => getWeekStart(new Date()), []);
  const weeklyEvents = events.filter((event) => new Date(event.created_at) >= weeklyStart);

  const weeklyRanking = useMemo(() => {
    return profiles
      .map((user) => ({
        profile: user,
        count: weeklyEvents.filter((event) => event.user_id === user.id).length,
      }))
      .sort((a, b) => b.count - a.count);
  }, [profiles, weeklyEvents]);

  const top3 = weeklyRanking.slice(0, 3).map((item) => item.profile);
  const leader = top3[0];

  useEffect(() => {
    if (!leader) return;
    if (leaderRef.current && leaderRef.current !== leader.id) {
      triggerPopup(`👑 Corona robada: ${leader.nickname} es el nuevo líder`, 'info');
    }
    leaderRef.current = leader.id;
  }, [leader]);

  const groupTotals = useMemo(() => {
    return {
      cervezas: events.filter((event) => event.type === 'cerveza').length,
      cubatas: events.filter((event) => event.type === 'cubata').length,
      chupitos: events.filter((event) => event.type === 'chupito').length,
    };
  }, [events]);

  const currentlyLogged = !!session;

  return (
    <main>
      <div className="mb-8 rounded-[2rem] border border-slate-700 bg-slate-950/80 p-6 text-slate-100 shadow-neon">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Ordago al Hígado</p>
            <h1 className="mt-3 text-4xl font-semibold text-white sm:text-5xl">Juego social de bebidas</h1>
            <p className="mt-4 max-w-2xl text-slate-300 sm:text-lg">Registra cervezas, cubatas y chupitos con un solo clic, compite en rankings y sigue las cartas tipo FIFA del grupo.</p>
          </div>
          <div className="grid gap-3 sm:auto-cols-max sm:grid-flow-col">
            {currentlyLogged ? (
              <button onClick={handleLogout} className="rounded-full bg-slate-800 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:bg-slate-700">
                Cerrar sesión
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {popup ? <PopupBanner message={popup.message} type={popup.type} onClose={() => setPopup(null)} /> : null}

      {!currentlyLogged ? (
        <section className="section-card p-6">
          <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <h2 className="text-3xl font-semibold text-white">Inicio rápido</h2>
              <p className="mt-3 text-slate-300">Crea tu cuenta con email, contraseña y nickname para empezar a jugar con el grupo.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  onClick={() => setAuthTab('login')}
                  className={`rounded-full px-5 py-3 text-sm font-semibold transition ${authTab === 'login' ? 'bg-brand text-slate-950' : 'bg-slate-900 text-slate-400'}`}
                >
                  Iniciar sesión
                </button>
                <button
                  onClick={() => setAuthTab('register')}
                  className={`rounded-full px-5 py-3 text-sm font-semibold transition ${authTab === 'register' ? 'bg-brand text-slate-950' : 'bg-slate-900 text-slate-400'}`}
                >
                  Registrarse
                </button>
              </div>
            </div>
            <div className="rounded-[2rem] border border-slate-700 bg-slate-950/80 p-6">
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-slate-400">Email</label>
                  <input value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 w-full rounded-3xl px-4 py-3" placeholder="usuario@ejemplo.com" />
                </div>
                <div>
                  <label className="text-sm text-slate-400">Contraseña</label>
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 w-full rounded-3xl px-4 py-3" placeholder="********" />
                </div>
                {authTab === 'register' ? (
                  <div>
                    <label className="text-sm text-slate-400">Nickname</label>
                    <input value={nickname} onChange={(e) => setNickname(e.target.value)} className="mt-2 w-full rounded-3xl px-4 py-3" placeholder="ElTerrible" />
                  </div>
                ) : null}
                <button
                  onClick={authTab === 'login' ? handleLogin : handleRegister}
                  disabled={loading}
                  className="mt-2 w-full rounded-full bg-brand px-5 py-4 font-semibold text-slate-950 transition hover:bg-yellow-400"
                >
                  {loading ? 'Cargando...' : authTab === 'login' ? 'Entrar' : 'Crear cuenta'}
                </button>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <>
          {showInstall && !installDone ? (
            <InstallGuide
              onComplete={() => {
                window.localStorage.setItem('ordago_install_done', 'true');
                setInstallDone(true);
                setShowInstall(false);
              }}
            />
          ) : null}

          <section className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
            <div className="space-y-6">
              <div className="section-card p-6">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Perfil</p>
                    <h2 className="mt-2 text-3xl font-semibold text-white">{profile?.nickname ?? 'Amigo'}</h2>
                    <p className="mt-2 text-slate-300">Tu carta se actualiza con cada bebida y cada reto.</p>
                  </div>
                  <SoundToggle enabled={soundEnabled} onToggle={handleSoundToggle} />
                </div>
              </div>

              <section className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
                <UserCard
                  profile={profile ?? emptyProfile}
                  events={events}
                  weeklyRank={weeklyRanking.findIndex((item) => item.profile.id === profile?.id) + 1}
                  isMvp={leader?.id === profile?.id}
                />
                <div className="space-y-6">
                  <div className="section-card p-5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Botones rápidos</p>
                        <h3 className="mt-2 text-2xl font-semibold text-white">Registra tu bebida</h3>
                      </div>
                      <span className="badge">1 click</span>
                    </div>
                    <div className="mt-6">
                      <DrinkButtons onDrink={handleDrink} cooldown={cooldown} />
                    </div>
                  </div>
                  <div className="section-card p-5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Duelo activo</p>
                        <h3 className="mt-2 text-2xl font-semibold text-white">Liga y retos</h3>
                      </div>
                      <span className="badge">Competición</span>
                    </div>
                    <div className="mt-5">
                      <DuelPanel duels={duels} profiles={profiles} events={events} />
                    </div>
                  </div>
                </div>
              </section>

              <GroupSummary events={events} profiles={profiles} />
              <WeeklyRace ranking={weeklyRanking.map((item) => ({ profile: item.profile, count: item.count }))} />
            </div>

            <aside className="space-y-6">
              <section className="section-card p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Líder actual</p>
                    <h3 className="mt-2 text-2xl font-semibold text-white">{leader?.nickname || 'Sin líder'}</h3>
                  </div>
                  <span className="badge">TOP 1</span>
                </div>
                <div className="mt-4 rounded-3xl border border-slate-700 bg-slate-900/80 p-4 text-slate-300">
                  <p>Top semanal: {top3.map((item) => item.nickname).join(', ') || 'Esperando acción...'}</p>
                </div>
              </section>

              <section className="section-card p-5">
                <h3 className="text-xl font-semibold text-white">Team of the Week</h3>
                <div className="mt-5 space-y-4">
                  {top3.map((user, index) => (
                    <div key={user.id} className="rounded-3xl border border-slate-700 bg-slate-950/80 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm text-slate-400">#{index + 1}</span>
                        <span className="badge">{index === 0 ? 'Premium' : index === 1 ? 'Pro' : 'Rising'}</span>
                      </div>
                      <p className="mt-3 text-lg font-semibold text-white">{user.nickname}</p>
                      <p className="mt-2 text-sm text-slate-400">{weeklyEvents.filter((event) => event.user_id === user.id).length} eventos esta semana</p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="section-card p-5">
                <h3 className="text-xl font-semibold text-white">Grupo</h3>
                <div className="mt-4 grid gap-3">
                  <div className="rounded-3xl bg-slate-950/80 p-4">
                    <p className="text-sm text-slate-400">Cervezas totales</p>
                    <p className="mt-2 text-3xl font-bold text-white">{groupTotals.cervezas}</p>
                  </div>
                  <div className="rounded-3xl bg-slate-950/80 p-4">
                    <p className="text-sm text-slate-400">Cubatas totales</p>
                    <p className="mt-2 text-3xl font-bold text-white">{groupTotals.cubatas}</p>
                  </div>
                  <div className="rounded-3xl bg-slate-950/80 p-4">
                    <p className="text-sm text-slate-400">Chupitos totales</p>
                    <p className="mt-2 text-3xl font-bold text-white">{groupTotals.chupitos}</p>
                  </div>
                </div>
              </section>
            </aside>
          </section>

          <section className="mt-6">
            <HistoryPanel events={events} profiles={profiles} />
          </section>

          <section className="mt-10">
            <GlobalUserCards profiles={profiles} events={events} onSelect={(profile) => setSelectedProfile(profile)} mvpId={leader?.id} />
          </section>

          {selectedProfile ? (
            <ProfileDetailModal profile={selectedProfile} events={events} duels={duels} onClose={() => setSelectedProfile(null)} />
          ) : null}
        </>
      )}
    </main>
  );
}
