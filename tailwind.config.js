/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        white: '#FFFFFF',
        black: '#2A1A22',

        background: '#F9F5F6',
        surface: '#F8E8EE',
        primary: '#F2BED1',
        secondary: '#BFECFF',
        subtle: '#FDCEDF',
        'main-text': '#2A1A22',

        pri: '#F2BED1',
        sec: '#BFECFF',
        ter: '#FDCEDF',

        cream: '#F2BED1',
        berry: '#BFECFF',
        plum: '#2A1A22',

        tandem: {
          sky: '#F9F5F6',
          blue: '#F2BED1',
          'blue-deep': '#F2BED1',
          lavender: '#F8E8EE',
          blush: '#FDCEDF',
          pink: '#FDCEDF',
          ink: '#2A1A22',
          'ink-soft': '#6B5A62',
        },
        pet: {
          baby: '#FDCEDF',
          growing: '#F8E8EE',
          bonded: '#F2BED1',
        },
      },
    },
  },
  plugins: [],
};
