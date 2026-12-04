import React from 'react';
import { Zap, Globe, Truck, Tag } from 'lucide-react';

// Four short points. They avoid discount percentages and "guaranteed" claims on purpose: the single
// discount number and any rate guarantee are still to be confirmed by Muhammad.
const features = [
  { icon: Zap, title: 'Instant Label Generation', desc: 'Book and download your label in seconds.' },
  { icon: Globe, title: 'Domestic & International', desc: 'Ship across Canada or around the world.' },
  { icon: Truck, title: 'Real-Time Tracking', desc: 'Track your shipment from a single dashboard.' },
  { icon: Tag, title: 'Transparent Pricing', desc: 'Compare carrier rates and see the total before you book.' },
];

const WhyUsSection = () => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#eaf3fd] to-[#dfeafb] py-14">
      {/* soft wave accents */}
      <div aria-hidden="true" className="absolute -right-24 -top-24 h-72 w-96 rounded-full bg-white/50 blur-2xl" />
      <div aria-hidden="true" className="absolute -left-24 bottom-0 h-56 w-96 rounded-full bg-blue-200/40 blur-3xl" />

      <div className="relative max-w-6xl mx-auto px-6">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-4 mb-2">
            <span className="h-px w-16 bg-[#1d4ed8]/50" />
            <span className="text-[#ff7a1a] text-xs font-bold tracking-[0.18em] uppercase">Why choose us</span>
            <span className="h-px w-16 bg-[#1d4ed8]/50" />
          </div>
          <h2 className="text-3xl md:text-[38px] font-extrabold text-[#0f1a4a] tracking-tight leading-tight">
            Smarter Shipping. Better Experience.
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="flex items-center gap-3.5 rounded-2xl bg-white/90 p-4 shadow-md shadow-blue-900/10"
            >
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#1d5fe0] to-[#0f2a6b] text-white shadow-lg shadow-blue-900/30">
                <Icon className="h-6 w-6" strokeWidth={1.9} />
              </span>
              <div className="min-w-0">
                <h3 className="font-extrabold text-[#0f1a4a] text-[17px] leading-tight mb-1">{title}</h3>
                <p className="text-gray-700 text-[13px] leading-snug">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyUsSection;
