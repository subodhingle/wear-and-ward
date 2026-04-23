import Link from 'next/link';
import NewsletterForm from './NewsletterForm';

const footerLinks = [
  { href: '/about', label: 'About' },
  { href: '/collection', label: 'Collection' },
  { href: '/journal', label: 'Journal' },
  { href: '/contact', label: 'Contact' },
];

const socialLinks = [
  {
    label: 'Instagram',
    href: 'https://instagram.com',
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    label: 'Twitter / X',
    href: 'https://twitter.com',
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    label: 'Facebook',
    href: 'https://facebook.com',
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97h-1.513c-1.491 0-1.956.93-1.956 1.886v2.267h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" />
      </svg>
    ),
  },
];

export default function Footer() {
  return (
    <footer className="bg-brand-primary" aria-label="Site footer">
      <div className="container-brand py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 md:gap-8">
          {/* Column 1: Brand */}
          <div>
            <Link
              href="/"
              className="font-serif text-2xl text-brand-secondary tracking-wide hover:opacity-80 transition-opacity duration-300 inline-block mb-4"
              aria-label="Wear & Ward — Home"
            >
              W&amp;W
            </Link>
            <p className="text-white/70 text-sm leading-relaxed">
              Premium streetwear designed for the urban Indian climate. Crafted
              with intention, worn with purpose.
            </p>
          </div>

          {/* Column 2: Navigate */}
          <div>
            <h3 className="text-brand-secondary font-sans text-xs uppercase tracking-widest mb-4">
              Navigate
            </h3>
            <ul className="space-y-3" role="list">
              {footerLinks.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-white/70 text-sm hover:text-brand-secondary transition-colors duration-300"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Connect */}
          <div>
            <h3 className="text-brand-secondary font-sans text-xs uppercase tracking-widest mb-4">
              Connect
            </h3>
            <ul className="space-y-3" role="list">
              {socialLinks.map(({ label, href, icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 text-white/70 text-sm hover:text-brand-secondary transition-colors duration-300"
                    aria-label={`${label} (opens in new tab)`}
                  >
                    {icon}
                    <span>{label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Newsletter */}
          <div>
            <h3 className="text-brand-secondary font-sans text-xs uppercase tracking-widest mb-4">
              Stay in the Loop
            </h3>
            <p className="text-white/70 text-sm mb-4">
              New drops, stories, and seasonal edits — straight to your inbox.
            </p>
            <NewsletterForm />
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-8 border-t border-white/10">
          <p className="text-white/70 text-sm text-center">
            © 2024 Wear &amp; Ward. Stay Rooted. Wear with Purpose.
          </p>
        </div>
      </div>
    </footer>
  );
}
