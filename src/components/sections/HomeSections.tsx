// Home page text sections shared by phones and larger screens, so each is in the page only once.
import Link from 'next/link';
import { ArrowRight, Package, Truck } from 'lucide-react';
import { CanadaArt, MonitorCursor, UsaTruckArt, WorldArt } from '@/components/sections/RouteArt';
import { PICKUP_NOTE } from '@/lib/company';

export const HOME_LINKS = [
  { href: '/quote', label: 'Get a quote' },
  { href: '/how-it-works', label: 'How it works' },
  { href: '/track', label: 'Track your shipment' },
];

const routes = [
  { href: '/domestic-shipping-canada', art: CanadaArt, title: 'Affordable domestic courier shipping across Canada', text: 'Send documents and parcels from province to province. Compare ground and express services in one quote.', more: 'Shipping across Canada' },
  { href: '/shipping-canada-to-usa', art: UsaTruckArt, title: 'Low-cost shipping from Canada to the USA', text: 'Ship across the border with FedEx, UPS and DHL, and enter your customs details as you book.', more: 'Shipping to the USA' },
  { href: '/international-shipping-canada', art: WorldArt, title: 'Discount international courier shipping to 220+ countries', text: 'Reach family, customers and suppliers worldwide with express services from the major carriers.', more: 'Shipping worldwide' },
];

const local = [
  { icon: MonitorCursor, title: 'Book online', text: 'Compare rates, pay and print your label from your home or office, 24/7.' },
  { icon: Truck, title: 'Carrier pickup', text: `Ask the carrier to collect from your address. ${PICKUP_NOTE}` },
  { icon: Package, title: 'Drop-off', text: 'Prefer to drop off? Take your labelled parcel to a location of the carrier you booked.' },
];

const h2 = 'text-2xl font-extrabold leading-tight tracking-tight text-[#0f1a4a] [text-wrap:balance] md:text-[38px]';

export default function HomeSections() {
  return (
    <>
      <section aria-labelledby="routes-title" className="bg-white px-3 py-9 md:px-6 md:py-14">
        <div className="mx-auto max-w-6xl">
          <h2 id="routes-title" className={`text-center ${h2}`}>Shipping services for every destination</h2>
          <p className="mt-2 text-center text-sm text-gray-700 md:text-lg">
            Compare rates and ship with <strong className="font-semibold">trusted carriers.</strong>
          </p>
          <ul className="mt-6 grid gap-4 md:mt-9 lg:grid-cols-3 lg:gap-5">
            {routes.map(({ href, art: Art, title, text, more }) => (
              // Below lg: picture tile beside the text. Phones under 460px are too narrow for the button and link
              // to share that column, so there they get the full card width.
              <li key={href} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-3.5 rounded-xl border border-[#c5d8f2] bg-white p-3 min-[460px]:grid-rows-[auto_1fr] md:gap-x-6 md:p-5 lg:flex lg:flex-col lg:items-stretch lg:overflow-hidden lg:p-0">
                <div className="flex h-24 w-24 items-center justify-center rounded-xl bg-[#e6f0fd] p-2 min-[460px]:row-span-2 md:h-40 md:w-52 md:p-4 lg:w-full lg:rounded-none lg:p-3">
                  <Art />
                </div>
                <div className="lg:flex-1 lg:px-6 lg:pt-5">
                  <h3 className="text-base font-extrabold leading-snug tracking-tight text-[#0f1a4a] [text-wrap:balance] md:text-xl">{title}</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-gray-700 md:mt-2 md:text-[15px]">{text}</p>
                </div>
                <div className="col-span-2 mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 min-[460px]:col-span-1 min-[460px]:col-start-2 min-[460px]:gap-x-3 md:mt-4 md:gap-x-5 lg:px-6 lg:pb-5">
                  <Link href="/quote" className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg bg-[#c2410c] px-3 text-[13px] font-bold text-white transition-colors hover:bg-[#9a3412] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4ed8] md:px-4 md:text-sm">
                    Get a quote <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link href={href} className="inline-flex min-h-[44px] items-center whitespace-nowrap text-[13px] font-bold text-[#1048b8] underline-offset-4 hover:underline md:text-sm">{more}</Link>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="gta-title" className="bg-[#f2f6fd] px-3 py-9 md:px-6 md:py-14">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-4xl text-center">
            <h2 id="gta-title" className={h2}>Courier Service in Mississauga and the GTA</h2>
            <p className="mt-3 text-sm leading-relaxed text-gray-700 md:text-lg">
              Pilot Courier is based in Mississauga and serves homes and businesses across the Greater Toronto Area. Book your courier online, then choose carrier pickup or drop-off at a carrier location.
            </p>
          </div>
          <ul className="mt-6 grid gap-3 md:mt-9 md:grid-cols-3 md:gap-5">
            {local.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-start gap-4 rounded-xl border border-[#d3e0f3] bg-white p-4 md:max-lg:flex-col md:p-5">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-orange-100 lg:h-16 lg:w-16 text-[#c2410c]">
                  <Icon className="h-7 w-7 lg:h-8 lg:w-8" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-lg font-extrabold tracking-tight text-[#0f1a4a]">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-gray-700">{text}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-center text-sm text-gray-700">Our Mississauga office is for administration only and does not accept parcels.</p>
        </div>
      </section>
    </>
  );
}
