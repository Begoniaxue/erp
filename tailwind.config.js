/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{vue,js,ts,jsx,tsx}'
  ],
  corePlugins: {
    preflight: false
  },
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#e8f3ff',
          100: '#c1e0ff',
          200: '#9acdff',
          300: '#73b9ff',
          400: '#4da6ff',
          500: '#2693ff',
          600: '#007bff',
          700: '#0066d6',
          800: '#0050ad',
          900: '#003a85'
        }
      }
    }
  },
  plugins: []
}
