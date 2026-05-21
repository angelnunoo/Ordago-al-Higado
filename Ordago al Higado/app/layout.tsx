import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Ordago al Hígado',
  description: 'PWA social de bebidas para amigos con rankings, retos y estadísticas.',
  icons: [
    { rel: 'icon', url: '/favicon.svg' },
    { rel: 'apple-touch-icon', url: '/apple-touch-icon.svg' }
  ],
  manifest: '/manifest.json'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
