import React from 'react';
import { Globe, MapPin, Printer, Tag } from 'lucide-react';

// Four short points. They avoid discount percentages and "guaranteed" claims on purpose: the single
// discount number and any rate guarantee are still to be confirmed by Muhammad.
// `short` is the phone wording where it differs.
export const FEATURES = [
  { id: 'label', icon: Printer, title: 'Instant label generation', desc: 'Create and download your shipping label in seconds.', short: 'Create and download your labels in seconds.' },
  { id: 'world', icon: Globe, title: 'Domestic & international', desc: 'Ship across Canada or around the world.' },
  { id: 'track', icon: MapPin, title: 'Real-time tracking', desc: 'Track your shipment from pickup to delivery.', short: 'Track your shipments from a single dashboard.' },
  { id: 'price', icon: Tag, title: 'Transparent pricing', desc: 'Compare carrier rates and see the full cost upfront.', short: 'Compare carrier rates and see the total before you book.' },
];

const WhyUsSection = () => {
  return (
    <section className="bg-gradient-to-b from-[#e3effd] to-[#edf5fe] py-8 lg:py-7">
      <div className="mx-auto grid max-w-7xl items-center gap-6 px-6 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-8 xl:gap-11">
        <div className="lg:border-r lg:border-[#a9bfdf] lg:py-8 lg:pr-8 xl:pr-11">
          <span className="mb-4 block h-1.5 w-[70px] rounded-full bg-[#ff7a1a]" aria-hidden="true" />
          <h2 className="text-[34px] font-extrabold leading-[1.18] tracking-tight text-[#0f1a4a] xl:text-[44px]">
            <span className="lg:block">Smarter shipping.</span> <span className="lg:block">Better experience.</span>
          </h2>
        </div>
        <ul className="grid grid-cols-2 gap-3">
          {FEATURES.map(({ id, icon: Icon, title, desc }) => (
            <li key={id} className="flex items-center gap-4 rounded-xl bg-white p-4 shadow-md shadow-blue-900/5 xl:gap-5 xl:px-6">
              <Icon className="h-9 w-9 shrink-0 text-[#1048b8] xl:h-11 xl:w-11" strokeWidth={1.5} aria-hidden="true" />
              <span className="h-12 w-px shrink-0 bg-[#b9c8e0] lg:max-xl:hidden" aria-hidden="true" />
              <div className="min-w-0">
                <h3 className="text-[17px] font-extrabold leading-tight tracking-tight text-[#0f1a4a]">{title}</h3>
                <p className="mt-1 text-sm leading-snug text-gray-700">{desc}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default WhyUsSection;
