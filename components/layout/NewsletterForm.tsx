'use client';

import { useState } from 'react';

export default function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (email.trim()) {
      setSubmitted(true);
    }
  };

  if (submitted) {
    return (
      <p className="text-brand-secondary text-sm font-medium">
        Thank you! You&apos;re on the list.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      <input
        id="newsletter-email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="your@email.com"
        required
        className="bg-white/10 border border-white/20 text-white placeholder:text-white/50 rounded-sm px-4 py-2 w-full text-sm"
        aria-label="Email address for newsletter"
      />
      <button
        type="submit"
        className="bg-brand-secondary text-brand-primary font-medium text-sm px-4 py-2 rounded-sm hover:opacity-90 transition-opacity mt-2 w-full"
      >
        Subscribe
      </button>
    </form>
  );
}
