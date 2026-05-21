'use client';

import { useEffect, useState } from 'react';

interface InstallGuideProps {
  onComplete: () => void;
}

export default function InstallGuide({ onComplete }: InstallGuideProps) {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIos, setIsIos] = useState(false);

  useEffect(() => {
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    setIsIos(/iphone|ipad|ipod/i.test(window.navigator.userAgent) && !isStandalone);

    const handler = (e: any) => {
      e.preventDefault();
      setPromptEvent(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  return (
    <div className="section-card p-5 mb-6">
      <div className="flex flex-col gap-4 text-slate-100">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-brand px-3 py-2 text-slate-950 font-bold">INSTALA LA APP</div>
          <span className="text-sm text-slate-400">solo la primera vez</span>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-3xl border border-slate-700 bg-slate-950/50 p-4">
            <h3 className="mb-2 text-lg font-semibold">iPhone</h3>
            <p className="text-sm leading-6 text-slate-300">Pulsa el botón compartir y elige “Añadir a la pantalla de inicio”.</p>
          </div>
          <div className="rounded-3xl border border-slate-700 bg-slate-950/50 p-4">
            <h3 className="mb-2 text-lg font-semibold">Android</h3>
            <p className="text-sm leading-6 text-slate-300">Instala la app desde el mensaje del navegador o usa el botón de instalación.</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {promptEvent && !isIos ? (
            <button
              className="rounded-full bg-brand px-5 py-3 font-semibold text-slate-950 transition hover:bg-yellow-400"
              onClick={async () => {
                promptEvent.prompt();
                const choice = await promptEvent.userChoice;
                if (choice.outcome === 'accepted') onComplete();
              }}
            >
              Instalar app
            </button>
          ) : null}
          <button
            className="rounded-full border border-slate-600 px-5 py-3 text-slate-100 transition hover:border-brand hover:text-brand"
            onClick={onComplete}
          >
            Ya lo he hecho
          </button>
        </div>
        <p className="text-xs text-slate-500">No volverá a mostrarse cuando aceptes o marques completado.</p>
      </div>
    </div>
  );
}
