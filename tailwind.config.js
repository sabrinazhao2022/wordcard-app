/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: {
          bg: '#F3EFE6',
          card: '#FAF7EF',
          ink: '#29271F',
          muted: '#A99C87',
          line: '#DDD5C8',
          mastered: '#A7B69A',
          review: '#9CB5C6',
        },
      },
      fontFamily: {
        word: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        ui: ['Inter', '"Noto Sans SC"', 'system-ui', 'sans-serif'],
        serif: ['"Noto Serif SC"', '"Cormorant Garamond"', 'serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(41,39,31,0.06), 0 4px 12px rgba(41,39,31,0.08)',
        'card-hover': '0 6px 18px rgba(41,39,31,0.12), 0 12px 28px rgba(41,39,31,0.10)',
        modal: '0 24px 60px rgba(41,39,31,0.18)',
      },
      transitionTimingFunction: {
        paper: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
}
