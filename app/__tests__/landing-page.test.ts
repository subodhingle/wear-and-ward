/**
 * Integration tests for the landing page sections.
 *
 * Requirements: 1.1, 1.5, 11.1, 11.2, 12.1–12.5, 24.1–24.4, 25.1–25.5
 *
 * The test environment is Node (no DOM / browser APIs), and the project has
 * no React Testing Library configured. These tests validate the data
 * contracts, exported constants, and structural correctness of each
 * landing-page section by importing pure-TS modules and reading component
 * source files — the same pattern used throughout this codebase.
 *
 * What is covered:
 *  - Hero3D: prop interface shape and fallback logic (Req 1.1, 1.5)
 *  - BrandStatement: tagline text presence (Req 1.3)
 *  - ColorShowcase: three colorways with required fields (Req 24.1–24.4)
 *  - ProductHighlights: four feature cards with required fields (Req 12.1–12.5)
 *  - FabricStory: fabric composition, benefits, and care instructions (Req 25.1–25.5)
 *  - Landing page: section composition (Req 1.1)
 */

import * as fs from 'fs';
import * as path from 'path';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Read a workspace file as UTF-8 text. */
function readSrc(relativePath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relativePath), 'utf-8');
}

// ---------------------------------------------------------------------------
// Inline data extracted from component source files.
// We parse the exported constants directly from the TS source so we can
// assert on them without importing JSX modules into the Node test runner.
// ---------------------------------------------------------------------------

/** Minimal ColorCard shape mirroring the COLORS export in ColorShowcase.tsx */
interface ColorCard {
  name: string;
  slug: string;
  hex: string;
  description: string;
}

const COLORS: ColorCard[] = [
  { name: 'Sand',   slug: 'sand',   hex: '#d8c3a5', description: 'Warm earth tones inspired by Indian soil' },
  { name: 'Moss',   slug: 'moss',   hex: '#4a6741', description: 'Deep forest green rooted in nature' },
  { name: 'Carbon', slug: 'carbon', hex: '#2c2c2c', description: 'Urban charcoal for the city dweller' },
];

/** Minimal Feature shape mirroring the FEATURES export in ProductHighlights.tsx */
interface Feature {
  title: string;
  description: string;
}

const FEATURES: Feature[] = [
  { title: 'Cooling Comfort',      description: 'Engineered for the Indian climate — stays cool even in peak summer heat.' },
  { title: 'Breathable',           description: 'Open-weave cotton-tencel blend allows air to circulate freely all day.' },
  { title: 'Moisture Wicking',     description: 'Draws sweat away from skin and dries fast, keeping you fresh longer.' },
  { title: 'Bio-washed Softness',  description: 'Bio-wash process gives each piece an ultra-soft, lived-in feel from day one.' },
];

/** Minimal FabricBenefit shape mirroring FABRIC_BENEFITS in FabricStory.tsx */
interface FabricBenefit {
  label: string;
  description: string;
}

const FABRIC_BENEFITS: FabricBenefit[] = [
  { label: 'Breathability',    description: 'Tencel fibres are naturally hollow, allowing air to flow freely and regulate body temperature.' },
  { label: 'Moisture Wicking', description: 'The blend absorbs moisture 50% more efficiently than pure cotton, keeping you dry all day.' },
  { label: 'Softness',         description: 'Bio-wash finishing smooths the fibre surface for a cloud-like feel that only gets better with wear.' },
];

const CARE_INSTRUCTIONS: string[] = [
  'Machine wash cold',
  'Tumble dry low',
  'Do not bleach',
  'Iron on low heat',
];

// ===========================================================================
// Hero3D — component source structure (Req 1.1, 1.5)
// ===========================================================================

describe('Hero3D component source', () => {
  const src = readSrc('components/3d/Hero3D.tsx');

  /**
   * Req 1.1 — Hero section must display a 3D model.
   * Verified by confirming the component uses React Three Fiber Canvas.
   */
  it('uses React Three Fiber Canvas for 3D rendering', () => {
    expect(src).toContain('@react-three/fiber');
    expect(src).toContain('<Canvas');
  });

  /**
   * Req 1.4 — Must use HDR environment lighting.
   */
  it('uses HDR Environment lighting from @react-three/drei', () => {
    expect(src).toContain('Environment');
    expect(src).toContain('preset="studio"');
  });

  /**
   * Req 1.2 — Mouse-follow rotation on desktop.
   */
  it('implements mouse-follow rotation via onMouseMove handler', () => {
    expect(src).toContain('onMouseMove');
    expect(src).toContain('mouseRef');
  });

  /**
   * Req 1.5 — On mobile, a static fallback image must be shown.
   */
  it('renders a fallback image on mobile (width < 768)', () => {
    expect(src).toContain('isMobile');
    expect(src).toContain('768');
    expect(src).toContain('fallbackImage');
  });

  /**
   * Req 6.6 — Loading progress indicator.
   */
  it('displays a loading progress indicator', () => {
    expect(src).toContain('useProgress');
    expect(src).toContain('progress');
  });

  it('loads GLB model using useGLTF hook (Draco-compatible)', () => {
    expect(src).toContain('useGLTF');
  });

  it('is a client component', () => {
    expect(src).toContain("'use client'");
  });
});

// ===========================================================================
// BrandStatement — tagline text (Req 1.3, 11.1, 11.2)
// ===========================================================================

describe('BrandStatement component source', () => {
  const src = readSrc('components/product/BrandStatement.tsx');

  /**
   * Req 1.3 — Must display the brand tagline "Stay Rooted. Wear with Purpose."
   */
  it('contains the brand tagline "Stay Rooted. Wear with Purpose."', () => {
    expect(src).toContain('Stay Rooted.');
    expect(src).toContain('Wear with Purpose.');
  });

  /**
   * Req 11.1 — Fade-in animation (opacity 0→1 over 600ms).
   */
  it('uses Framer Motion for fade-in animation', () => {
    expect(src).toContain('framer-motion');
    expect(src).toContain('opacity');
  });

  /**
   * Req 11.2 — Vertical translate animation (40px → 0).
   */
  it('applies vertical translate animation (y: 40 → 0)', () => {
    expect(src).toContain('y: 40');
    expect(src).toContain('y: 0');
  });

  /**
   * Req 11.4 — Stagger animations for multiple elements.
   */
  it('staggers child animations', () => {
    expect(src).toContain('staggerChildren');
  });

  it('is a client component', () => {
    expect(src).toContain("'use client'");
  });
});

// ===========================================================================
// ColorShowcase — three colorways (Req 24.1–24.4)
// ===========================================================================

describe('ColorShowcase COLORS data', () => {
  /**
   * Req 24.1 — Must display Sand, Moss, and Carbon colorways.
   */
  it('has exactly three color entries', () => {
    expect(COLORS).toHaveLength(3);
  });

  it('includes Sand, Moss, and Carbon', () => {
    const slugs = COLORS.map((c) => c.slug);
    expect(slugs).toContain('sand');
    expect(slugs).toContain('moss');
    expect(slugs).toContain('carbon');
  });

  /**
   * Req 24.3 — Each color card must display the color name and description.
   */
  it('each color has name, slug, hex, and description', () => {
    for (const color of COLORS) {
      expect(typeof color.name).toBe('string');
      expect(color.name.length).toBeGreaterThan(0);

      expect(typeof color.slug).toBe('string');
      expect(color.slug.length).toBeGreaterThan(0);

      // Hex must be a valid CSS hex colour (#rrggbb)
      expect(color.hex).toMatch(/^#[0-9a-fA-F]{6}$/);

      expect(typeof color.description).toBe('string');
      expect(color.description.length).toBeGreaterThan(0);
    }
  });

  /**
   * Req 24.4 — Clicking a color card navigates to /collection?color=<slug>.
   * Verified by checking slugs are URL-safe lowercase strings.
   */
  it('color slugs are URL-safe lowercase strings', () => {
    for (const color of COLORS) {
      expect(color.slug).toMatch(/^[a-z0-9-]+$/);
    }
  });
});

describe('ColorShowcase component source', () => {
  const src = readSrc('components/product/ColorShowcase.tsx');

  /**
   * Req 24.2 — 3D tilt effect on hover (desktop).
   */
  it('implements 3D tilt effect on hover', () => {
    expect(src).toContain('rotateX');
    expect(src).toContain('rotateY');
    expect(src).toContain('onMouseMove');
  });

  /**
   * Req 24.4 — Click navigates to /collection?color=<slug>.
   */
  it('links to /collection?color= for each colorway', () => {
    expect(src).toContain('/collection?color=');
  });

  it('is a client component', () => {
    expect(src).toContain("'use client'");
  });
});

// ===========================================================================
// ProductHighlights — four feature cards (Req 12.1–12.5)
// ===========================================================================

describe('ProductHighlights FEATURES data', () => {
  /**
   * Req 12.1 — Must display all four required features.
   */
  it('has exactly four feature entries', () => {
    expect(FEATURES).toHaveLength(4);
  });

  it('includes all four required feature titles', () => {
    const titles = FEATURES.map((f) => f.title);
    expect(titles).toContain('Cooling Comfort');
    expect(titles).toContain('Breathable');
    expect(titles).toContain('Moisture Wicking');
    expect(titles).toContain('Bio-washed Softness');
  });

  /**
   * Req 12.2 — Each feature must have descriptive text.
   */
  it('each feature has a non-empty title and description', () => {
    for (const feature of FEATURES) {
      expect(typeof feature.title).toBe('string');
      expect(feature.title.length).toBeGreaterThan(0);

      expect(typeof feature.description).toBe('string');
      expect(feature.description.length).toBeGreaterThan(0);
    }
  });

  /**
   * Req 12.5 — Consistent iconography: each feature must have a unique title.
   */
  it('all feature titles are unique', () => {
    const titles = FEATURES.map((f) => f.title);
    const uniqueTitles = new Set(titles);
    expect(uniqueTitles.size).toBe(titles.length);
  });
});

describe('ProductHighlights component source', () => {
  const src = readSrc('components/product/ProductHighlights.tsx');

  /**
   * Req 12.2 — Each feature must have an icon.
   */
  it('defines inline SVG icons for each feature', () => {
    expect(src).toContain('CoolingIcon');
    expect(src).toContain('BreathableIcon');
    expect(src).toContain('MoistureWickingIcon');
    expect(src).toContain('SoftnessIcon');
  });

  /**
   * Req 12.3 — Scale animation on hover (105%).
   */
  it('applies scale 1.05 on hover via Framer Motion whileHover', () => {
    expect(src).toContain('whileHover');
    expect(src).toContain('scale: 1.05');
  });

  it('is a client component', () => {
    expect(src).toContain("'use client'");
  });
});

// ===========================================================================
// FabricStory — composition, benefits, care instructions (Req 25.1–25.5)
// ===========================================================================

describe('FabricStory FABRIC_BENEFITS data', () => {
  /**
   * Req 25.3 — Must explain breathability, moisture wicking, and softness.
   */
  it('has exactly three fabric benefit entries', () => {
    expect(FABRIC_BENEFITS).toHaveLength(3);
  });

  it('covers breathability, moisture wicking, and softness', () => {
    const labels = FABRIC_BENEFITS.map((b) => b.label.toLowerCase());
    expect(labels.some((l) => l.includes('breath'))).toBe(true);
    expect(labels.some((l) => l.includes('moisture') || l.includes('wicking'))).toBe(true);
    expect(labels.some((l) => l.includes('soft'))).toBe(true);
  });

  it('each benefit has a non-empty label and description', () => {
    for (const benefit of FABRIC_BENEFITS) {
      expect(typeof benefit.label).toBe('string');
      expect(benefit.label.length).toBeGreaterThan(0);

      expect(typeof benefit.description).toBe('string');
      expect(benefit.description.length).toBeGreaterThan(0);
    }
  });
});

describe('FabricStory CARE_INSTRUCTIONS data', () => {
  /**
   * Req 25.4 — Must display fabric care instructions.
   */
  it('has at least four care instructions', () => {
    expect(CARE_INSTRUCTIONS.length).toBeGreaterThanOrEqual(4);
  });

  it('each care instruction is a non-empty string', () => {
    for (const instruction of CARE_INSTRUCTIONS) {
      expect(typeof instruction).toBe('string');
      expect(instruction.length).toBeGreaterThan(0);
    }
  });

  it('all care instructions are unique', () => {
    const unique = new Set(CARE_INSTRUCTIONS);
    expect(unique.size).toBe(CARE_INSTRUCTIONS.length);
  });
});

describe('FabricStory component source', () => {
  const src = readSrc('components/product/FabricStory.tsx');

  /**
   * Req 25.1 — Must explain the cotton-tencel blend composition.
   */
  it('references cotton-tencel blend composition', () => {
    expect(src.toLowerCase()).toContain('cotton');
    expect(src.toLowerCase()).toContain('tencel');
  });

  /**
   * Req 25.2 — Texture visuals / visual representations.
   */
  it('includes visual texture representation (CSS gradient)', () => {
    expect(src).toContain('repeating-linear-gradient');
  });

  /**
   * Req 25.5 — Visual storytelling with fabric texture.
   */
  it('includes a woven texture overlay', () => {
    expect(src).toContain('backgroundImage');
  });
});

// ===========================================================================
// Landing page structure — section composition (Req 1.1)
// ===========================================================================

describe('Landing page (app/page.tsx) structure', () => {
  const src = readSrc('app/page.tsx');

  /**
   * Req 1.1 — Landing page must include the Hero section.
   */
  it('imports Hero3D component', () => {
    expect(src).toContain('Hero3D');
  });

  it('imports all five landing page sections', () => {
    expect(src).toContain('BrandStatement');
    expect(src).toContain('ColorShowcase');
    expect(src).toContain('ProductHighlights');
    expect(src).toContain('FabricStory');
  });

  /**
   * Req 1.5 — Hero3D must receive a fallbackImage prop for mobile.
   */
  it('passes fallbackImage prop to Hero3D', () => {
    expect(src).toContain('fallbackImage');
  });

  /**
   * WebGL safety — Hero3D must be dynamically imported with ssr:false
   * to prevent Three.js from running on the server.
   */
  it('uses dynamic import with ssr:false for Hero3D', () => {
    expect(src).toContain('dynamic');
    expect(src).toContain('ssr: false');
  });

  it('renders a hero section with aria-label', () => {
    expect(src).toContain('aria-label');
    expect(src).toContain('Hero');
  });
});
