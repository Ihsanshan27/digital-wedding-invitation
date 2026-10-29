import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    screens: {
      'xs': '480px',
      'sm': '640px',
      'md': '768px',
      'lg': '1024px',
      'xl': '1280px',
      '2xl': '1536px',
    },
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        gold: {
          50: '#fffdf0',
          100: '#fffae1',
          200: '#fff3b4',
          300: '#ffe87c',
          400: '#ffd443',
          500: '#f5b81a',
          600: '#d9940e',
          700: '#b06f0b',
          800: '#8f550f',
          900: '#754511',
        },
        rustic: {
          50: '#fdfbf7',
          100: '#f7f2e8',
          200: '#ebdcc5',
          300: '#dcc09c',
          400: '#caa074',
          500: '#b78354',
          600: '#a36d44',
          700: '#84533a',
          800: '#6d4533',
          900: '#593a2c',
        },
        rose: {
          50: '#fff5f7',
          100: '#ffeef2',
          200: '#ffd6e0',
          300: '#fbaec1',
          400: '#f7839f',
          500: '#ee4371',
          600: '#dc2656',
          700: '#ba1742',
          800: '#9b163a',
          900: '#821735',
        },
        floral: {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a',
        }
      },
      fontFamily: {
        serif: ['var(--font-playfair)', 'serif'],
        cursive: ['var(--font-great-vibes)', 'cursive'],
        sans: ['var(--font-inter)', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'fade-up': 'fadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
        'float': 'float 3s ease-in-out infinite',
        'spin-slow': 'spin 12s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
