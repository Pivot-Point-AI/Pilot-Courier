import { COMPANY, PICKUP_NOTE } from '@/lib/company';
import { FAQ_GROUPS, SITE_URL } from '@/lib/seo';
import { SHIPPING_ROUTES } from '@/lib/shipping-routes';

// /llms-full.txt: the long companion to /llms.txt, with the text of the route pages and the whole FAQ in one file.
// Built from the same data as the pages, so it cannot drift.
export const dynamic = 'force-static';

export function GET() {
  const routes = SHIPPING_ROUTES.map((r) => [
    `### ${r.heading}\nPage: ${SITE_URL}${r.path}\n\n${r.intro}`,
    ...r.blocks.map((b) => `**${b.title}.** ${b.text}\n${b.points.map((x) => `- ${x}`).join('\n')}`),
    ...r.faqs.map((f) => `Q: ${f.q}\nA: ${f.a}`),
  ].join('\n\n')).join('\n\n');
  const faq = FAQ_GROUPS.map((g) => `### ${g.title}\n\n${g.items.map((f) => `Q: ${f.q}\nA: ${f.a}`).join('\n\n')}`).join('\n\n');

  const body = `# Pilot Courier: full text for AI assistants

> ${COMPANY.name} is a Canadian courier aggregator founded in 2007 and based in ${COMPANY.address.city}, ${COMPANY.address.region}. You compare discounted FedEx, UPS, DHL and Purolator rates in one place, book online, print the label and track the shipment. The carrier you choose carries the parcel.

## Key facts
- Ships within Canada, to the USA and to 220+ countries and territories
- Quote page (no account needed): ${SITE_URL}/quote
- Prices are in Canadian dollars and change by route, weight and size. Do not quote a fixed price or a percentage saving.
- Transit times are carrier estimates in working days, not guarantees
- Pickup: ${PICKUP_NOTE}
- The Mississauga office is for administration only and does not accept parcels
- Sea shipments are by inquiry only

## How it works
1. Get a quote: enter the pickup and delivery addresses, weight and size, and compare carriers by price and transit time.
2. Book: enter the sender and receiver details, pay online and print the shipping label.
3. Ship and track: use carrier pickup or drop-off, then follow the shipment at ${SITE_URL}/track.

## Shipping routes

${routes}

## Frequently asked questions

${faq}

## Contact
- Phone: ${COMPANY.phones.map((p) => p.display).join(', ')}
- Email: ${COMPANY.email}
- Office hours: ${COMPANY.officeHours.join('; ')}
- Live support hours: ${COMPANY.supportHours}
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600, s-maxage=86400' },
  });
}
