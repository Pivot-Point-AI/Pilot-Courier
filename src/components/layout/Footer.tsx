'use client';
import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { formsApi } from '@/lib/api';
import { Phone, Mail } from 'lucide-react';
import { COMPANY, COMPANY_ADDRESS_LINE1, COMPANY_ADDRESS_LINE2, COMPANY_MAILTO } from '@/lib/company';

const footerLinks = {
  company: [
    { href: '/about', label: 'About Us' },
    { href: '/how-it-works', label: 'How It Works' },
    { href: '/faq', label: 'FAQ' },
    { href: '/contact', label: 'Contact' },
    { href: '/terms', label: 'Terms & Conditions' },
    { href: '/privacy', label: 'Privacy Policy' },
  ],
  support: [
    { href: '/track', label: 'Track Shipment' },
    { href: '/account/tickets', label: 'Submit a Ticket' },
    { href: '/contact', label: 'Contact Us' },
  ],
  services: [
    { href: '/services', label: 'Our Services' },
    { href: '/quote', label: 'Get an Instant Quote' },
    { href: '/booking', label: 'Rate & Ship' },
    { href: '/track', label: 'Track Shipment' },
    { href: '/how-it-works', label: 'How It Works' },
  ],
};

const FacebookIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="#6b7280">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);
const TwitterIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="#6b7280">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.747l7.73-8.835L1.254 2.25H8.08l4.213 5.567zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);
const LinkedinIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="#6b7280">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  </svg>
);

export default function Footer() {
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState(''); // spam trap, hidden from people
  const [subscribing, setSubscribing] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubscribing(true);
    try {
      await formsApi.subscribe({ email, website });
      toast.success('You\'re subscribed. Thanks!');
      setEmail('');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Could not subscribe. Please try again.');
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <footer className="bg-white border-t border-gray-200 font-sans">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-2 lg:grid-cols-[220px_1fr_1fr_1fr_240px] gap-x-6 gap-y-8 lg:gap-12 py-12 lg:py-20">

          {/* Brand */}
          <div className="order-1 col-span-2 lg:order-none lg:col-span-1 pr-0 lg:pr-4">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <Image src="/images/logo.png" alt="Pilot Courier" width={542} height={622} sizes="56px" className="h-16 w-auto" />
            </Link>
            <p className="text-sm text-gray-500 leading-snug mb-1 max-w-[200px]">
              Canadian courier aggregator. Up to 72% off standard rates.
            </p>
            <p className="text-xs text-gray-500 mb-4 max-w-[200px]">
              {COMPANY_ADDRESS_LINE1}<br/>{COMPANY_ADDRESS_LINE2}
            </p>
            {/* Social icons hidden until the real profile links are provided (they were href="#").
               To restore, uncomment this block.
            <div className="flex items-center gap-2">
              {[
                { Icon: FacebookIcon, label: 'Facebook' },
                { Icon: TwitterIcon, label: 'Twitter' },
                { Icon: LinkedinIcon, label: 'LinkedIn' },
              ].map(({ Icon, label }) => (
                <a key={label} href="#" aria-label={label} className="w-8 h-8 bg-gray-100 hover:bg-orange-500 rounded-lg flex items-center justify-center transition">
                  <Icon />
                </a>
              ))}
            </div>
            */}
          </div>

          {/* Company */}
          <div className="order-2 lg:order-none">
            <h3 className="text-xs font-bold tracking-widest text-gray-500 uppercase mb-3">Company</h3>
            <ul className="space-y-0 md:space-y-2">
              {footerLinks.company.map(({ href, label }) => (
                <li key={label}>
                  <Link href={href} className="inline-block py-2 md:py-0 text-sm text-gray-600 hover:text-brand-orange transition">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div className="order-4 col-span-2 lg:order-none lg:col-span-1">
            <h3 className="text-xs font-bold tracking-widest text-gray-500 uppercase mb-3">Support</h3>
            <ul className="space-y-0 md:space-y-2">
              {footerLinks.support.map(({ href, label }) => (
                <li key={label}>
                  <Link href={href} className="inline-block py-2 md:py-0 text-sm text-gray-600 hover:text-brand-orange transition">{label}</Link>
                </li>
              ))}
            </ul>
            <div className="mt-4 space-y-1">
              <a href="tel:6477017778" className="flex items-center gap-2 py-2 md:py-0 text-sm text-gray-600 hover:text-brand-orange transition"><Phone className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />647-701-7778</a>
              <a href="tel:18882001845" className="flex items-center gap-2 py-2 md:py-0 text-sm text-gray-600 hover:text-brand-orange transition"><Phone className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />1-888-200-1845</a>
              <a href={COMPANY_MAILTO} className="flex items-start gap-2 py-2 md:py-0 text-sm text-gray-600 hover:text-brand-orange transition"><Mail className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" aria-hidden="true" /><span className="break-all">{COMPANY.email}</span></a>
            </div>
          </div>

          {/* Services */}
          <div className="order-3 lg:order-none">
            <h3 className="text-xs font-bold tracking-widest text-gray-500 uppercase mb-3">Services</h3>
            <ul className="space-y-0 md:space-y-2">
              {footerLinks.services.map(({ href, label }) => (
                <li key={label}>
                  <Link href={href} className="inline-block py-2 md:py-0 text-sm text-gray-600 hover:text-brand-orange transition">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Stay Updated */}
          <div className="order-5 col-span-2 lg:order-none lg:col-span-1">
            <h3 className="text-xs font-bold tracking-widest text-gray-500 uppercase mb-2">Stay Updated</h3>
            <p className="text-sm text-gray-500 leading-snug mb-3">Get shipping tips, updates, and promotions.</p>
            <form className="relative flex flex-col gap-2 lg:flex-row lg:items-center lg:gap-2" onSubmit={handleSubscribe}>
              <input type="email" placeholder="Your email" value={email} onChange={e => setEmail(e.target.value)} required aria-label="Email address"
                className="h-10 w-full px-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500" />
              <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
                <label>Website<input type="text" tabIndex={-1} autoComplete="off" value={website} onChange={e => setWebsite(e.target.value)} /></label>
              </div>
              <button type="submit" disabled={subscribing} className="h-10 px-4 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm transition whitespace-nowrap disabled:opacity-60">
                {subscribing ? 'Subscribing…' : 'Subscribe'}
              </button>
            </form>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-gray-200 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="text-sm text-gray-500">
            © {new Date().getFullYear()} {COMPANY.name} All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            {[
              { label: 'Privacy', href: '/privacy' },
              { label: 'Terms', href: '/terms' },
              { label: 'Contact', href: '/contact' },
            ].map(({ label, href }) => (
              <Link key={label} href={href} className="inline-block py-2 md:py-0 text-sm text-gray-500 hover:text-brand-orange transition">{label}</Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
