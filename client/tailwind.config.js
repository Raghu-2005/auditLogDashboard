/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        base: {
          950: '#0a0e14',
          900: '#0f141c',
          800: '#161c27',
          700: '#232b39',
          600: '#333d4d',
        },
        signal: {
          teal: '#3ddad7',
          low: '#5fb87a',
          medium: '#e0b84c',
          high: '#e0813f',
          critical: '#e0503f',
        },
      },
      fontFamily: {
        display: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
