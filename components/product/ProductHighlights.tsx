'use client';

/**
 * ProductHighlights — Feature cards with scroll-triggered stagger animation.
 *
 * Requirements: 12.1, 12.2, 12.3, 12.4, 12.5, 11.4
 *
 * - 4 feature cards: Cooling Comfort, Breathable, Moisture Wicking, Bio-washed Softness
 * - Inline SVG icons (no external library)
 * - Hover: scale to 105% via Framer Motion whileHover
 * - Scroll-triggered fade-in with stagger via StaggerContainer/StaggerItem
 */

import { motion } from 'framer-motion';
import { StaggerContainer, StaggerItem } from '@/components/ui/StaggerContainer';

interface Feature {
  title: string;
  description: string;
  icon: React.ReactNode;
}

// ---------------------------------------------------------------------------
// Inline SVG icons
// ---------------------------------------------------------------------------

const CoolingIcon = () => (
  <svg
    width="32"
    height="32"
    viewBox="0 0 32 32"
    fill="none"
    aria-hidden="true"
    className="w-8 h-8"
  >
    {/* Snowflake / thermometer hybrid */}
    <circle cx="16" cy="16" r="14" stroke="currentColor" strokeWidth="1.5" />
    <line x1="16" y1="8" x2="16" y2="24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="8" y1="16" x2="24" y2="16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="10.34" y1="10.34" x2="21.66" y2="21.66" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="21.66" y1="10.34" x2="10.34" y2="21.66" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="16" cy="16" r="2.5" fill="currentColor" />
  </svg>
);

const BreathableIcon = () => (
  <svg
    width="32"
    height="32"
    viewBox="0 0 32 32"
    fill="none"
    aria-hidden="true"
    className="w-8 h-8"
  >
    {/* Wind / air waves */}
    <path
      d="M4 12 C8 12, 10 8, 14 8 C18 8, 18 12, 22 12"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      fill="none"
    />
    <path
      d="M4 16 C9 16, 11 12, 16 12 C21 12, 21 16, 26 16"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      fill="none"
    />
    <path
      d="M4 20 C8 20, 10 24, 14 24 C18 24, 18 20, 22 20"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      fill="none"
    />
  </svg>
);

const MoistureWickingIcon = () => (
  <svg
    width="32"
    height="32"
    viewBox="0 0 32 32"
    fill="none"
    aria-hidden="true"
    className="w-8 h-8"
  >
    {/* Water drop */}
    <path
      d="M16 6 C16 6, 8 16, 8 21 C8 25.4 11.6 29 16 29 C20.4 29 24 25.4 24 21 C24 16 16 6 16 6Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
      fill="none"
    />
    {/* Highlight */}
    <path
      d="M12 22 C12 19.8 13.8 18 16 18"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      opacity="0.5"
    />
  </svg>
);

const SoftnessIcon = () => (
  <svg
    width="32"
    height="32"
    viewBox="0 0 32 32"
    fill="none"
    aria-hidden="true"
    className="w-8 h-8"
  >
    {/* Leaf / sparkle */}
    <path
      d="M16 4 C16 4, 26 10, 26 18 C26 23.5 21.5 28 16 28 C10.5 28 6 23.5 6 18 C6 10 16 4 16 4Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
      fill="none"
    />
    <path
      d="M16 28 C16 28, 16 16, 26 10"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      opacity="0.5"
    />
    {/* Sparkle dots */}
    <circle cx="22" cy="8" r="1.5" fill="currentColor" />
    <circle cx="26" cy="12" r="1" fill="currentColor" opacity="0.6" />
  </svg>
);

const FEATURES: Feature[] = [
  {
    title: 'Cooling Comfort',
    description:
      'Engineered for the Indian climate — stays cool even in peak summer heat.',
    icon: <CoolingIcon />,
  },
  {
    title: 'Breathable',
    description:
      'Open-weave cotton-tencel blend allows air to circulate freely all day.',
    icon: <BreathableIcon />,
  },
  {
    title: 'Moisture Wicking',
    description:
      'Draws sweat away from skin and dries fast, keeping you fresh longer.',
    icon: <MoistureWickingIcon />,
  },
  {
    title: 'Bio-washed Softness',
    description:
      'Bio-wash process gives each piece an ultra-soft, lived-in feel from day one.',
    icon: <SoftnessIcon />,
  },
];

export { FEATURES };

export default function ProductHighlights() {
  return (
    <section
      className="section-padding grain-texture bg-brand-primary"
      aria-labelledby="product-highlights-heading"
    >
      <div className="container-brand">
        {/* Section header — staggered reveal */}
        <StaggerContainer className="mb-12 md:mb-16 text-center">
          <StaggerItem>
            <p className="text-brand-secondary/60 text-sm font-sans tracking-[0.2em] uppercase mb-3">
              Why Wear &amp; Ward
            </p>
          </StaggerItem>
          <StaggerItem>
            <h2
              id="product-highlights-heading"
              className="font-serif text-3xl md:text-5xl text-brand-secondary"
            >
              Built for How You Live
            </h2>
          </StaggerItem>
        </StaggerContainer>

        {/* Feature cards — staggered grid */}
        <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {FEATURES.map((feature) => (
            <StaggerItem key={feature.title}>
              <motion.div
                whileHover={{ scale: 1.05 }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                className="animate-gpu h-full"
              >
                <div className="card-shadow bg-brand-primary/50 border border-brand-secondary/10 rounded-sm p-6 md:p-8 h-full flex flex-col gap-4">
                  {/* Icon */}
                  <div className="text-brand-secondary w-8 h-8 flex-shrink-0">
                    {feature.icon}
                  </div>

                  {/* Text */}
                  <div>
                    <h3 className="font-serif text-xl text-brand-secondary mb-2">
                      {feature.title}
                    </h3>
                    <p className="font-sans text-sm text-brand-secondary/70 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </motion.div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}
