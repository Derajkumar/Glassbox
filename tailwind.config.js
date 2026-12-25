/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        linen: '#F6F1E9',
        ivory: '#FFFDF9',
        sand: {
          100: '#F4EDE2',
          200: '#EFE7DA',
          300: '#E2D7C6',
          400: '#CFC0AA',
        },
        espresso: '#1D1815',
        walnut: '#63564B',
        taupe: '#8C7D70',
        clay: {
          50: '#FBF1EC',
          100: '#F6DFD4',
          500: '#B85332',
          600: '#9C4124',
          700: '#7D321B',
        },
        sage: {
          50: '#EEF3EF',
          100: '#DAE5DC',
          600: '#355342',
          700: '#273F31',
        },
        ochre: {
          50: '#FBF5E8',
          100: '#F4E5C1',
          600: '#A76D16',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
      },
      boxShadow: {
        editorial: '0 18px 45px -20px rgba(29, 24, 21, 0.14)',
        card: '0 10px 30px -18px rgba(29, 24, 21, 0.12)',
        lifted: '0 24px 60px -24px rgba(29, 24, 21, 0.22)',
      },
    },
  },
  plugins: [],
}
