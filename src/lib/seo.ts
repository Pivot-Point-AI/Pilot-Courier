// Single source of truth for everything search engines and AI answer engines read about the site:
// canonical origin, page metadata, JSON-LD builders and the FAQ. Change facts in src/lib/company.ts
// (contact details) or here (FAQ answers); every page, the sitemap and /llms.txt follow.
//
// Content rule: only state what the site itself already says (Terms, Contact, How It Works). No
// prices, no discount percentages and no "guaranteed" claims, because those are still being confirmed.
import type { Metadata } from 'next';
import { COMPANY } from '@/lib/company';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://pilotcourier.com').replace(/\/+$/, '');
export const SITE_NAME = 'Pilot Courier';
export const SITE_TAGLINE = 'Compare shipping rates, book and track parcels across Canada and worldwide';

export const OG_IMAGE = { url: '/images/og-image.png', width: 1200, height: 630, alt: 'Pilot Courier: compare, book and track shipments across Canada and worldwide' };

export const abs = (path: string) => `${SITE_URL}${path === '/' ? '' : path}`;

// ── Metadata ────────────────────────────────────────────────────────────────────────────────────
// A page-level `openGraph` replaces the root one instead of merging with it, so every page builds
// its full set here. That keeps siteName, locale and the share image identical everywhere.
export function pageMetadata(opts: {
  /** Page title WITHOUT the brand; the root template appends " | Pilot Courier". */
  title: string;
  description: string;
  path: string;
  /** Use the title exactly as given (home page). */
  absoluteTitle?: boolean;
  noindex?: boolean;
}): Metadata {
  const fullTitle = opts.absoluteTitle ? opts.title : `${opts.title} | ${SITE_NAME}`;
  return {
    title: opts.absoluteTitle ? { absolute: opts.title } : opts.title,
    description: opts.description,
    alternates: { canonical: opts.path },
    ...(opts.noindex ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale: 'en_CA',
      url: opts.path,
      title: fullTitle,
      description: opts.description,
      images: [OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description: opts.description,
      images: [OG_IMAGE.url],
    },
  };
}

/** For pages that must stay out of search results (login, receipts, admin). */
export const noIndexMetadata = (title: string): Metadata => ({
  title,
  robots: { index: false, follow: false },
});

// ── JSON-LD builders ────────────────────────────────────────────────────────────────────────────
const ORG_ID = `${SITE_URL}/#organization`;
const SITE_ID = `${SITE_URL}/#website`;

export const organizationSchema = () => ({
  '@type': 'Organization',
  '@id': ORG_ID,
  name: COMPANY.name,
  alternateName: SITE_NAME,
  url: SITE_URL,
  logo: { '@type': 'ImageObject', url: `${SITE_URL}/images/logo.png`, width: 542, height: 622 },
  image: `${SITE_URL}${OG_IMAGE.url}`,
  description:
    'Canadian courier company that lets you compare shipping rates from carriers such as UPS, FedEx, DHL and Purolator, then book, print the label and track the parcel online.',
  foundingDate: '2007-06',
  email: COMPANY.email,
  telephone: `+1-${COMPANY.phones[0].display}`,
  address: {
    '@type': 'PostalAddress',
    streetAddress: COMPANY.address.street,
    addressLocality: COMPANY.address.city,
    addressRegion: COMPANY.address.region,
    postalCode: COMPANY.address.postal,
    addressCountry: 'CA',
  },
  areaServed: [{ '@type': 'Country', name: 'Canada' }, { '@type': 'Place', name: 'Worldwide' }],
  contactPoint: [
    {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      telephone: '+1-647-701-7778',
      email: COMPANY.email,
      areaServed: 'CA',
      availableLanguage: ['en'],
      hoursAvailable: {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '09:00',
        closes: '18:00',
      },
    },
    {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      telephone: '+1-888-200-1845',
      areaServed: 'CA',
      availableLanguage: ['en'],
      contactOption: 'TollFree',
    },
  ],
});

export const websiteSchema = () => ({
  '@type': 'WebSite',
  '@id': SITE_ID,
  url: SITE_URL,
  name: SITE_NAME,
  description: SITE_TAGLINE,
  inLanguage: 'en-CA',
  publisher: { '@id': ORG_ID },
});

export const serviceSchema = () => ({
  '@type': 'Service',
  '@id': `${SITE_URL}/#service`,
  name: 'Shipping rate comparison and parcel booking',
  serviceType: 'Courier and parcel shipping',
  description:
    'Compare live rates from several carriers for the same parcel, book the one you choose, print the shipping label and track the shipment. Covers domestic Canadian and international shipments.',
  provider: { '@id': ORG_ID },
  areaServed: [{ '@type': 'Country', name: 'Canada' }, { '@type': 'Place', name: 'Worldwide' }],
  url: abs('/quote'),
});

export const breadcrumbSchema = (trail: { name: string; path: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [{ name: 'Home', path: '/' }, ...trail].map((c, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: c.name,
    item: abs(c.path),
  })),
});

export const webPageSchema = (opts: {
  type?: 'WebPage' | 'AboutPage' | 'ContactPage' | 'FAQPage' | 'CollectionPage';
  path: string;
  name: string;
  description: string;
}) => ({
  '@type': opts.type ?? 'WebPage',
  '@id': `${abs(opts.path)}#webpage`,
  url: abs(opts.path),
  name: opts.name,
  description: opts.description,
  inLanguage: 'en-CA',
  isPartOf: { '@id': SITE_ID },
  about: { '@id': ORG_ID },
});

export const faqSchema = (items: { q: string; a: string }[]) => ({
  '@type': 'FAQPage',
  mainEntity: items.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
});

export const howToSchema = (opts: { name: string; description: string; steps: { name: string; text: string; path: string }[] }) => ({
  '@type': 'HowTo',
  name: opts.name,
  description: opts.description,
  step: opts.steps.map((s, i) => ({
    '@type': 'HowToStep',
    position: i + 1,
    name: s.name,
    text: s.text,
    url: abs(s.path),
  })),
});

// ── FAQ ─────────────────────────────────────────────────────────────────────────────────────────
// Answers are plain text (no markup) so the same string feeds the visible page, FAQPage schema and
// /llms.txt, and the three can never disagree. Each answer leads with the direct answer.
export type FaqItem = { q: string; a: string };
export type FaqGroup = { id: string; title: string; items: FaqItem[] };

export const FAQ_GROUPS: FaqGroup[] = [
  {
    id: 'basics',
    title: 'About Pilot Courier',
    items: [
      {
        q: 'What is Pilot Courier?',
        a: 'Pilot Courier is a Canadian courier company based in Mississauga, Ontario. You enter your shipment details once, compare rates from several carriers, book the one you want, print the shipping label and track the parcel, all online. We arrange the booking, the label and the payment; the carrier you choose carries the parcel.',
      },
      {
        q: 'Which carriers can I ship with?',
        a: 'We work with FedEx, UPS, DHL, Purolator, Canpar, Canada Post, ICS Courier, Loomis Express and GLS. The carriers and services you are shown depend on your route, the weight and the size of your parcel.',
      },
      {
        q: 'Do I need an account to get a quote?',
        a: 'No. You can compare shipping rates without creating an account. An account is useful for saved addresses, invoices and your shipment history.',
      },
      {
        q: 'Where does Pilot Courier ship to?',
        a: 'We arrange shipments within Canada and to destinations around the world, by air and ocean, from envelopes to larger parcels. The quote tool shows what is available for your exact origin and destination.',
      },
    ],
  },
  {
    id: 'quotes',
    title: 'Quotes and prices',
    items: [
      {
        q: 'How do I get a shipping quote?',
        a: 'Open the quote page, enter the origin and destination, the weight and, ideally, the package dimensions, then compare the options by price, speed or best value. Dimensions are optional for a rough estimate but are needed for an accurate rate.',
      },
      {
        q: 'How is the shipping price calculated?',
        a: 'The final charge is based on the higher of the actual weight and the dimensional (volumetric) weight, using the carrier\'s formula. If the carrier measures your parcel and finds it heavier or larger than you declared, it may charge an adjustment.',
      },
      {
        q: 'What currency are the prices in, and are duties included?',
        a: 'Prices are in Canadian dollars (CAD) and include applicable taxes unless stated otherwise. Customs duties and taxes on international shipments are not included unless you choose a service that includes them, such as DDP.',
      },
      {
        q: 'Are the delivery times guaranteed?',
        a: 'No. Delivery times are estimates provided by the carrier, not guarantees, unless a service is expressly guaranteed and we have told you so in writing.',
      },
    ],
  },
  {
    id: 'booking',
    title: 'Booking, pickup and tracking',
    items: [
      {
        q: 'How do I book a shipment?',
        a: 'Choose a quote, enter the sender and recipient details, confirm the parcel information and pay securely online. The system creates the shipment with the carrier and gives you a ready-to-print label with a tracking number (also called an air waybill).',
      },
      {
        q: 'How can I pay?',
        a: 'Payment is due when you book. Website checkout offers card payments through Stripe or PayPal when available. The same manual cancellation and refund rules apply to both payment methods under our Terms and Conditions.',
      },
      {
        q: 'Can the carrier pick up my parcel?',
        a: 'Yes. You can have the carrier collect the parcel from your address, or drop it off yourself at a carrier location. Some carriers charge more for pickup, and the price shown in your quote already includes it. Our Mississauga office is for staff only and does not accept parcels.',
      },
      {
        q: 'How do I track my shipment?',
        a: 'Use the track page with your tracking number, or click the tracking number in your booking confirmation email. It takes you to the carrier\'s live tracking page.',
      },
    ],
  },
  {
    id: 'help',
    title: 'Changes, problems and support',
    items: [
      {
        q: 'Can I cancel a shipment and get a refund?',
        a: 'If you cancel on the same day the label was created and the label has not been used, the full shipping charge is refunded. After the carrier has collected the parcel, or the label has been used, the shipping charge is not refundable.',
      },
      {
        q: 'What if my parcel is lost or damaged?',
        a: 'Tell us within 7 days of delivery for damage, or within 30 days of the ship date for a lost parcel, and send photos, the label, the invoice for the goods and the packing list. We file the claim with the carrier on your behalf and the carrier\'s terms decide the outcome. We do not offer insurance of our own; insurance bought through the carrier follows the carrier\'s terms.',
      },
      {
        q: 'Who pays customs duties and taxes on international shipments?',
        a: 'You or the receiver, as agreed, pay customs duties, taxes and brokerage fees. Customs may inspect, hold or return a shipment, and we cannot guarantee that a shipment will clear customs.',
      },
      {
        q: 'How do I contact Pilot Courier?',
        a: `Call ${COMPANY.phones[0].display} or ${COMPANY.phones[1].display}, or email ${COMPANY.email}. Support hours are ${COMPANY.hours}. Messages sent through the contact form are answered within 24 business hours.`,
      },
    ],
  },
];

export const ALL_FAQS: FaqItem[] = FAQ_GROUPS.flatMap((g) => g.items);
