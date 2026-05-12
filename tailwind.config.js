/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        navy: {
          50:  '#e8edf5',
          100: '#c5cfe2',
          200: '#9fb1cc',
          300: '#7894b5',
          400: '#52779e',
          500: '#3a5f8a',
          600: '#2d4b70',
          700: '#203856',
          800: '#13253d',
          900: '#061224',
          950: '#020a14',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}