import { COMPANY } from '@/lib/company';
import { ALL_FAQS, SITE_URL } from '@/lib/seo';

// /llms.txt: a plain-language map of the site for AI assistants (llmstxt.org format). Google Search
// ignores it; some assistants read it. Built from the same facts as the pages, so it cannot drift.
export const dynamic = 'force-static';

export function GET() {
  const faq = ALL_FAQS.map((f) => `### ${f.q}\n${f.a}`).join('\n\n');
  const body = `# Pilot Courier

> Pilot Courier (${COMPANY.name}) is a Canadian courier company based in ${COMPANY.address.city}, ${COMPANY.address.region}. You compare shipping rates from several carriers, book the one you want, print the label and track the parcel online. Shipments within Canada and worldwide. Carriers include FedEx, UPS, DHL, Purolator, Canpar, Canada Post, ICS Courier, Loomis Express and GLS. Pilot Courier arranges the booking, label and payment; the carrier carries the parcel.

Prices on the site are in Canadian dollars. Quotes are live and change by route, weight and size, so use the quote tool for current prices instead of assuming a fixed figure. Delivery times are carrier estimates, not guarantees.

## Main pages
- [Get a shipping quote](${SITE_URL}/quote): compare live carrier rates for a parcel or envelope, no account needed
- [Book a shipment](${SITE_URL}/booking): choose a rate, pay online and print the label
- [Track a shipment](${SITE_URL}/track): follow a parcel with its tracking number
- [Services](${SITE_URL}/services): documents, parcels, domestic and international shipping, pickup, tracking, same-day and rush, air cargo and sea freight, customs clearance
- [How it works](${SITE_URL}/how-it-works): the three steps from quote to delivery
- [FAQ](${SITE_URL}/faq): answers on pricing, pickup, payment, cancellations, claims and customs
- [About Pilot Courier](${SITE_URL}/about): who we are and how the company started
- [Contact](${SITE_URL}/contact): phone, email and support hours

## Contact
- Phone: ${COMPANY.phones[0].display}, ${COMPANY.phones[1].display}
- Email: ${COMPANY.email}
- Support hours: ${COMPANY.hours}
- Head office (staff only, parcels are not accepted): ${COMPANY.address.street}, ${COMPANY.address.city}, ${COMPANY.address.region} ${COMPANY.address.postal}, ${COMPANY.address.country}

## Frequently asked questions
${faq}

## Policies
- [Terms and conditions](${SITE_URL}/terms)
- [Privacy policy](${SITE_URL}/privacy)
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    },
  });
}
