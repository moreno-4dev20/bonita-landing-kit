import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/features/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'bonita-green': {
          900: '#1F3D00',
          700: '#427802',
          300: '#99CC66',
          100: '#EAF4DC',
        },
        'bonita-red': {
          700: '#C40008',
          600: '#F3040A',
        },
        'bonita-gray': {
          700: '#4D4D4D',
          500: '#666666',
        },
        'bonita-cream': {
          100: '#FAF0E6',
        },
        'bonita-orange': {
          500: '#F0783C',
        },
        'bonita-teal': {
          500: '#0F9B72',
        },
        'bonita-ink': '#1B1B1B',
        'bonita-white': '#FFFFFF',
      },
      fontFamily: {
        heading: ['var(--font-heading)', 'system-ui', 'sans-serif'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: 'var(--radius-card)',
        pill: 'var(--radius-pill)',
      },
      spacing: {
        section: 'var(--space-section)',
        'tap-min': 'var(--tap-min)',
      },
      minHeight: {
        tap: 'var(--tap-min)',
      },
      minWidth: {
        tap: 'var(--tap-min)',
      },
    },
  },
  plugins: [],
};

export default config;
