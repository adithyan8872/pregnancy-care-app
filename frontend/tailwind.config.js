/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        pink: {
          50: '#fdf2f8',
          100: '#fce7f3',
          500: '#ec4899',
          600: '#db2777',
        },
        lavender: {
          100: '#f3e8ff',
          500: '#a855f7',
        },
        teal: {
          50: '#f0fdfa',
          500: '#14b8a6',
        }
      }
    },
  },
  plugins: [],
}
