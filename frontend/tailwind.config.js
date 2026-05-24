/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        sidebar: '#1a1f2e',
        'sidebar-hover': '#252d40',
        azure: '#0078d4',
        aws: '#ff9900',
        oci: '#c74634',
      },
    },
  },
  plugins: [],
};
