'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useCartStore } from '@/stores/useCartStore';
import { useUIStore } from '@/stores/useUIStore';
import { useHydration } from '@/hooks/useHydration';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/collection', label: 'Collection' },
  { href: '/about', label: 'About' },
];

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState<boolean>(false);
  const itemCount = useCartStore((state) => state.itemCount);
  const isMobileMenuOpen = useUIStore((state) => state.isMobileMenuOpen);
  const toggleMobileMenu = useUIStore((state) => state.toggleMobileMenu);
  const isHydrated = useHydration();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    // Run once on mount to handle initial scroll position
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled ? 'bg-brand-primary shadow-soft' : 'bg-transparent'
        }`}
        role="navigation"
        aria-label="Main navigation"
      >
        <div className="container-brand">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <Link
              href="/"
              className="font-serif text-xl md:text-2xl text-white tracking-wide hover:opacity-80 transition-opacity duration-300"
              aria-label="Wear & Ward — Home"
            >
              W&amp;W
            </Link>

            {/* Desktop nav links */}
            <ul className="hidden md:flex items-center gap-8" role="list">
              {navLinks.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="font-sans text-xs uppercase tracking-widest text-white hover:text-brand-secondary transition-colors duration-300"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Right side: Cart + Hamburger */}
            <div className="flex items-center gap-4">
              {/* Cart icon */}
              <Link
                href="/cart"
                className="relative flex items-center justify-center text-white hover:text-brand-secondary transition-colors duration-300"
                aria-label={
                  isHydrated && itemCount > 0
                    ? `Cart, ${itemCount} item${itemCount === 1 ? '' : 's'}`
                    : 'Cart'
                }
              >
                {/* Shopping bag SVG */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <path d="M16 10a4 4 0 0 1-8 0" />
                </svg>

                {/* Cart badge — only after hydration and when items exist */}
                {isHydrated && itemCount > 0 && (
                  <span
                    className="absolute -top-2 -right-2 flex items-center justify-center w-5 h-5 min-w-0 rounded-full bg-brand-secondary text-brand-primary text-[10px] font-semibold leading-none"
                    aria-hidden="true"
                  >
                    {itemCount > 99 ? '99+' : itemCount}
                  </span>
                )}
              </Link>

              {/* Hamburger button — mobile only */}
              <button
                className="flex md:hidden items-center justify-center text-white hover:text-brand-secondary transition-colors duration-300"
                onClick={toggleMobileMenu}
                aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={isMobileMenuOpen}
                aria-controls="mobile-menu"
              >
                {isMobileMenuOpen ? (
                  /* X icon */
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                ) : (
                  /* Hamburger icon */
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <line x1="3" y1="12" x2="21" y2="12" />
                    <line x1="3" y1="18" x2="21" y2="18" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile menu — full-width dropdown below navbar */}
      {isMobileMenuOpen && (
        <div
          id="mobile-menu"
          className="fixed top-16 left-0 right-0 z-40 bg-brand-primary shadow-soft md:hidden"
          role="dialog"
          aria-label="Mobile navigation menu"
        >
          <nav aria-label="Mobile navigation">
            <ul className="flex flex-col py-4" role="list">
              {navLinks.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="block px-6 py-4 font-sans text-xs uppercase tracking-widest text-white hover:text-brand-secondary hover:bg-white/5 transition-colors duration-300"
                    onClick={toggleMobileMenu}
                  >
                    {label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/cart"
                  className="block px-6 py-4 font-sans text-xs uppercase tracking-widest text-white hover:text-brand-secondary hover:bg-white/5 transition-colors duration-300"
                  onClick={toggleMobileMenu}
                >
                  Cart
                  {isHydrated && itemCount > 0 && (
                    <span className="ml-2 inline-flex items-center justify-center w-5 h-5 rounded-full bg-brand-secondary text-brand-primary text-[10px] font-semibold">
                      {itemCount > 99 ? '99+' : itemCount}
                    </span>
                  )}
                </Link>
              </li>
              <li>
                <Link
                  href="/checkout"
                  className="block px-6 py-4 font-sans text-xs uppercase tracking-widest text-white hover:text-brand-secondary hover:bg-white/5 transition-colors duration-300"
                  onClick={toggleMobileMenu}
                >
                  Checkout
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      )}
    </>
  );
}
