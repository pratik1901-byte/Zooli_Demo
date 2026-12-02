/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Baloo 2"', '"Baloo Thambi 2"', '"Baloo Tammudu 2"', '"Baloo Tamma 2"', 'system-ui', 'sans-serif'],
      },
      colors: {
        bark: { 900: '#2b1a0e', 800: '#3d2614', 700: '#5a3a1f', 600: '#7a5130', 500: '#9a6a3f', 300: '#d9b48a', 100: '#f6e7cf' },
        leaf: { 700: '#2f7a2c', 600: '#3e9a36', 500: '#58b947', 400: '#7fd35f', 200: '#c9f0a8' },
        sun: { 600: '#f0a500', 500: '#ffc21a', 400: '#ffd54f', 200: '#fff1b8' },
        berry: { 600: '#e2445c', 500: '#ff5c75' },
        sky: { 600: '#1c8fd6', 500: '#33aaf0', 300: '#9fdcff' },
        wisteria: { 500: '#9b6fd8', 300: '#c9a8f2' },
        cream: '#fff8ea',
      },
      boxShadow: {
        chunky: '0 6px 0 0 rgba(0,0,0,0.22)',
        glow: '0 0 24px 6px rgba(255, 213, 79, 0.75)',
      },
    },
  },
  plugins: [],
}
