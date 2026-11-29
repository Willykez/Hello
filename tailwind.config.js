/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./public/index.html', './src/**/*.{js,jsx}'],
  theme: {
    container: { center: true, padding: { DEFAULT: '1rem', sm: '1.5rem', lg: '2rem' }, screens: { sm: '640px', md: '768px', lg: '1024px', xl: '1200px', '2xl': '1320px' } },
    extend: {
      fontFamily: { sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'] },
      colors: {
        primary: { DEFAULT: '#2563eb', 50: '#eff6ff', 100: '#dbeafe', 200: '#bfdbfe', 500: '#3b82f6', 600: '#2563eb', 700: '#1d4ed8', 900: '#1e3a8a', light: '#3b82f6', dark: '#1d4ed8' },
        secondary: { DEFAULT: '#0ea5e9', light: '#38bdf8', dark: '#0284c7' },
        accent: { DEFAULT: '#f59e0b', 100: '#fef3c7', light: '#fbbf24', dark: '#d97706' },
        success: { DEFAULT: '#10b981', 100: '#d1fae5', dark: '#047857' },
        error: { DEFAULT: '#ef4444', 100: '#fee2e2', dark: '#b91c1c' },
        warning: { DEFAULT: '#f59e0b', dark: '#b45309' },
      },
      boxShadow: {
        soft: '0 1px 2px rgb(15 23 42 / .05), 0 4px 16px -4px rgb(15 23 42 / .08)',
        lift: '0 2px 4px rgb(15 23 42 / .04), 0 16px 32px -8px rgb(15 23 42 / .14)',
      },
      keyframes: {
        slideDown: { from: { opacity: 0, transform: 'translateY(-8px)' }, to: { opacity: 1, transform: 'none' } },
        slideUp: { from: { opacity: 0, transform: 'translateY(12px)' }, to: { opacity: 1, transform: 'none' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
      },
      animation: { slideDown: 'slideDown .2s ease-out', slideUp: 'slideUp .3s ease-out', float: 'float 4s ease-in-out infinite' },
    },
  },
  plugins: [],
};
