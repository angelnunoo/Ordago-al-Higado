# Ordago al Hígado

Una PWA social y gamificada para el grupo de amigos `Ordago al Hígado`.

## Características

- Responsive mobile-first
- Instalación PWA en Android e iPhone
- Autenticación con email, contraseña y nickname
- Registro de eventos de bebidas basados en acciones
- Cartas de usuario estilo FIFA
- Ranking semanal y estadísticas del grupo
- Sistema de duelos, MVP semanal y alerts visuales

## Stack

- Frontend: Next.js
- Backend: Supabase
- Hosting: Vercel / Netlify

## Configuración

1. Copia `.env.example` a `.env.local`
2. Completa `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Instala dependencias:

```bash
npm install
```

4. Ejecuta en desarrollo:

```bash
npm run dev
```

## Notas

- El proyecto usa Supabase para autenticación y persistencia de datos.
- La PWA se activa con el manifiesto y un service worker ligero.
- Ajusta tablas en Supabase: `profiles`, `events`, `duels`.

## Tablas recomendadas

```sql
create table profiles (
  id uuid primary key,
  email text unique not null,
  nickname text not null,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  last_active timestamp with time zone
);

create table events (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references profiles(id) on delete cascade,
  type text check (type in ('cerveza', 'cubata', 'chupito')),
  created_at timestamp with time zone default timezone('utc'::text, now())
);

create table duels (
  id uuid primary key default uuid_generate_v4(),
  challenger_id uuid references profiles(id),
  opponent_id uuid references profiles(id),
  status text check (status in ('pending', 'active', 'finished')),
  start_at timestamp with time zone,
  end_at timestamp with time zone,
  winner_id uuid references profiles(id)
);
```

> Si no tienes la tabla `duels` lista, la app seguirá funcionando con los eventos básicos de bebidas.
