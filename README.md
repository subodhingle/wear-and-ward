# Wear & Ward - 3D E-commerce Website

Premium, minimal luxury streetwear platform designed for the Indian climate with immersive 3D product visualization.

## Brand Identity

**Tagline:** Stay Rooted. Wear with Purpose.

**Colors:**
- Primary (Deep Green): `#0f2f23`
- Secondary (Beige/Sand): `#d8c3a5`
- Accent (Charcoal): `#1c1c1c`

**Typography:**
- Headings: Playfair Display (Serif)
- Body: Inter (Sans-serif)

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **3D Rendering:** React Three Fiber + Drei
- **State Management:** Zustand
- **Animations:** Framer Motion
- **Code Quality:** ESLint + Prettier

## Project Structure

```
wear-and-ward/
├── app/              # Next.js App Router pages
├── components/       # Reusable React components
├── lib/             # Utility functions and helpers
├── stores/          # Zustand state management stores
├── types/           # TypeScript type definitions
├── public/          # Static assets (images, 3D models)
└── .kiro/           # Kiro spec files
```

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint

# Format code
npm run format
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Development

The project follows a progressive enhancement strategy:

1. Foundation: Next.js structure and configuration
2. Core Features: E-commerce functionality (cart, checkout)
3. 3D Integration: Product visualization with React Three Fiber
4. Polish: Animations and transitions
5. Optimization: Performance and accessibility

## Features

- 🎨 Immersive 3D product visualization
- 🛒 Full e-commerce functionality (cart, checkout)
- 📱 Responsive design (mobile-first)
- ⚡ Optimized performance (Lighthouse score >85)
- ♿ Accessibility compliant (WCAG 2.1 AA)
- 🎭 Smooth animations and transitions
- 🔒 Secure payment integration (Stripe/Razorpay)

## License

Private - All rights reserved
