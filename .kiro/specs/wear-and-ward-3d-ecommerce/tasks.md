# Implementation Plan: Wear & Ward 3D E-commerce Website

## Overview

This implementation plan breaks down the Wear & Ward 3D E-commerce Website into discrete, actionable coding tasks. The approach follows a progressive enhancement strategy: establish the foundational Next.js structure, implement core e-commerce functionality, integrate 3D visualization, add animations and polish, and finally optimize for performance.

The implementation uses Next.js 14 with App Router, React Three Fiber for 3D rendering, Zustand for state management, Tailwind CSS for styling, and Framer Motion for animations.

## Tasks

- [x] 1. Initialize Next.js project and configure development environment
  - Create Next.js 14 project with App Router and TypeScript
  - Install core dependencies: React Three Fiber, Drei, Zustand, Tailwind CSS, Framer Motion
  - Configure Tailwind with custom brand colors and typography
  - Set up ESLint and Prettier for code quality
  - Create project folder structure: `/app`, `/components`, `/lib`, `/stores`, `/types`, `/public`
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8_

- [x] 2. Define TypeScript interfaces and data models
  - [x] 2.1 Create type definitions for Product, Cart, Order, and Configuration schemas
    - Define `Product`, `ProductImage`, `Model3D`, `Color`, `Size`, `ProductVariant`, `Feature` interfaces
    - Define `Cart`, `CartItem` interfaces
    - Define `Order`, `OrderItem`, `Address` interfaces
    - Define `ProductConfig`, `ProductConfigItem`, `VariantConfig` interfaces
    - _Requirements: 19.1, 19.2, 19.3, 32.4_
  
  - [x] 2.2 Write property test for Product schema validation
    - **Property 1: Round-trip consistency for Product serialization**
    - **Validates: Requirements 32.5**
    - Generate random valid Product objects, serialize to JSON, parse back, verify equality
  
  - [x] 2.3 Create JSON schema validation utilities
    - Implement Zod schemas for Product, Cart, Order validation
    - Create validation functions that return descriptive error messages
    - _Requirements: 33.1, 33.2, 33.3, 33.4, 33.5_

- [x] 3. Implement Zustand state management stores
  - [x] 3.1 Create cart store with persistence
    - Implement `useCartStore` with actions: addItem, removeItem, updateQuantity, clearCart
    - Add computed properties: itemCount, subtotal, total
    - Configure localStorage persistence with Zustand persist middleware
    - _Requirements: 8.1, 8.6, 8.7, 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 9.7, 16.1, 16.4, 16.5, 16.6_
  
  - [x] 3.2 Write unit tests for cart store operations
    - Test adding items, removing items, updating quantities
    - Test computed properties (itemCount, subtotal, total)
    - Test duplicate item handling (quantity increment)
    - _Requirements: 8.1, 8.7, 9.2, 9.3, 9.4_
  
  - [x] 3.3 Create UI store for modal and loading states
    - Implement `useUIStore` with states: isQuickViewOpen, isMobileMenuOpen, isPageLoading, is3DLoading, isCheckoutProcessing
    - Add toast notification system with auto-dismiss
    - _Requirements: 16.3, 27.1, 27.2, 27.3, 27.4, 27.5_
  
  - [x] 3.4 Create product store for variant selection and filters
    - Implement `useProductStore` with states: selectedColor, selectedSize, filters
    - Add actions: setSelectedColor, setSelectedSize, setFilters, clearFilters
    - _Requirements: 5.3, 5.4, 5.5, 7.3, 7.4, 16.2_

- [x] 4. Build root layout and global navigation components
  - [x] 4.1 Create root layout with font configuration
    - Set up Inter (sans-serif) and Playfair Display (serif) fonts
    - Configure global CSS with Tailwind directives
    - Add brand color CSS variables
    - _Requirements: 2.3, 2.4_
  
  - [x] 4.2 Implement Navbar component with scroll behavior
    - Create navigation links: Landing, Collection, About, Cart, Checkout
    - Implement transparent-to-solid background transition on scroll (>100px)
    - Add cart icon with item count badge
    - Implement mobile hamburger menu
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 8.3_
  
  - [x] 4.3 Create Footer component
    - Add footer links: About, Collection, Journal, Contact
    - Add social media links
    - Add copyright and brand tagline
    - Add newsletter signup form
    - Style with responsive layout (4 columns desktop, 1 column mobile)
    - _Requirements: 28.1, 28.2, 28.3, 28.4, 28.5, 28.6_
  
  - [x] 4.4 Write unit tests for Navbar scroll behavior
    - Test scroll event listener and background transition
    - Test cart badge visibility and count display
    - _Requirements: 3.2, 3.3_

- [x] 5. Checkpoint - Verify project structure and navigation
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Create product data configuration and loading utilities
  - [x] 6.1 Create sample product configuration JSON file
    - Define 3 products with variants (Sand, Moss, Carbon colors; S, M, L, XL sizes)
    - Include product images, 3D model URLs, features, descriptions
    - _Requirements: 19.1, 19.2, 19.3_
  
  - [x] 6.2 Implement product data loading and parsing functions
    - Create `loadProducts()` function to fetch and parse product JSON
    - Add error handling for invalid JSON and missing fields
    - Implement validation using Zod schemas
    - _Requirements: 32.1, 32.2, 32.3, 33.1, 33.2, 33.3_
  
  - [x] 6.3 Write property test for JSON parsing round-trip
    - **Property 1: Round-trip consistency**
    - **Validates: Requirements 32.5**
    - Serialize Product → JSON → Parse → Serialize, verify output matches input

- [x] 7. Build landing page with hero section
  - [x] 7.1 Create landing page route and layout
    - Set up `/app/page.tsx` as Server Component
    - Structure page sections: Hero, Brand Statement, Color Showcase, Product Highlights, Fabric Story
    - _Requirements: 1.1, 1.3_
  
  - [x] 7.2 Implement Hero3D component with 3D model viewer
    - Set up React Three Fiber Canvas with camera and lighting
    - Load GLB model with Draco compression using useGLTF hook
    - Implement mouse-follow rotation on desktop
    - Add HDR environment lighting
    - Display loading progress indicator
    - Add fallback static image for mobile devices
    - _Requirements: 1.1, 1.2, 1.4, 1.5, 6.1, 6.6_
  
  - [x] 7.3 Create BrandStatement component with fade-in animation
    - Display tagline "Stay Rooted. Wear with Purpose."
    - Implement fade-in animation using Framer Motion
    - _Requirements: 1.3, 11.1, 11.2_
  
  - [x] 7.4 Build ColorShowcase section
    - Create ColorCard components for Sand, Moss, Carbon
    - Implement 3D tilt effect on hover (desktop)
    - Add click navigation to filtered collection page
    - _Requirements: 24.1, 24.2, 24.3, 24.4_
  
  - [x] 7.5 Create ProductHighlights section
    - Display feature cards: Cooling Comfort, Breathable, Moisture Wicking, Bio-washed Softness
    - Add icons and descriptive text
    - Implement scale animation on hover
    - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5_
  
  - [x] 7.6 Build FabricStory section
    - Display fabric composition and benefits
    - Add texture visuals and care instructions
    - _Requirements: 25.1, 25.2, 25.3, 25.4, 25.5_
  
  - [x] 7.7 Write integration test for landing page rendering
    - Test all sections render correctly
    - Test 3D model loading and fallback behavior
    - _Requirements: 1.1, 1.5_

- [x] 8. Implement collection page with product grid and filtering
  - [x] 8.1 Create collection page route
    - Set up `/app/collection/page.tsx`
    - Fetch and display all products in responsive grid
    - _Requirements: 4.1, 4.6_
  
  - [x] 8.2 Build ProductCard component
    - Display product image, name, price, color swatches
    - Implement 3D tilt effect on hover (desktop)
    - Add scale animation on hover (103%)
    - Implement lazy loading for images
    - Add click navigation to product detail page
    - _Requirements: 4.2, 4.3, 4.4, 4.5, 4.7_
  
  - [x] 8.3 Create FilterBar component
    - Add color filter options (Sand, Moss, Carbon)
    - Add size filter options (S, M, L, XL)
    - Display matching product count
    - Implement multi-select filter logic (AND)
    - Add "Clear Filters" button
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7_
  
  - [x] 8.4 Implement product filtering logic
    - Filter products by selected colors and sizes
    - Update URL params with filter state
    - Display "No products found" message when no matches
    - _Requirements: 5.3, 5.4, 5.5, 5.7_
  
  - [x] 8.5 Write unit tests for filter logic
    - Test single filter, multiple filters, no matches
    - Test filter state persistence in URL
    - _Requirements: 5.3, 5.4, 5.5_

- [x] 9. Checkpoint - Verify collection page and filtering
  - Ensure all tests pass, ask the user if questions arise.

- [x] 10. Build product detail page with 3D viewer
  - [x] 10.1 Create product detail page route
    - Set up `/app/product/[id]/page.tsx` with dynamic routing
    - Fetch product data based on slug/ID
    - Structure page layout: 3D Viewer, Image Gallery, Product Info, Variant Selector
    - _Requirements: 6.1, 6.9_
  
  - [x] 10.2 Implement ProductViewer3D component
    - Set up React Three Fiber Canvas with OrbitControls
    - Load product 3D model with progress indicator
    - Implement drag-to-rotate gesture (360° horizontal, 90° vertical)
    - Implement pinch/scroll-to-zoom (50%-200%)
    - Add idle rotation animation (5°/second)
    - Update material color on variant change
    - Display fallback image on load failure
    - Optimize for mobile with reduced polygon models
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7, 6.8, 6.9_
  
  - [x] 10.3 Create ProductImageGallery component
    - Display main image with thumbnail strip
    - Implement thumbnail click to change main image
    - Add swipe gestures for mobile
    - Add navigation arrows for desktop
    - _Requirements: 23.1, 23.2, 23.3, 23.4, 23.5, 23.6_
  
  - [x] 10.4 Build VariantSelector component
    - Display color swatches for available colors
    - Display size buttons for available sizes
    - Highlight selected color and size
    - Disable out-of-stock variants
    - Display "Out of Stock" label
    - Show "Please select a size" prompt when no size selected
    - Update Product Viewer when color changes
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7_
  
  - [x] 10.5 Create AddToCartButton component
    - Implement "Add to Cart" button with loading state
    - Validate variant selection before adding
    - Display error message if no size selected
    - Disable button for out-of-stock variants
    - Show confirmation animation on successful add
    - Update cart count in navbar
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_
  
  - [x] 10.6 Write integration test for product detail page
    - Test 3D model loading and interaction
    - Test variant selection and add-to-cart flow
    - Test error handling for out-of-stock items
    - _Requirements: 6.1, 6.9, 7.5, 8.1, 8.4_

- [x] 11. Implement shopping cart page
  - [x] 11.1 Create cart page route
    - Set up `/app/cart/page.tsx`
    - Display all cart items or empty state message
    - _Requirements: 9.1, 9.8_
  
  - [x] 11.2 Build CartItem component
    - Display item image, name, color, size, quantity, price
    - Add quantity increment/decrement buttons
    - Add remove button
    - Display line total (quantity × price)
    - Implement optimistic UI updates
    - Animate item removal
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.7_
  
  - [x] 11.3 Create CartSummary component
    - Display subtotal for all items
    - Display shipping cost (₹100 flat rate)
    - Display total price
    - Add "Proceed to Checkout" button
    - _Requirements: 9.6, 10.1_
  
  - [x] 11.4 Write unit tests for cart operations
    - Test quantity updates, item removal, total calculations
    - Test empty cart state
    - _Requirements: 9.2, 9.3, 9.4, 9.6, 9.8_

- [x] 12. Build checkout page with payment integration
  - [x] 12.1 Create checkout page route
    - Set up `/app/checkout/page.tsx`
    - Display order summary and checkout form
    - _Requirements: 10.1, 10.4_
  
  - [x] 12.2 Implement CheckoutForm component
    - Create form fields: name, email, phone, address (line1, line2, city, state, postal code)
    - Implement form validation using Zod
    - Display validation errors inline
    - Disable payment until form is valid
    - _Requirements: 10.2, 10.3, 21.6_
  
  - [x] 12.3 Create OrderSummary component
    - Display all cart items with quantities and prices
    - Display subtotal, shipping, and total
    - _Requirements: 10.4_
  
  - [x] 12.4 Integrate Stripe or Razorpay payment gateway
    - Set up payment provider SDK
    - Create PaymentSection component with payment elements
    - Implement payment submission handler
    - Handle payment success and failure states
    - Display loading overlay during payment processing
    - _Requirements: 10.5, 10.6, 10.7, 10.8, 22.2, 22.3_
  
  - [x] 12.5 Create order confirmation page
    - Set up `/app/order/confirmation/page.tsx`
    - Display order number and confirmation message
    - Display order details and shipping information
    - _Requirements: 10.7_
  
  - [x] 12.6 Write integration test for checkout flow
    - Test form validation, payment submission, order confirmation
    - Test error handling for payment failures
    - _Requirements: 10.2, 10.3, 10.6, 10.8_

- [x] 13. Checkpoint - Verify complete e-commerce flow
  - Ensure all tests pass, ask the user if questions arise.

- [x] 14. Implement scroll-based animations and transitions
  - [x] 14.1 Create ScrollReveal component
    - Implement fade-in animation on viewport entry
    - Add vertical translate animation (40px → 0)
    - Configure Intersection Observer with margin
    - _Requirements: 11.1, 11.2, 13.5_
  
  - [x] 14.2 Create ParallaxSection component
    - Implement parallax scrolling effect (50% scroll speed)
    - Apply to hero section background
    - _Requirements: 11.3_
  
  - [x] 14.3 Add stagger animations for lists
    - Create stagger container variants for Framer Motion
    - Apply to product grids and feature lists
    - _Requirements: 11.4_
  
  - [x] 14.4 Implement reduced motion support
    - Create useReducedMotion hook
    - Disable animations when user prefers reduced motion
    - _Requirements: 11.5_
  
  - [x] 14.5 Configure hardware-accelerated animations
    - Use CSS transforms for all animations
    - Optimize animation performance
    - _Requirements: 11.6_

- [x] 15. Add loading states and skeleton loaders
  - [x] 15.1 Create Skeleton loader components
    - Build ProductCardSkeleton, ProductViewerSkeleton, CartItemSkeleton
    - Match skeleton layout to actual component layout
    - _Requirements: 15.8, 27.1_
  
  - [x] 15.2 Implement loading progress for 3D models
    - Display spinner with percentage indicator
    - Use useProgress hook from Drei
    - _Requirements: 27.2_
  
  - [x] 15.3 Add loading states to interactive buttons
    - Show loading spinner on "Add to Cart" button during operation
    - Display "Processing your payment..." overlay during checkout
    - Disable buttons during loading
    - _Requirements: 27.3, 27.4, 27.5_

- [x] 16. Implement error handling and fallbacks
  - [x] 16.1 Create ErrorBoundary component
    - Catch React errors and display fallback UI
    - Log errors to console and analytics
    - Add "Refresh Page" button
    - _Requirements: 17.1, 17.6_
  
  - [x] 16.2 Add 3D model loading error handling
    - Display fallback product image on 3D load failure
    - Add "Try Again" button
    - _Requirements: 6.9, 17.2_
  
  - [x] 16.3 Implement API error handling
    - Create APIError class with status codes
    - Display user-friendly error messages
    - Add retry logic for network errors
    - _Requirements: 17.1, 17.3_
  
  - [x] 16.4 Add payment error handling
    - Handle specific payment errors (card declined, insufficient funds)
    - Display descriptive error messages
    - _Requirements: 10.8, 17.3_
  
  - [x] 16.5 Write unit tests for error handling
    - Test ErrorBoundary, API errors, payment errors
    - Test fallback UI rendering
    - _Requirements: 17.1, 17.2, 17.3_

- [x] 17. Optimize performance and implement lazy loading
  - [x] 17.1 Configure Next.js Image optimization
    - Use Next.js Image component for all product images
    - Configure image formats (AVIF, WebP)
    - Set responsive image sizes
    - _Requirements: 15.5_
  
  - [x] 17.2 Implement code splitting
    - Use dynamic imports for 3D components
    - Disable SSR for client-only 3D components
    - Split vendor bundles from application code
    - _Requirements: 15.6, 15.7_
  
  - [x] 17.3 Add lazy loading for 3D assets
    - Preload hero 3D model
    - Lazy load product detail 3D models
    - Use progressive loading (low-res → high-res)
    - _Requirements: 15.3, 6.1_
  
  - [x] 17.4 Implement lazy loading for product images
    - Lazy load images beyond first 6 products
    - Use Intersection Observer for viewport detection
    - _Requirements: 4.7, 15.4_
  
  - [x] 17.5 Optimize 3D rendering for mobile
    - Create use3DOptimization hook
    - Use lower polygon models on mobile
    - Reduce pixel ratio and shadow quality on mobile
    - _Requirements: 6.8_
  
  - [x] 17.6 Configure bundle optimization
    - Set up bundle analyzer
    - Optimize Three.js imports
    - Enable SWC minification and compression
    - _Requirements: 15.7_
  
  - [x] 17.7 Run Lighthouse performance audit
    - Test performance, accessibility, best practices scores
    - Verify performance score >85
    - Verify initial page load <3 seconds on 4G
    - _Requirements: 15.1, 15.2_

- [x] 18. Checkpoint - Verify performance optimizations
  - Ensure all tests pass, ask the user if questions arise.

- [x] 19. Implement accessibility features
  - [x] 19.1 Add alt text to all images
    - Provide descriptive alt text for product images
    - Add ARIA labels for decorative images
    - _Requirements: 21.1_
  
  - [x] 19.2 Ensure keyboard navigation
    - Make all interactive elements keyboard accessible
    - Add visible focus indicators
    - Test tab navigation flow
    - _Requirements: 21.2_
  
  - [x] 19.3 Verify color contrast ratios
    - Check body text contrast (4.5:1 minimum)
    - Check large text and UI components (3:1 minimum)
    - _Requirements: 21.3, 21.4_
  
  - [x] 19.4 Add ARIA labels and semantic HTML
    - Add ARIA labels for icon-only buttons
    - Use proper heading hierarchy (h1, h2, h3)
    - Ensure form inputs have associated labels
    - _Requirements: 21.5, 21.6, 21.7_
  
  - [x] 19.5 Ensure touch target sizes on mobile
    - Verify all interactive elements are minimum 44px
    - Test on actual mobile devices
    - _Requirements: 14.6_

- [ ] 20. Integrate analytics and tracking
  - [ ] 20.1 Set up Google Analytics
    - Install GA4 tracking code
    - Track page views automatically
    - _Requirements: 18.1_
  
  - [ ] 20.2 Implement e-commerce event tracking
    - Track "Add to Cart" events with product details
    - Track "Purchase Complete" events with order value
    - Track 3D viewer interactions (rotation, zoom)
    - Track filter usage on collection page
    - _Requirements: 18.2, 18.3, 18.4, 18.5_
  
  - [ ] 20.3 Set up conversion funnel tracking
    - Track user journey from landing to checkout completion
    - Identify drop-off points
    - _Requirements: 18.6_
  
  - [ ] 20.4 Implement Web Vitals reporting
    - Track Core Web Vitals (LCP, FID, CLS)
    - Send metrics to Google Analytics
    - Log 3D model load times
    - _Requirements: 15.1_

- [ ] 21. Implement email notifications
  - [ ] 21.1 Set up email service integration
    - Choose and configure email service provider (SendGrid, Mailgun, etc.)
    - Create branded email templates
    - _Requirements: 20.3, 20.4_
  
  - [ ] 21.2 Create order confirmation email
    - Include order number, items, shipping address, total price
    - Send within 1 minute of successful order
    - Implement retry logic (up to 3 attempts)
    - Log email delivery failures
    - _Requirements: 10.9, 20.1, 20.2, 20.5_

- [ ] 22. Implement security measures
  - [ ] 22.1 Configure HTTPS and security headers
    - Ensure all pages served over HTTPS
    - Set Content-Security-Policy header
    - Set X-Frame-Options header
    - _Requirements: 22.1, 22.6_
  
  - [ ] 22.2 Implement input sanitization
    - Sanitize all user inputs to prevent XSS attacks
    - Validate and escape form data
    - _Requirements: 22.4_
  
  - [ ] 22.3 Add CSRF protection
    - Implement CSRF tokens for form submissions
    - Validate tokens on server side
    - _Requirements: 22.5_

- [ ] 23. Add responsive design refinements
  - [ ] 23.1 Test and refine mobile layouts
    - Verify single-column layouts on mobile
    - Test sticky "Add to Cart" button on product detail page
    - Ensure minimum 16px font size on mobile
    - _Requirements: 14.2, 14.3, 14.5_
  
  - [ ] 23.2 Test touch gestures on mobile
    - Verify 3D viewer touch controls (drag, pinch, zoom)
    - Test image gallery swipe gestures
    - _Requirements: 14.4, 23.4_
  
  - [ ] 23.3 Test responsive breakpoints
    - Test at 320px, 768px, 1024px, 1440px
    - Verify grid layouts adjust correctly
    - _Requirements: 14.7_

- [ ] 24. Implement state hydration for SSR
  - [ ] 24.1 Create useHydration hook
    - Prevent hydration mismatch for persisted Zustand stores
    - Delay rendering of client-only content until hydrated
    - _Requirements: 16.5_
  
  - [ ] 24.2 Apply hydration fix to cart badge
    - Use useHydration hook in Navbar cart icon
    - Prevent flash of incorrect cart count
    - _Requirements: 3.3, 16.5_

- [ ] 25. Create About page with brand storytelling
  - [ ] 25.1 Create About page route
    - Set up `/app/about/page.tsx`
    - Display brand philosophy and values
    - _Requirements: 13.1, 13.2_
  
  - [ ] 25.2 Add visual storytelling elements
    - Use earth tone imagery and texture overlays
    - Display fabric sourcing and sustainability information
    - Implement scroll reveal animations
    - _Requirements: 13.3, 13.4, 13.5_

- [ ] 26. Implement Quick View modal (optional enhancement)
  - [ ] 26.1 Create QuickViewModal component
    - Display product details in modal overlay
    - Show product name, price, colors, 3D preview
    - Add "Add to Cart" button in modal
    - Implement close on outside click or Escape key
    - _Requirements: 26.1, 26.2, 26.3, 26.4_
  
  - [ ] 26.2 Add Quick View button to ProductCard
    - Display button on hover
    - Open modal on click
    - Provide link to full product detail page
    - _Requirements: 26.1, 26.5_

- [ ] 27. Final integration and end-to-end testing
  - [ ] 27.1 Write E2E test for complete purchase flow
    - Test navigation from landing → collection → product detail → cart → checkout → confirmation
    - Test 3D viewer interactions
    - Test variant selection and add-to-cart
    - Test form validation and payment submission
    - _Requirements: All core requirements_
  
  - [ ] 27.2 Write E2E test for 3D viewer interactions
    - Test model loading, rotation, zoom
    - Test color variant switching
    - Test fallback behavior
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.6, 6.9_
  
  - [ ] 27.3 Run full accessibility audit
    - Use axe-core or similar tool
    - Verify WCAG 2.1 AA compliance
    - Test with screen reader
    - _Requirements: 21.1, 21.2, 21.3, 21.4, 21.5, 21.6, 21.7_

- [ ] 28. Final checkpoint - Production readiness verification
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP delivery
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation and provide opportunities for user feedback
- Property tests validate universal correctness properties from the design document
- Unit tests validate specific examples and edge cases
- Integration and E2E tests verify complete user flows
- The implementation follows a progressive enhancement approach: foundation → core features → 3D integration → polish → optimization
- All 3D assets should be optimized before implementation (GLB with Draco compression, <2MB per model)
- Performance targets: Lighthouse score >85, initial load <3 seconds on 4G, 60 FPS on desktop
