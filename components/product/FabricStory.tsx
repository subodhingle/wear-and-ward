/**
 * FabricStory — Server Component describing the cotton-tencel blend.
 *
 * Requirements: 25.1, 25.2, 25.3, 25.4, 25.5
 *
 * - Heading: "The Fabric Story"
 * - Cotton-Tencel blend composition
 * - Benefits: breathability, moisture wicking, softness
 * - Care instructions
 * - Visual texture representation via CSS gradient
 */

const FABRIC_BENEFITS = [
  {
    label: 'Breathability',
    description:
      'Tencel fibres are naturally hollow, allowing air to flow freely and regulate body temperature.',
  },
  {
    label: 'Moisture Wicking',
    description:
      'The blend absorbs moisture 50% more efficiently than pure cotton, keeping you dry all day.',
  },
  {
    label: 'Softness',
    description:
      'Bio-wash finishing smooths the fibre surface for a cloud-like feel that only gets better with wear.',
  },
];

const CARE_INSTRUCTIONS = [
  'Machine wash cold',
  'Tumble dry low',
  'Do not bleach',
  'Iron on low heat',
];

export default function FabricStory() {
  return (
    <section
      className="section-padding bg-white"
      aria-labelledby="fabric-story-heading"
    >
      <div className="container-brand">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Left: Text content */}
          <div>
            {/* Eyebrow */}
            <p className="text-brand-primary/60 text-sm font-sans tracking-[0.2em] uppercase mb-4">
              Material
            </p>

            {/* Heading */}
            <h2
              id="fabric-story-heading"
              className="font-serif text-3xl md:text-5xl text-brand-primary mb-6"
            >
              The Fabric Story
            </h2>

            {/* Composition */}
            <div className="mb-8">
              <p className="font-sans text-lg text-brand-accent mb-2">
                <span className="font-semibold">60% Cotton</span>
                {' '}·{' '}
                <span className="font-semibold">40% Tencel™</span>
              </p>
              <p className="font-sans text-base text-brand-accent/70 leading-relaxed">
                A thoughtfully engineered blend that combines the familiar
                comfort of cotton with the performance properties of Tencel™
                lyocell — sustainably sourced from wood pulp.
              </p>
            </div>

            {/* Benefits */}
            <div className="space-y-5 mb-10">
              {FABRIC_BENEFITS.map((benefit) => (
                <div key={benefit.label} className="flex gap-4">
                  {/* Dot indicator */}
                  <div
                    className="mt-1.5 w-2 h-2 rounded-full bg-brand-primary flex-shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-sans font-semibold text-brand-primary text-sm mb-0.5">
                      {benefit.label}
                    </p>
                    <p className="font-sans text-sm text-brand-accent/70 leading-relaxed">
                      {benefit.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Care instructions */}
            <div className="border-t border-brand-primary/10 pt-8">
              <p className="font-sans text-xs font-semibold text-brand-primary/60 tracking-[0.15em] uppercase mb-4">
                Care Instructions
              </p>
              <ul className="grid grid-cols-2 gap-2" aria-label="Care instructions">
                {CARE_INSTRUCTIONS.map((instruction) => (
                  <li
                    key={instruction}
                    className="flex items-center gap-2 font-sans text-sm text-brand-accent/80"
                  >
                    {/* Small check icon */}
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 14 14"
                      fill="none"
                      aria-hidden="true"
                      className="flex-shrink-0 text-brand-primary"
                    >
                      <path
                        d="M2.5 7L5.5 10L11.5 4"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    {instruction}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right: Visual texture representation */}
          <div
            className="relative rounded-sm overflow-hidden"
            style={{ aspectRatio: '4 / 5' }}
            aria-hidden="true"
          >
            {/* Fabric texture simulation via layered CSS gradients */}
            <div
              className="absolute inset-0"
              style={{
                background: `
                  repeating-linear-gradient(
                    0deg,
                    transparent,
                    transparent 2px,
                    rgba(15, 47, 35, 0.04) 2px,
                    rgba(15, 47, 35, 0.04) 4px
                  ),
                  repeating-linear-gradient(
                    90deg,
                    transparent,
                    transparent 2px,
                    rgba(15, 47, 35, 0.04) 2px,
                    rgba(15, 47, 35, 0.04) 4px
                  ),
                  linear-gradient(
                    135deg,
                    #d8c3a5 0%,
                    #c9b090 30%,
                    #b89d7a 60%,
                    #d8c3a5 100%
                  )
                `,
              }}
            />

            {/* Woven texture overlay */}
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 4 4' xmlns='http://www.w3.org/2000/svg'%3E%3Crect x='0' y='0' width='2' height='2' fill='%230f2f23' opacity='0.3'/%3E%3Crect x='2' y='2' width='2' height='2' fill='%230f2f23' opacity='0.3'/%3E%3C/svg%3E\")",
                backgroundSize: '8px 8px',
              }}
            />

            {/* Composition label overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-brand-primary/80 to-transparent">
              <p className="font-serif text-2xl text-brand-secondary mb-1">
                60% Cotton · 40% Tencel™
              </p>
              <p className="font-sans text-sm text-brand-secondary/70">
                Sustainably sourced. Consciously crafted.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export { FABRIC_BENEFITS, CARE_INSTRUCTIONS };
