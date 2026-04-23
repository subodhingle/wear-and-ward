'use client';

/**
 * BrandStatement — Tagline section with scroll-triggered fade-in + slide-up.
 *
 * Requirements: 1.3, 11.1, 11.2
 *
 * Fades in with opacity 0→1 and translates from 40px below over 600ms
 * when the section enters the viewport.
 */

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import Link from 'next/link';

export default function BrandStatement() {
  const ref = useRef<HTMLElement>(null);
  // Trigger once when 20% of the element is visible
  const isInView = useInView(ref, { once: true, margin: '-10% 0px' });

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants = {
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
      className="grain-texture bg-brand-primary py-24 md:py-32 px-6 md:px-10"
      aria-labelledby="brand-statement-heading"
    >
      <div className="container-brand text-center">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          className="animate-gpu"
        >
          {/* Eyebrow */}
          <motion.p
            variants={itemVariants}
            className="text-brand-secondary/70 text-sm font-sans tracking-[0.2em] uppercase mb-6"
          >
            Wear &amp; Ward
          </motion.p>

          {/* Main tagline */}
          <motion.h2
            id="brand-statement-heading"
            variants={itemVariants}
            className="font-serif text-4xl md:text-6xl lg:text-7xl text-brand-secondary leading-tight mb-8"
          >
            Stay Rooted.
            <br />
            <span className="italic">Wear with Purpose.</span>
          </motion.h2>

          {/* Supporting copy */}
          <motion.p
            variants={itemVariants}
            className="text-brand-secondary/80 text-lg md:text-xl font-sans max-w-2xl mx-auto leading-relaxed mb-10"
          >
            Premium oversized streetwear engineered for the Indian climate.
            Breathable. Minimal. Intentional.
          </motion.p>

          {/* CTA */}
          <motion.div variants={itemVariants}>
            <Link
              href="/collection"
              className="inline-block btn-primary text-base px-8 py-4 min-h-[44px]"
              aria-label="Explore the Wear & Ward collection"
            >
              Explore Collection
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
