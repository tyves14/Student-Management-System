/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        'blue-night': '#0f172a',
        'dark-blue': '#1e293b',
        'primary-accent': '#2563eb',
        'secondary-accent': '#7c3aed',
        'success': '#16a34a',
        'danger': '#dc2626'
      },
    },
  },
  plugins: [],
}
