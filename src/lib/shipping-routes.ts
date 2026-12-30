// Text of the three route pages. The pages and /llms-full.txt both read it, so they cannot disagree.
// Each route stays on its own subject, so the pages do not compete with each other in search results.
import { PICKUP_NOTE } from '@/lib/company';
import type { FaqItem } from '@/lib/seo';

export type ShippingRoute = {
  path: string; label: string; title: string; description: string; heading: string; intro: string;
  /** schema.org place the route delivers to */
  area: { '@type': string; name: string };
  blocks: { title: string; text: string; points: string[] }[];
  faqs: FaqItem[];
};

export const domestic: ShippingRoute = {
  path: '/domestic-shipping-canada',
  label: 'Shipping across Canada',
  title: 'Low-Cost Domestic Shipping in Canada | FedEx & UPS Rates',
  description: 'Save on coast-to-coast shipping within Canada. Compare discounted FedEx and UPS ground or express rates, book online anytime, and ship with confidence.',
  heading: 'Affordable Domestic Courier & Parcel Shipping Across Canada',
  intro: 'Send an envelope across town or a carton across the country. Enter two Canadian postal codes and compare discounted ground and express rates in one place.',
  area: { '@type': 'Country', name: 'Canada' },
  blocks: [
    {
      title: 'Ground or express, side by side',
      text: 'One quote shows the services available between your two addresses.',
      points: [
        'Ground services usually cost less. Express services usually arrive sooner.',
        'Transit time is shown in working days when the carrier provides it.',
        'Carriers include FedEx, UPS, Purolator, Canpar and Canada Post, depending on the route.',
      ],
    },
    {
      title: 'Pickup or drop-off in your city',
      text: 'You choose how the parcel reaches the carrier.',
      points: [
        `Ask for pickup from your home or business. ${PICKUP_NOTE}`,
        'Or print the label and drop off your parcel at a location of the carrier you booked.',
        'No customs forms are needed for shipments within Canada.',
      ],
    },
  ],
  faqs: [
    { q: 'What is the cheapest way to ship a parcel within Canada?', a: 'Compare ground services first, choose drop-off if it is convenient, and use the smallest box that protects your goods. The price is based on the higher of the actual weight and the volumetric weight, so a smaller box can cost less.' },
    { q: 'How long does a parcel take to cross Canada?', a: 'It depends on the distance and the service. Your quote shows the transit time in working days for each option when the carrier provides it.' },
    { q: 'Can I ship to a home address in another province?', a: 'Yes. Mark the address as residential when you get your quote, so the price matches the delivery.' },
  ],
};

export const usa: ShippingRoute = {
  path: '/shipping-canada-to-usa',
  label: 'Shipping from Canada to the USA',
  title: 'Discounted Shipping from Canada to USA | FedEx, UPS & DHL',
  description: 'Ship from Canada to the US without the high carrier markups. Compare discounted FedEx, UPS, and DHL rates with fast transit times and easy customs forms.',
  heading: 'Low-Cost Cross-Border Shipping from Canada to the USA',
  intro: 'Compare discounted FedEx, UPS and DHL rates from your Canadian address to any US ZIP code the carriers serve, then enter your customs details as you book.',
  area: { '@type': 'Country', name: 'United States' },
  blocks: [
    {
      title: 'Compare cross-border services',
      text: 'Enter your postal code, the US ZIP code, the weight and the size.',
      points: [
        'See ground and express options for the route in one quote.',
        'Transit time is shown in working days when the carrier provides it.',
        'Send documents, gifts, online orders or business samples.',
      ],
    },
    {
      title: 'What US customs needs',
      text: 'Parcels with goods need a customs invoice. You fill it in during booking.',
      points: [
        'A clear description of each item, what it is made of, its value and its HS code.',
        'The country where each item was made, and whether it qualifies under CUSMA.',
        'Complete sender and receiver details, including phone numbers.',
      ],
    },
  ],
  faqs: [
    { q: 'How do I find the cheapest way to ship from Canada to the USA?', a: 'Get one quote and compare the ground and express options for your ZIP code. Accurate weight and size, a compact box and drop-off instead of pickup can all help to keep the price low.' },
    { q: 'Will the receiver in the USA pay duty?', a: 'Duty may apply, depending on the goods, their value and where they were made. You or the receiver pay it, as agreed. It is not included in the shipping price unless you choose a service that includes it.' },
    { q: 'Do documents need a customs invoice?', a: 'An envelope that contains only documents does not need the customs invoice that goods need. If you are sending anything else, choose a parcel and complete the invoice.' },
  ],
};

export const international: ShippingRoute = {
  path: '/international-shipping-canada',
  label: 'International shipping from Canada',
  title: 'Affordable International Courier from Canada | DHL, FedEx & UPS',
  description: 'Send parcels worldwide from Canada at bulk-discounted rates. Compare express international shipping from DHL, FedEx, and UPS and generate labels online 24/7.',
  heading: 'Discounted International Courier Services from Canada Worldwide',
  intro: 'Send documents and parcels to more than 220 countries and territories. Compare DHL, FedEx and UPS express services overseas and print your label online 24/7.',
  area: { '@type': 'Place', name: 'Worldwide' },
  blocks: [
    {
      title: 'Express services to every region',
      text: 'Europe, Asia, Africa, the Middle East, Latin America and Oceania, all from one quote page.',
      points: [
        'Compare carriers by price and by transit time in working days.',
        'Prices are in Canadian dollars, so you know the shipping cost before you book.',
        'Air courier services are booked online. Sea shipments are by inquiry only.',
      ],
    },
    {
      title: 'Prepare your parcel for customs',
      text: 'Every country has its own import rules. Good paperwork helps your parcel move.',
      points: [
        'Describe each item clearly. Words such as “gift” or “samples” are not enough on their own.',
        'Check that your goods are allowed in the destination country before you ship.',
        'Give the receiver’s full address, phone number and any tax number their country asks for.',
      ],
    },
  ],
  faqs: [
    { q: 'What is the cheapest way to send a parcel overseas from Canada?', a: 'Compare all the carriers for your destination in one quote, and pack in the smallest box that protects your goods. Large, light boxes are charged by volumetric weight, so size matters as much as weight.' },
    { q: 'How long does a parcel take to arrive overseas?', a: 'It depends on the destination and the service. Your quote shows the transit time in working days when the carrier provides it. Customs clearance can add working days.' },
    { q: 'Are customs duties included in the price?', a: 'No, unless you choose a service that includes them. The destination country decides the duties and taxes, and you or the receiver pay them, as agreed.' },
  ],
};

export const SHIPPING_ROUTES = [domestic, usa, international];
