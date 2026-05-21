'use client';

import { DrinkType } from '@/types';

interface DrinkButtonsProps {
  cooldown: boolean;
  onDrink: (type: DrinkType) => Promise<void>;
}

const choices: { key: DrinkType; label: string; emoji: string; accent: string }[] = [
  { key: 'cerveza', label: 'Cerveza', emoji: '🍺', accent: 'from-amber-300 to-amber-500' },
  { key: 'cubata', label: 'Cubata', emoji: '🥤', accent: 'from-fuchsia-500 to-pink-500' },
  { key: 'chupito', label: 'Chupito', emoji: '🥃', accent: 'from-cyan-400 to-blue-500' },
];

export default function DrinkButtons({ onDrink, cooldown }: DrinkButtonsProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {choices.map((drink) => (
        <button
          key={drink.key}
          disabled={cooldown}
          onClick={() => onDrink(drink.key)}
          className={`group rounded-[2rem] border border-slate-700 px-5 py-6 text-left font-semibold text-white shadow-neon transition hover:-translate-y-0.5 hover:shadow-[0_25px_80px_-45px_rgba(255,255,255,0.6)] ${drink.accent} bg-gradient-to-br bg-slate-950/70 bg-clip-padding`}
        >
          <div className="flex items-center gap-3">
            <span className="text-3xl">{drink.emoji}</span>
            <div>
              <div>{drink.label}</div>
              <div className="mt-2 text-sm text-slate-300">Registrar evento instantáneo</div>
            </div>
          </div>
          <div className="mt-4 text-xs text-slate-400">Haz clic y comienza la racha.</div>
        </button>
      ))}
    </div>
  );
}
