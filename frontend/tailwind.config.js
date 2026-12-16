/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: '#5146E5', purple: '#9333EA', accent: '#06B6D4',
        coral: '#FF6B6B', success: '#10B981', lavender: '#F7F5FF', navy: '#111827',
      },
    },
  },
  plugins: [],
};
