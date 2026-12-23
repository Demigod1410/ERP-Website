/** @type {import('tailwindcss').Config} */

// Placement Ledger palette: warm paper + ink, oxblood for admin, pine for student,
// saffron as the single highlight. The default Tailwind hue names are remapped onto
// this palette so every existing utility class inherits the world.
const paper = {
  50: '#F7F2E8',
  100: '#EFE8DA',
  200: '#DED4C2',
  300: '#C8BBA5',
  400: '#6F6556',
  500: '#5C554A',
  600: '#4A443A',
  700: '#38332C',
  800: '#25211C',
  900: '#1B1916',
  950: '#14120F',
}

const oxblood = {
  50: '#F7EBED',
  100: '#F0D5DA',
  200: '#E2ABB4',
  300: '#CE7F8D',
  400: '#B25364',
  500: '#963646',
  600: '#7C2634',
  700: '#641C29',
  800: '#4E1620',
  900: '#3A1018',
  950: '#260A0F',
}

const pine = {
  50: '#EAF3EF',
  100: '#D2E5DC',
  200: '#A8CCBC',
  300: '#79AE97',
  400: '#4E8F74',
  500: '#2F7259',
  600: '#1D4B3B',
  700: '#173D30',
  800: '#112F25',
  900: '#0C221B',
  950: '#07130F',
}

const saffron = {
  50: '#FBF4E2',
  100: '#F6E8C2',
  200: '#EED28F',
  300: '#E3BC5A',
  400: '#D9A227',
  500: '#C08B17',
  600: '#9C6E0F',
  700: '#7C560C',
  800: '#5C400A',
  900: '#3E2C08',
  950: '#1F1604',
}

const brick = {
  50: '#FBEDEA',
  100: '#F6D8D2',
  200: '#ECB0A5',
  300: '#DE8373',
  400: '#CB5946',
  500: '#B43A28',
  600: '#952B1E',
  700: '#7A231A',
  800: '#611C15',
  900: '#4A1611',
  950: '#2A0B08',
}

const plum = {
  50: '#F4EEF2',
  100: '#E9DCE4',
  200: '#D4BACE',
  300: '#B993B0',
  400: '#9B6C91',
  500: '#7E5175',
  600: '#663E5F',
  700: '#52314C',
  800: '#40273C',
  900: '#301D2C',
  950: '#180E16',
}

const steel = {
  50: '#ECF2F4',
  100: '#D6E3E8',
  200: '#AFC8D2',
  300: '#83A8B7',
  400: '#59879A',
  500: '#3D6B7E',
  600: '#2F5668',
  700: '#254554',
  800: '#1D3542',
  900: '#162831',
  950: '#0B161C',
}

const mauve = {
  50: '#F7EDF1',
  100: '#EEDCE4',
  200: '#DDBBC8',
  300: '#C792A8',
  400: '#AC6783',
  500: '#8F4865',
  600: '#753650',
  700: '#5E2C41',
  800: '#4A2334',
  900: '#381B28',
  950: '#1F0D16',
}

module.exports = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'Georgia', 'serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      colors: {
        white: '#FBF8F1',
        black: '#14120F',
        paper: '#F4EFE4',
        surface: '#FBF8F1',
        ink: '#1B1916',
        rule: '#D8CFBE',
        oxblood: '#7C2634',
        pine: '#1D4B3B',
        saffron: '#D9A227',
        focus: '#2F5DFF',
        'on-dark': '#C8BBA5',
        'on-dark-muted': '#B8AE9C',
        slate: paper,
        indigo: oxblood,
        emerald: pine,
        amber: saffron,
        red: brick,
        rose: mauve,
        pink: mauve,
        sky: steel,
        blue: steel,
        cyan: steel,
        teal: steel,
        purple: plum,
        violet: plum,
        fuchsia: plum,
        green: pine,
        yellow: saffron,
        orange: saffron,
        lime: pine,
      },
      boxShadow: {
        hairline: '0 1px 0 0 rgba(27, 25, 22, 0.04)',
        raised: '0 1px 2px rgba(27, 25, 22, 0.06), 0 8px 24px -12px rgba(27, 25, 22, 0.18)',
        float: '0 24px 48px -20px rgba(27, 25, 22, 0.32)',
      },
    },
  },
  plugins: [],
}
