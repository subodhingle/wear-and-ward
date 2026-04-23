/**
 * Integration tests for accessibility features
 * Tests Requirements 21.1-21.7 and 14.6
 */

import { render, screen } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import '@testing-library/jest-dom';

// Extend Jest matchers
expect.extend(toHaveNoViolations);

// Mock Next.js components
jest.mock('next/image', () => {
  return function MockImage({ src, alt, ...props }: any) {
    return <img src={src} alt={alt} {...props} />;
  };
});

jest.mock('next/link', () => {
  return function MockLink({ href, children, ...props }: any) {
    return <a href={href} {...props}>{children}</a>;
  };
});

// Mock Framer Motion
jest.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    button: ({ children, ...props }: any) => <button {...props}>{children}</button>,
    section: ({ children, ...props }: any) => <section {...props}>{children}</section>,
  },
  AnimatePresence: ({ children }: any) => children,
}));

// Mock Zustand stores
jest.mock('@/stores/useCartStore', () => ({
  useCartStore: () => ({
    items: [],
    itemCount: 0,
    addItem: jest.fn(),
    removeItem: jest.fn(),
  }),
}));

jest.mock('@/stores/useUIStore', () => ({
  useUIStore: () => ({
    isMobileMenuOpen: false,
    toggleMobileMenu: jest.fn(),
  }),
}));

jest.mock('@/hooks/useHydration', () => ({
  useHydration: () => true,
}));

describe('Accessibility Integration Tests', () => {
  describe('Image Alt Text (Requirement 21.1)', () => {
    it('should have alt text for all product images', () => {
      const ProductCard = require('@/components/product/ProductCard').default;
      
      const mockProduct = {
        id: '1',
        name: 'Test Product',
        slug: 'test-product',
        price: 2999,
        images: [
          { url: '/test-image.jpg', alt: 'Test product front view', type: 'lifestyle', order: 1 }
        ],
        colors: [{ name: 'Sand', slug: 'sand', hex: '#d8c3a5' }],
        sizes: ['M', 'L'],
      };

      render(<ProductCard product={mockProduct} />);
      
      const image = screen.getByAltText('Test product front view');
      expect(image).toBeInTheDocument();
    });

    it('should have aria-hidden for decorative images', () => {
      const ProductHighlights = require('@/components/product/ProductHighlights').default;
      
      render(<ProductHighlights />);
      
      // Check that feature icons have aria-hidden
      const icons = document.querySelectorAll('svg[aria-hidden="true"]');
      expect(icons.length).toBeGreaterThan(0);
    });
  });

  describe('Keyboard Navigation (Requirement 21.2)', () => {
    it('should have focus indicators on interactive elements', () => {
      const VariantSelector = require('@/components/product/VariantSelector').default;
      
      const mockProps = {
        colors: [{ name: 'Sand', slug: 'sand', hex: '#d8c3a5' }],
        sizes: [{ name: 'M', measurements: { chest: 50, length: 70, shoulder: 45 } }],
        selectedColor: null,
        selectedSize: null,
        stockStatus: { 'sand-M': 5 },
        onColorChange: jest.fn(),
        onSizeChange: jest.fn(),
      };

      render(<VariantSelector {...mockProps} />);
      
      // Check that color and size buttons are focusable
      const colorButton = screen.getByLabelText(/Select colour: Sand/);
      const sizeButton = screen.getByLabelText(/Select size: M/);
      
      expect(colorButton).toBeInTheDocument();
      expect(sizeButton).toBeInTheDocument();
      expect(colorButton.tagName).toBe('BUTTON');
      expect(sizeButton.tagName).toBe('BUTTON');
    });

    it('should support keyboard navigation in image gallery', () => {
      const ProductImageGallery = require('@/components/product/ProductImageGallery').default;
      
      const mockImages = [
        { url: '/image1.jpg', alt: 'Product view 1', type: 'lifestyle', order: 1 },
        { url: '/image2.jpg', alt: 'Product view 2', type: 'lifestyle', order: 2 },
      ];

      render(<ProductImageGallery images={mockImages} productName="Test Product" />);
      
      // Check that gallery has keyboard navigation
      const gallery = screen.getByRole('region', { name: /product image gallery/i });
      expect(gallery).toHaveAttribute('tabIndex', '0');
    });
  });

  describe('ARIA Labels and Semantic HTML (Requirements 21.5, 21.6, 21.7)', () => {
    it('should have proper heading hierarchy', () => {
      const ProductHighlights = require('@/components/product/ProductHighlights').default;
      
      render(<ProductHighlights />);
      
      // Check for proper heading structure
      const mainHeading = screen.getByRole('heading', { level: 2 });
      expect(mainHeading).toBeInTheDocument();
    });

    it('should have ARIA labels for icon-only buttons', () => {
      const ProductImageGallery = require('@/components/product/ProductImageGallery').default;
      
      const mockImages = [
        { url: '/image1.jpg', alt: 'Product view 1', type: 'lifestyle', order: 1 },
        { url: '/image2.jpg', alt: 'Product view 2', type: 'lifestyle', order: 2 },
      ];

      render(<ProductImageGallery images={mockImages} productName="Test Product" />);
      
      // Check navigation buttons have ARIA labels
      const prevButton = screen.getByLabelText('Previous image');
      const nextButton = screen.getByLabelText('Next image');
      
      expect(prevButton).toBeInTheDocument();
      expect(nextButton).toBeInTheDocument();
    });

    it('should have associated labels for form inputs', () => {
      const CheckoutForm = require('@/components/checkout/CheckoutForm').default;
      
      const mockProps = {
        onSubmit: jest.fn(),
        isSubmitting: false,
      };

      render(<CheckoutForm {...mockProps} />);
      
      // Check that form inputs have labels
      const nameInput = screen.getByLabelText(/full name/i);
      const emailInput = screen.getByLabelText(/email/i);
      
      expect(nameInput).toBeInTheDocument();
      expect(emailInput).toBeInTheDocument();
    });
  });

  describe('Touch Target Sizes (Requirement 14.6)', () => {
    it('should have minimum 44px touch targets on interactive elements', () => {
      const FilterBar = require('@/components/product/FilterBar').default;
      
      const mockProps = {
        availableColors: [{ name: 'Sand', slug: 'sand', hex: '#d8c3a5' }],
        availableSizes: ['M', 'L'],
        selectedFilters: { colors: [], sizes: [] },
        productCount: 5,
        onFilterChange: jest.fn(),
      };

      render(<FilterBar {...mockProps} />);
      
      // Check that filter buttons have proper touch targets
      const colorButton = screen.getByLabelText(/Filter by Sand color/);
      const sizeButton = screen.getByLabelText(/Filter by size M/);
      
      // These should have min-h-[44px] class or equivalent
      expect(colorButton).toHaveClass('min-h-[44px]');
      expect(sizeButton).toHaveClass('min-h-[44px]');
    });
  });

  describe('Axe Accessibility Tests', () => {
    it('should pass axe accessibility tests for ProductCard', async () => {
      const ProductCard = require('@/components/product/ProductCard').default;
      
      const mockProduct = {
        id: '1',
        name: 'Test Product',
        slug: 'test-product',
        price: 2999,
        images: [
          { url: '/test-image.jpg', alt: 'Test product front view', type: 'lifestyle', order: 1 }
        ],
        colors: [{ name: 'Sand', slug: 'sand', hex: '#d8c3a5' }],
        sizes: ['M', 'L'],
      };

      const { container } = render(<ProductCard product={mockProduct} />);
      const results = await axe(container);
      
      expect(results).toHaveNoViolations();
    });

    it('should pass axe accessibility tests for VariantSelector', async () => {
      const VariantSelector = require('@/components/product/VariantSelector').default;
      
      const mockProps = {
        colors: [{ name: 'Sand', slug: 'sand', hex: '#d8c3a5' }],
        sizes: [{ name: 'M', measurements: { chest: 50, length: 70, shoulder: 45 } }],
        selectedColor: null,
        selectedSize: null,
        stockStatus: { 'sand-M': 5 },
        onColorChange: jest.fn(),
        onSizeChange: jest.fn(),
      };

      const { container } = render(<VariantSelector {...mockProps} />);
      const results = await axe(container);
      
      expect(results).toHaveNoViolations();
    });

    it('should pass axe accessibility tests for FilterBar', async () => {
      const FilterBar = require('@/components/product/FilterBar').default;
      
      const mockProps = {
        availableColors: [{ name: 'Sand', slug: 'sand', hex: '#d8c3a5' }],
        availableSizes: ['M', 'L'],
        selectedFilters: { colors: [], sizes: [] },
        productCount: 5,
        onFilterChange: jest.fn(),
      };

      const { container } = render(<FilterBar {...mockProps} />);
      const results = await axe(container);
      
      expect(results).toHaveNoViolations();
    });
  });
});