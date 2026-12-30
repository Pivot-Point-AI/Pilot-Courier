import React from 'react';
import StepArt, { StepConnector } from '@/components/sections/StepArt';

export const STEPS = [
  { step: '1', title: 'Get a quote', desc: 'Enter your shipment details and compare rates.' },
  { step: '2', title: 'Choose & book', desc: 'Select the best option for your shipment.' },
  { step: '3', title: 'Ship & track', desc: 'Print your label and track every step.' },
];

/** "Shipping in 3 simple steps" with the hand-drawn underline. The caller sets the size. */
export function StepsHeading({ className = '' }) {
  return (
    <h2 className={`font-extrabold leading-tight tracking-tight text-[#0f1a4a] ${className}`}>
      Shipping in{' '}
      <span className="whitespace-nowrap text-[#ff7a1a]">
        3{' '}
        <span className="relative inline-block">
          simple steps
          <svg className="absolute inset-x-0 -bottom-1.5 h-2 w-full" viewBox="0 0 200 8" preserveAspectRatio="none" aria-hidden="true">
            <path d="M2 6 C 50 1, 140 1, 198 5" fill="none" stroke="#ff7a1a" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </span>
      </span>
    </h2>
  );
}

const HowItWorksSection = () => {
  return (
    <section className="bg-white py-9 lg:py-10">
      <div className="mx-auto max-w-7xl px-6">
        <div className="text-center">
          <StepsHeading className="text-[40px] xl:text-[46px]" />
          <p className="mt-3 text-lg text-gray-700">Get carrier rates, book your shipment, and ship with confidence.</p>
        </div>
        <ol className="mt-5 grid grid-cols-3">
          {STEPS.map(({ step, title, desc }, i) => (
            <li key={step} className="relative">
              <div className="mx-auto w-[208px] lg:w-[240px] xl:w-[290px]">
                <StepArt step={step} className="h-auto w-full" />
                <div className="mt-2 flex items-start gap-3 lg:gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#ff7a1a] text-xl font-extrabold text-white">{step}</span>
                  <span className="mt-1.5 h-7 w-px shrink-0 bg-[#b9c8e0]" aria-hidden="true" />
                  <div className="min-w-0 pt-1">
                    <h3 className="text-xl font-extrabold leading-tight tracking-tight text-[#0f1a4a] xl:text-2xl">{title}</h3>
                    <p className="mt-1.5 text-[15px] leading-snug text-gray-700">{desc}</p>
                  </div>
                </div>
              </div>
              {i < STEPS.length - 1 && (
                <StepConnector className="absolute left-full top-[60px] hidden w-24 -translate-x-1/2 lg:block xl:top-[72px] xl:w-40" />
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default HowItWorksSection;
