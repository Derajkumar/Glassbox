/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1E1B4B',
        purple: '#4F3CC9',
        lavender: '#F5F2FF',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 14px 40px rgba(58, 42, 126, .08)',
      },
    },
  },
  plugins: [],
}
