import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}'
  ],
  theme: {
    extend: {
      boxShadow: {
        neon: '0 0 0 1px rgba(255,255,255,0.12), 0 20px 50px -30px rgba(0,0,0,0.75)',
      },
      keyframes: {
        glow: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(255, 205, 48, 0.65)' },
          '50%': { boxShadow: '0 0 20px 5px rgba(255, 205, 48, 0.18)' },
        },
        fire: {
          '0%,100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-5px)' },
        },
      },
      animation: {
        glow: 'glow 2.8s ease-in-out infinite',
        fire: 'fire 1.4s ease-in-out infinite',
      },
      colors: {
        brand: '#ffb703',
        danger: '#ef4444',
        calm: '#6b7280',
      },
    },
  },
  plugins: [],
};

export default config;
