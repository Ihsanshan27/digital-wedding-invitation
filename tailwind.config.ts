import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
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
          400: '#f77b9b',
          500: '#ee4b77',
          600: '#db2859',
          700: '#b81944',
          800: '#99183d',
          900: '#801838',
        }
      },
      fontFamily: {
        serif: ['var(--font-playfair)', 'serif'],
        sans: ['var(--font-inter)', 'sans-serif'],
        cursive: ['var(--font-great-vibes)', 'cursive'],
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        pulseSlow: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        }
      },
      animation: {
        float: 'float 4s ease-in-out infinite',
        'pulse-slow': 'pulseSlow 3s ease-in-out infinite',
      }
    },
  },
  plugins: [],
};
export default config;
