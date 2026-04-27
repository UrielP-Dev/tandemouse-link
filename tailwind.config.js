/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        cream: '#c1e7f5',
        berry: '#4cb5e8',
        plum: '#2f5263',
        tandem: {
          blue: '#4cb5e8',
          'blue-deep': '#1f6f9c',
          sky: '#c1e7f5',
          lavender: '#e9dcef',
          blush: '#fbd8de',
          pink: '#ffd0e1',
          ink: '#0f1b22',
          'ink-soft': '#34495a',
        },
        pet: {
          baby: '#ffd0e1',
          growing: '#e9dcef',
          bonded: '#fbd8de',
        },
      },
    },
  },
  plugins: [],
};
