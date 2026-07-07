/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#0B1220',
          900: '#111A2E',
          800: '#1A2540',
          700: '#243352',
          600: '#334066',
          500: '#5C6B8A',
        },
        paper: '#F6F7FB',
        signal: {
          amber: '#E8A33D',
          teal: '#2FA891',
          rose: '#D9534F',
          slate: '#7C8BA8',
        },
      },
      fontFamily: {
        display: ['"Manrope"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(11,18,32,0.06), 0 4px 16px rgba(11,18,32,0.05)',
      },
    },
  },
  plugins: [],
};