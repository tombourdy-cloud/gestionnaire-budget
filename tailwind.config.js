/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#1F4E78',
        success: '#70AD47',
        danger: '#C00000',
        warning: '#FFC000',
        info: '#4472C4',
      },
    },
  },
  plugins: [],
}
