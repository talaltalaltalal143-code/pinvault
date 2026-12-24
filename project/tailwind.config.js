/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        app: 'var(--app)',
        card: 'var(--card)',
        soft: 'var(--soft)',
        soft2: 'var(--soft2)',
        line: 'var(--line)',
        main: 'var(--main)',
        body: 'var(--body)',
        muted: 'var(--muted)',
        faint: 'var(--faint)',
      },
    },
  },
  plugins: [],
};
