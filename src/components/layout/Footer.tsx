'use client';
import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { formsApi } from '@/lib/api';
import { Phone, Mail, MapPin, ArrowUp, Check, Loader2 } from 'lucide-react';
import CarrierLogo from '@/components/CarrierLogo';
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
    { href: '/domestic-shipping-canada', label: 'Shipping Across Canada' },
    { href: '/shipping-canada-to-usa', label: 'Canada to USA' },
    { href: '/international-shipping-canada', label: 'International Shipping' },
    { href: '/quote', label: 'Get an Instant Quote' },
    { href: '/booking', label: 'Rates & Ship' },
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

const CARRIERS = ['FedEx', 'UPS', 'DHL', 'Purolator', 'Canada Post', 'Canpar', 'ICS'];

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#00529B]';
const linkCls = `inline-block py-2 md:py-0 text-sm text-blue-50 hover:text-white hover:underline underline-offset-4 decoration-white/60 transition-colors rounded ${FOCUS}`;

// `wide`: on phones the group takes the full width with its links on one centred line
function FooterLinks({ title, links, wide = false }: { title: string; links: { href: string; label: string }[]; wide?: boolean }) {
  return (
    <nav aria-label={title} className={`max-sm:text-center ${wide ? 'max-sm:col-span-2' : ''}`}>
      <h3 className="text-sm font-semibold text-white">{title}</h3>
      <ul className={`mt-4 max-sm:mt-2 space-y-0 md:space-y-3 ${wide ? 'max-sm:flex max-sm:flex-wrap max-sm:justify-center max-sm:gap-x-5' : ''}`}>
        {links.map(({ href, label }) => (
          <li key={label}><Link href={href} className={linkCls}>{label}</Link></li>
        ))}
      </ul>
    </nav>
  );
}

export default function Footer() {
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState(''); // spam trap, hidden from people
  const [subscribing, setSubscribing] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubscribing(true);
    try {
      await formsApi.subscribe({ email, website });
      toast.success('You\'re subscribed. Thanks!');
      setEmail('');
      setSubscribed(true);
      setTimeout(() => setSubscribed(false), 4000);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Could not subscribe. Please try again.');
    } finally {
      setSubscribing(false);
    }
  };

  const toTop = () => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  const contact = `group flex items-start gap-3 max-sm:justify-center max-sm:gap-2 py-1.5 md:py-0 text-sm text-blue-50 hover:text-white transition-colors rounded ${FOCUS}`;
  const icon = 'w-4 h-4 mt-0.5 flex-shrink-0 text-blue-200 group-hover:text-white transition-colors';

  return (
    <footer className="bg-[#00529B] font-sans">
      <div className="max-w-7xl mx-auto px-6">
        {/* Carriers */}
        <div className="flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-10 py-7 border-b border-white/20">
          <p className="text-center text-[15px] font-semibold text-white whitespace-nowrap sm:text-left sm:text-sm sm:font-medium sm:text-blue-50">Carriers you can book with</p>
          <ul className="flex flex-wrap justify-center gap-2.5 sm:grid sm:grid-cols-7 sm:items-center sm:gap-x-4 sm:gap-y-3 flex-1">
            {CARRIERS.map(c => (
              <li key={c} className="flex w-[calc((100%_-_30px)/4)] items-center justify-center rounded-xl bg-white px-2 py-2 shadow-md shadow-[#003a70]/30 sm:w-auto sm:rounded-lg sm:py-1.5 sm:shadow-none">
                <CarrierLogo carrier={c} className="w-full max-w-20 h-9" />
              </li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.2fr] gap-x-8 gap-y-10 py-12 max-sm:gap-y-7 max-sm:py-8">
          {/* Brand and newsletter */}
          <div className="col-span-2 text-center sm:text-left md:col-span-4 lg:col-span-1 lg:pr-6">
            <Link href="/" className={`inline-flex rounded-xl bg-white p-2 ${FOCUS}`}>
              <Image src="/images/logo.png" alt="Pilot Courier" width={542} height={622} sizes="56px" className="h-16 w-auto" />
            </Link>
            <p className="mx-auto mt-4 text-sm text-blue-50 leading-relaxed max-w-[280px] sm:mx-0">
              Canadian courier aggregator. Discounted rates from leading carriers.
            </p>
            <h3 className="mt-6 text-sm font-semibold text-white">Stay Updated</h3>
            <p className="mt-1 text-sm text-blue-50">Get shipping tips, updates, and promotions.</p>
            <form className="relative mx-auto mt-3 flex gap-2 max-w-sm sm:mx-0" onSubmit={handleSubscribe}>
              <input type="email" placeholder="Your email" value={email} onChange={e => setEmail(e.target.value)} required aria-label="Email address"
                className="h-10 min-w-0 flex-auto rounded-lg border border-white bg-white px-3 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-white/50" />
              <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
                <label>Website<input type="text" tabIndex={-1} autoComplete="off" value={website} onChange={e => setWebsite(e.target.value)} /></label>
              </div>
              <button type="submit" disabled={subscribing}
                className={`inline-flex h-10 items-center justify-center gap-1.5 px-4 rounded-lg font-semibold text-sm whitespace-nowrap transition-colors disabled:opacity-70 ${subscribed ? 'bg-emerald-700 text-white' : 'bg-white text-[#00529B] hover:bg-blue-50'} ${FOCUS}`}>
                {subscribing ? <><Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />Subscribing…</>
                  : subscribed ? <><Check className="w-4 h-4" aria-hidden="true" />Subscribed</>
                  : 'Subscribe'}
              </button>
            </form>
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

          <FooterLinks title="Company" links={footerLinks.company} />
          <FooterLinks title="Services" links={footerLinks.services} />
          <FooterLinks title="Support" links={footerLinks.support} wide />

          {/* Contact */}
          <div className="col-span-2 max-sm:text-center md:col-span-1">
            <h3 className="text-sm font-semibold text-white">Contact</h3>
            <ul className="mt-4 max-sm:mt-2 space-y-0 md:space-y-3">
              {COMPANY.phones.map(p => (
                <li key={p.tel}><a href={`tel:${p.tel}`} className={contact}><Phone className={icon} aria-hidden="true" /><span>{p.display}</span></a></li>
              ))}
              <li><a href={COMPANY_MAILTO} className={contact}><Mail className={icon} aria-hidden="true" /><span className="break-words min-w-0">{COMPANY.email}</span></a></li>
              <li className="flex items-start gap-3 max-sm:justify-center max-sm:gap-2 py-1.5 md:py-0 text-sm text-blue-50">
                <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0 text-blue-200" aria-hidden="true" />
                <span>{COMPANY_ADDRESS_LINE1}<br />{COMPANY_ADDRESS_LINE2}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/20 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-blue-100">
            © {new Date().getFullYear()} {COMPANY.name} All rights reserved.
          </p>
          <div className="flex flex-wrap items-center max-sm:justify-center gap-x-6 gap-y-1">
            {[
              { label: 'Privacy', href: '/privacy' },
              { label: 'Terms', href: '/terms' },
              { label: 'Contact', href: '/contact' },
            ].map(({ label, href }) => (
              <Link key={label} href={href} className={`inline-block py-2 md:py-0 text-sm text-blue-100 hover:text-white transition-colors rounded ${FOCUS}`}>{label}</Link>
            ))}
            <button type="button" onClick={toTop} aria-label="Back to top"
              className={`group inline-flex w-9 h-9 items-center justify-center rounded-full border border-white/50 text-white hover:bg-white hover:text-[#00529B] transition-colors ${FOCUS}`}>
              <ArrowUp className="w-4 h-4 transition-transform group-hover:-translate-y-0.5 motion-reduce:transition-none" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
