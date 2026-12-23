// Palet bendera Thailand: merah, putih, biru tua (1:1:2:1:1)
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        thai: { red: "#A51931", "red-dark": "#7E1225", blue: "#2D2A4A", "blue-deep": "#1D1B33", "blue-soft": "#EDEDF5" },
        paper: "#FAFAFC",
        line: "#E3E3EC",
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', "system-ui", "sans-serif"],
        sans: ["Figtree", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
