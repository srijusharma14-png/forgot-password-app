/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        cream: "#F7F1E8",   // page background
        sand: "#E9DCC9",    // cards / borders
        taupe: "#A68A6D",   // muted text / accents
        mocha: "#7B5B43",   // primary brown
        bark: "#4A3427",    // dark brown (text, hover)
      },
    },
  },
  plugins: [],
};
