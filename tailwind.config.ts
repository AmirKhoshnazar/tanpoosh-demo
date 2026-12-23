import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F4EFE6',
        surface: '#FBF8F2',
        ink: '#171512',
        'ink-soft': '#2E2A25',
        muted: '#6F675B',
        line: '#DED5C7',
        accent: {
          DEFAULT: '#B4472A',
          soft: '#F3DDD4',
          dark: '#8F3520',
        },
        sage: '#3F6B4F',
        gold: '#9A6418',
        sand: '#E9E1D2',
        success: '#3F6B4F',
        warning: '#9A6418',
        danger: '#A62B22',
      },
      fontFamily: {
        sans: ['var(--font-vazirmatn)', 'Tahoma', 'sans-serif'],
        display: ['var(--font-estedad)', 'var(--font-vazirmatn)', 'Tahoma', 'sans-serif'],
      },
      borderRadius: {
        card: '14px',
        xl2: '22px',
      },
      boxShadow: {
        soft: '0 10px 30px -18px rgba(23, 21, 18, 0.35)',
        lift: '0 18px 45px -22px rgba(23, 21, 18, 0.45)',
        float: '0 30px 70px -35px rgba(23, 21, 18, 0.55)',
      },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.45' },
        },
        scan: {
          '0%': { transform: 'translateY(-10%)' },
          '100%': { transform: 'translateY(110%)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'spin-slow': {
          to: { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s ease-out both',
        'fade-in': 'fade-in 0.4s ease-out both',
        'pulse-soft': 'pulse-soft 1.8s ease-in-out infinite',
        scan: 'scan 2.2s ease-in-out infinite alternate',
        marquee: 'marquee 28s linear infinite',
        'spin-slow': 'spin-slow 14s linear infinite',
      },
    },
  },
  plugins: [],
};

export default config;
