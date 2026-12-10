import colors from 'tailwindcss/colors';

/**
 * NCSC design system: soft paper background, white cards, ink-black pills and
 * bold colour tiles (sun, sky, olive, orchid). Legacy `ncsc-*` names are kept and
 * re-pointed so every existing screen picks up the new look.
 */
const ink = '#151515';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./app/**/*.{js,jsx}', './src/client/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Neutral greys instead of Tailwind's blue-tinted slate
        slate: colors.neutral,
        ncsc: {
          navy: ink,
          'navy-dark': '#000000',
          'navy-light': '#2B2B2B',
          teal: ink,
          'teal-dark': '#000000',
          'teal-light': '#45BDF8',
          amber: '#7A6400',
          'amber-light': '#FFDE2E',
          surface: '#F5F5F2',
          card: '#FFFFFF',
          border: '#E2E2DE',
          muted: '#8B8B86',
          // Accent tiles
          ink,
          paper: '#F7F7F4',
          sun: '#FFDE2E',
          'sun-soft': '#FFF3B0',
          sky: '#45BDF8',
          'sky-soft': '#D3EFFE',
          olive: '#D8CB72',
          'olive-soft': '#F0EAC8',
          orchid: '#E176EA',
          'orchid-soft': '#F8D8FA',
          mint: '#7DDBA6',
          'mint-soft': '#D6F5E3',
          coral: '#FF7A55'
        }
      },
      fontFamily: {
        serif: ['"Figtree Variable"', 'Figtree', 'system-ui', 'sans-serif'],
        sans: ['"Figtree Variable"', 'Figtree', 'system-ui', 'sans-serif']
      },
      borderRadius: {
        lg: '0.9rem',
        xl: '1.25rem',
        '2xl': '1.75rem',
        '3xl': '2.25rem',
        card: '1.75rem'
      },
      boxShadow: {
        xs: '0 1px 0 rgba(21,21,21,0.03)',
        sm: '0 1px 2px rgba(21,21,21,0.05)',
        card: '0 1px 0 rgba(21,21,21,0.03)',
        md: '0 8px 24px -12px rgba(21,21,21,0.18)',
        lg: '0 16px 40px -16px rgba(21,21,21,0.22)',
        xl: '0 24px 60px -20px rgba(21,21,21,0.28)',
        modal: '0 30px 80px -24px rgba(21,21,21,0.35)',
        float: '0 18px 40px -14px rgba(21,21,21,0.35)'
      },
      letterSpacing: {
        tightest: '-0.035em'
      }
    }
  },
  plugins: []
};
