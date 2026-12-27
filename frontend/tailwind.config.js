/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        medical: {
          50: '#f0f7ff',
          100: '#e0effe',
          200: '#bae0fd',
          300: '#7cc8fb',
          400: '#36adf6',
          500: '#0c93e7',
          600: '#0074c5',
          700: '#015ca0',
          800: '#064e84',
          900: '#0b416e',
        },
        tealcare: {
          50: '#effcfb',
          100: '#d7f7f3',
          200: '#b3efe8',
          300: '#7fe2d8',
          400: '#45ccc0',
          500: '#1cb0a6',
          600: '#138e88',
          700: '#14716e',
          800: '#155a59',
          900: '#164b4a',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(15, 23, 42, 0.05)',
        'card': '0 2px 12px -2px rgba(12, 147, 231, 0.07), 0 1px 3px rgba(15, 23, 42, 0.04)',
        'glass': '0 8px 32px rgba(12, 147, 231, 0.08)',
      }
    },
  },
  plugins: [],
}
