import React from 'react';
import { ChevronsRight, FileText, Package, Plane, Check, MapPin, Map } from 'lucide-react';

// Small illustrated icons built from lucide glyphs on a soft blob, echoing the design comp.
const StepArt = ({ step }) => {
  if (step === '1') {
    return (
      <span className="relative mx-auto mb-3 block h-16 w-24">
        <span className="absolute inset-x-1 bottom-1 h-9 rounded-full bg-gradient-to-r from-sky-100 to-blue-200/80" />
        <FileText className="absolute left-1/2 top-0 h-14 w-14 -translate-x-1/2 text-[#0f2a6b]" strokeWidth={1.5} />
        <span className="absolute right-[22px] bottom-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#ff7a1a] text-white shadow">
          <Check className="h-4 w-4" strokeWidth={3} />
        </span>
      </span>
    );
  }
  if (step === '2') {
    return (
      <span className="relative mx-auto mb-3 block h-16 w-24">
        <span className="absolute inset-x-1 bottom-1 h-9 rounded-full bg-gradient-to-r from-orange-100 to-amber-200/80" />
        <Package className="absolute left-1/2 top-0 h-14 w-14 -translate-x-1/2 text-[#d98a2b]" strokeWidth={1.4} fill="#f6c27a" />
        <Plane className="absolute left-1/2 top-[18px] h-5 w-5 -translate-x-1/2 text-[#0f2a6b]" fill="#0f2a6b" />
      </span>
    );
  }
  return (
    <span className="relative mx-auto mb-3 block h-16 w-24">
      <span className="absolute inset-x-1 bottom-1 h-9 rounded-full bg-gradient-to-r from-sky-100 to-blue-200/80" />
      <Map className="absolute left-1/2 bottom-1 h-10 w-14 -translate-x-1/2 text-[#5b86c9]" strokeWidth={1.4} fill="#dbe8fb" />
      <MapPin className="absolute left-1/2 top-0 h-11 w-11 -translate-x-1/2 text-[#ff7a1a]" strokeWidth={1.6} fill="#ff7a1a" />
      <span className="absolute left-1/2 top-[11px] h-3 w-3 -translate-x-1/2 rounded-full bg-white" />
    </span>
  );
};

const howItWorks = [
  { step: '1', title: 'Get a Quote', desc: 'Enter your shipment details and compare rates.', tab: 'bg-[#1d4ed8]' },
  { step: '2', title: 'Choose & Book', desc: 'Select the best option for your shipment.', tab: 'bg-[#ff7a1a]', featured: true },
  { step: '3', title: 'Ship & Track', desc: 'Print your label and track every step.', tab: 'bg-[#1d4ed8]' },
];

const HowItWorksSection = () => {
  return (
    <section className="bg-gradient-to-b from-white to-[#f7faff] py-14">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-9">
          <span className="inline-block rounded-xl bg-blue-50 text-[#0f2a6b] text-xs font-bold tracking-wider px-4 py-1.5 mb-3 shadow-sm">
            HOW IT WORKS
          </span>
          <h2 className="text-3xl md:text-[40px] leading-tight font-extrabold text-[#0f1a4a] mb-2">
            Shipping in{' '}
            <span className="relative inline-block text-[#ff7a1a]">
              3 Simple Steps
              <svg className="absolute left-2 right-2 -bottom-1.5 w-[calc(100%-1rem)] h-2" viewBox="0 0 200 8" preserveAspectRatio="none" aria-hidden="true">
                <path d="M2 6 C 50 1, 140 1, 198 5" fill="none" stroke="#ff7a1a" strokeWidth="2.2" strokeLinecap="round" />
              </svg>
            </span>
          </h2>
          <p className="text-[16px] text-gray-700 mt-3">
            Get started in minutes and ship with confidence.
          </p>
        </div>

        <ol className="flex items-stretch justify-center">
          {howItWorks.map(({ step, title, desc, tab, featured }, i) => (
            <React.Fragment key={step}>
              <li
                className={`relative flex-1 max-w-[320px] overflow-hidden rounded-2xl border bg-white px-6 pt-6 pb-6 text-center ${
                  featured
                    ? 'border-orange-300 bg-gradient-to-b from-white to-orange-50/60 shadow-lg shadow-orange-500/10'
                    : 'border-blue-100 shadow-md shadow-blue-900/5'
                }`}
              >
                <span className={`absolute left-0 top-0 flex h-11 w-12 items-start justify-start rounded-br-[28px] pl-3.5 pt-1.5 text-xl font-extrabold text-white ${tab}`}>
                  {step}
                </span>
                <StepArt step={step} />
                <h3 className="text-[22px] font-extrabold text-[#0f1a4a] leading-tight mb-1.5">{title}</h3>
                <p className="text-[15px] text-gray-700 leading-snug max-w-[220px] mx-auto">{desc}</p>
              </li>
              {i < howItWorks.length - 1 && (
                <li aria-hidden="true" className="flex items-center px-3 lg:px-6 text-[#1d4ed8]">
                  <ChevronsRight className="h-7 w-7" strokeWidth={2.4} />
                </li>
              )}
            </React.Fragment>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default HowItWorksSection;
