import React from 'react';
import { Zap, Globe, Clock, DollarSign } from 'lucide-react';

// Four short points. They avoid discount percentages and "guaranteed" claims on purpose: the single
// discount number and any rate guarantee are still to be confirmed by Muhammad.
const features = [
  { icon: Zap, title: 'Instant Label Generation', desc: 'Book your shipment and download your label in seconds — no waiting, no calls.' },
  { icon: Globe, title: 'Domestic & International', desc: 'Ship across Canada or around the world with the same simple platform.' },
  { icon: Clock, title: 'Real-Time Tracking', desc: 'Track every shipment live across all carriers from a single dashboard.' },
  { icon: DollarSign, title: 'Transparent Pricing', desc: 'Compare carrier prices side by side and see the total before you book.' },
];

const WhyUsSection = () => {
  return (
    <section className="py-16 sm:py-20 bg-gradient-to-b from-white to-gray-50/70">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-[#FF6B00] text-[11px] font-bold tracking-[0.2em] uppercase mb-3 block">
            Why choose us
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1B2B6B] tracking-tight mb-4">
            Smarter Shipping. Better Experience.
          </h2>
          <div className="mx-auto h-1 w-12 rounded-full bg-[#FF6B00]" aria-hidden="true" />
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map(({ icon: Icon, title, desc }, i) => (
            <div
              key={title}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white p-7 shadow-sm transition-all duration-300 motion-safe:hover:-translate-y-1 hover:border-[#1B2B6B]/20 hover:shadow-lg hover:shadow-blue-900/5"
            >
              {/* accent line that fills in on hover */}
              <span className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-[#FF6B00] transition-transform duration-300 group-hover:scale-x-100" aria-hidden="true" />

              <div className="flex items-start justify-between mb-5">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#1B2B6B] shadow-md shadow-blue-900/15">
                  <Icon className="h-5 w-5 text-[#FFB27A]" strokeWidth={2} />
                </div>
                <span className="text-sm font-bold tabular-nums text-gray-200 transition-colors duration-300 group-hover:text-[#FF6B00]/60" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
              </div>

              <h3 className="font-bold text-[#1B2B6B] text-[17px] leading-snug mb-2">{title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyUsSection;
