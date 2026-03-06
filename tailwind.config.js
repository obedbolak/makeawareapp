/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
    './context/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#DC2626',
          light: '#FEE2E2',
          dark: '#991B1B',
        },
        secondary: {
          DEFAULT: '#7C3AED',
          light: '#EDE9FE',
        },
        accent: '#F59E0B',
        surface: {
          DEFAULT: '#FFFFFF',
          variant: '#F3F4F6',
        },
        art: {
          active: '#10B981',
          defaulter: '#F59E0B',
          lost: '#EF4444',
          transferred: '#3B82F6',
        },
      },
    },
  },
  plugins: [],
};
