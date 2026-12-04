/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        cc: {
          bg: '#070B19',
          surface: '#0B1124',
          card: '#0E162E',
          elevated: '#141E3E',
          border: '#1D2951',
          blue: '#3B82F6',
          indigo: '#6366F1',
          violet: '#8B5CF6',
          mint: '#67F5DC',
          heading: '#F1F5F9',
          crimson: '#D10B4B',
        },
      },
      borderRadius: {
        cc: '10px',
      },
    },
  },
  plugins: [],
}
