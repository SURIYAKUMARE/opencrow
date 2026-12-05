/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        cc: {
          bg: 'var(--bodyBg)',
          surface: 'var(--surfaceBg)',
          card: 'var(--cardBg)',
          elevated: 'var(--elevatedBg)',
          border: 'var(--borderColor)',
          blue: 'var(--oc-info)',
          mint: 'var(--brandMint)',
          heading: 'var(--headingColor)',
          crimson: 'var(--oc-crimson)',
        },
      },
      borderRadius: {
        cc: '10px',
      },
    },
  },
  plugins: [],
}
