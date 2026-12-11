/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Warm neutral UI palette that matches the interior scheme.
        sand: { 50: '#faf7f2', 100: '#f1eadf', 200: '#e3d7c5', 300: '#cfbda3', 400: '#b89d7c', 500: '#a08260' },
        walnut: { 700: '#4a3324', 800: '#33231a', 900: '#1f1611' },
        brass: '#c8a35a',
      },
      fontFamily: {
        sans: ['"Segoe UI"', 'Tahoma', 'system-ui', '-apple-system', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        panel: '0 12px 40px rgba(0,0,0,0.35)',
      },
    },
  },
  plugins: [],
};
