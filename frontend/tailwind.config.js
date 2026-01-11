module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        // Cores dinâmicas via CSS Variables (Multi-Tenant)
        primary: 'var(--primary-color, #D4AF37)',
        'primary-hover': 'var(--primary-hover, #C4A030)',
        'primary-light': 'var(--primary-light, #FFD700)',
        background: 'var(--bg-color, #0f172a)',
        'bg-secondary': 'var(--bg-secondary, #1e293b)',
      },
      fontFamily: {
        // Font dinâmica via CSS Variable
        tenant: ['var(--font-family, Inter)', 'sans-serif'],
      },
    }
  },
  plugins: []
};
