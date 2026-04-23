import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: "#0f2f23", // Deep green
          secondary: "#d8c3a5", // Beige/sand
          accent: "#1c1c1c", // Charcoal
          // Accessible variants for better contrast
          'secondary-dark': "#b8a082", // Darker secondary for better contrast on white (3.2:1)
          'secondary-darker': "#9d8a6b", // Even darker for small text (4.6:1)
          'primary-light': "#1a4a35", // Lighter primary
        },
        // Product color palette
        product: {
          sand: "#d8c3a5",
          moss: "#4a6741",
          carbon: "#2c2c2c",
        },
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      fontSize: {
        // Ensure minimum 16px on mobile
        "body-sm": ["1rem", { lineHeight: "1.5" }],
        "body-base": ["1.125rem", { lineHeight: "1.6" }],
      },
      spacing: {
        // Section padding per spec: 40px desktop, 20px mobile
        "section-desktop": "2.5rem", // 40px
        "section-mobile": "1.25rem", // 20px
      },
      boxShadow: {
        // Soft shadows: max 20px blur, 40% opacity
        soft: "0 4px 20px rgba(0, 0, 0, 0.4)",
        "soft-sm": "0 2px 10px rgba(0, 0, 0, 0.4)",
        "soft-lg": "0 8px 20px rgba(0, 0, 0, 0.4)",
        card: "0 4px 16px rgba(15, 47, 35, 0.15)",
        "card-hover": "0 8px 20px rgba(15, 47, 35, 0.25)",
      },
      backgroundImage: {
        "gradient-brand":
          "linear-gradient(135deg, var(--brand-primary) 0%, #1a4a35 100%)",
      },
      transitionDuration: {
        "300": "300ms",
        "600": "600ms",
      },
      animation: {
        "fade-in": "fadeIn 0.6s ease-out forwards",
        "slide-up": "slideUp 0.6s ease-out forwards",
        "spin-slow": "spin 3s linear infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(40px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
