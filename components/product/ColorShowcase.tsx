'use client';

/**
 * ColorShowcase — Three color cards with 3D tilt effect on hover.
 *
 * Requirements: 24.1, 24.2, 24.3, 24.4
 *
 * - Displays Sand, Moss, Carbon color cards
 * - Desktop hover: 3D tilt via CSS perspective + rotateX/Y
 * - Click navigates to /collection?color=<slug>
 * - Framer Motion for smooth transitions
 */

import { useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useInView } from 'framer-motion';

interface ColorCard {
  name: string;
  slug: string;
  hex: string;
  description: string;
}

const COLORS: ColorCard[] = [
  {
    name: 'Sand',
    slug: 'sand',
    hex: '#d8c3a5',
    description: 'Warm earth tones inspired by Indian soil',
  },
  {
    name: 'Moss',
    slug: 'moss',
    hex: '#4a6741',
    description: 'Deep forest green rooted in nature',
  },
  {
    name: 'Carbon',
    slug: 'carbon',
    hex: '#2c2c2c',
    description: 'Urban charcoal for the city dweller',
  },
];

interface TiltState {
  rotateX: number;
  rotateY: number;
}

function ColorCard({ color, index }: { color: ColorCard; index: number }) {
  const [tilt, setTilt] = useState<TiltState>({ rotateX: 0, rotateY: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    // Map to ±10 degrees
    const rotateY = ((x - centerX) / centerX) * 10;
    const rotateX = -((y - centerY) / centerY) * 10;
    setTilt({ rotateX, rotateY });
  };

  const handleMouseEnter = () => setIsHovered(true);

  const handleMouseLeave = () => {
    setIsHovered(false);
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number],
        delay: index * 0.1,
      },
    },
  };

  // Determine text color based on background brightness
  const isLight = color.slug === 'sand';
  const textColor = isLight ? '#0f2f23' : '#d8c3a5';

  return (
    <motion.div variants={itemVariants} className="flex-1 min-w-0">
      <Link
        href={`/collection?color=${color.slug}`}
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary rounded-sm"
        aria-label={`Shop ${color.name} colorway`}
      >
        <div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          className="relative overflow-hidden rounded-sm cursor-pointer"
          style={{
            perspective: '1000px',
          }}
        >
          <motion.div
            animate={{
              rotateX: tilt.rotateX,
              rotateY: tilt.rotateY,
              scale: isHovered ? 1.02 : 1,
            }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            style={{
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Color swatch — full card background */}
            <div
              className="relative w-full"
              style={{
                backgroundColor: color.hex,
                aspectRatio: '3 / 4',
              }}
            >
              {/* Subtle grain overlay */}
              <div
                className="absolute inset-0 opacity-10"
                style={{
                  backgroundImage:
                    "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
                }}
              />

              {/* Hover overlay */}
              <motion.div
                className="absolute inset-0"
                animate={{ opacity: isHovered ? 0.15 : 0 }}
                transition={{ duration: 0.3 }}
                style={{ backgroundColor: '#000' }}
              />

              {/* Color name overlay at bottom */}
              <div
                className="absolute bottom-0 left-0 right-0 p-6"
                style={{
                  background: `linear-gradient(to top, ${color.hex}ee 0%, transparent 100%)`,
                }}
              >
                <p
                  className="font-serif text-2xl md:text-3xl mb-1"
                  style={{ color: textColor }}
                >
                  {color.name}
                </p>
                <p
                  className="font-sans text-sm opacity-80"
                  style={{ color: textColor }}
                >
                  {color.description}
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Shop link below card */}
        <motion.div
          className="mt-4 flex items-center gap-2"
          animate={{ x: isHovered ? 4 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <span className="font-sans text-sm font-medium text-brand-primary">
            Shop {color.name}
          </span>
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M3 8h10M9 4l4 4-4 4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </motion.div>
      </Link>
    </motion.div>
  );
}

export default function ColorShowcase() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-10% 0px' });

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const headingVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number] },
    },
  };

  return (
    <section
      ref={ref}
      className="section-padding bg-white"
      aria-labelledby="color-showcase-heading"
    >
      <div className="container-brand">
        {/* Section header */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          className="mb-12 md:mb-16"
        >
          <motion.p
            variants={headingVariants}
            className="text-brand-primary/60 text-sm font-sans tracking-[0.2em] uppercase mb-3"
          >
            Colorways
          </motion.p>
          <motion.h2
            id="color-showcase-heading"
            variants={headingVariants}
            className="font-serif text-3xl md:text-5xl text-brand-primary"
          >
            Three Tones. One Philosophy.
          </motion.h2>
        </motion.div>

        {/* Color cards grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          className="flex flex-col md:flex-row gap-6 md:gap-8"
        >
          {COLORS.map((color, index) => (
            <ColorCard key={color.slug} color={color} index={index} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}

export { COLORS };
