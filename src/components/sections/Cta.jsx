import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, MapPin } from 'lucide-react';

const CtaSection = () => {
  return (
    <section className="bg-white py-10">
      <div className="max-w-6xl mx-auto px-6">
        <div className="relative overflow-hidden rounded-2xl bg-[linear-gradient(110deg,#0c2a6e_0%,#123f95_55%,#0f3584_100%)] px-10 py-10 lg:px-14 lg:py-12 min-h-[220px]">
          {/* dotted world-map style texture, fading in from the right */}
          <div
            aria-hidden="true"
            className="absolute inset-y-0 right-0 w-[70%] opacity-25 [background-image:radial-gradient(circle_at_1px_1px,#ffffff_1.2px,transparent_0)] [background-size:9px_9px] [mask-image:linear-gradient(to_left,black,transparent)] [-webkit-mask-image:linear-gradient(to_left,black,transparent)]"
          />

          <div className="relative z-[1] max-w-md">
            <h2 className="text-white font-extrabold text-[30px] leading-tight mb-1">
              Ready to Save on Shipping?
            </h2>
            <p className="text-white/85 text-[15px]">Join thousands of smart shippers today.</p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/quote"
                className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition-colors"
              >
                Get Started <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/track"
                className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-lg border border-white/70 text-white text-sm font-semibold hover:bg-white hover:text-[#123b8f] transition-colors"
              >
                <MapPin className="h-4 w-4" /> Track a Shipment
              </Link>
            </div>
          </div>

          <div className="pointer-events-none select-none absolute right-6 lg:right-14 bottom-0 h-[210px] w-[250px] lg:h-[240px] lg:w-[290px]" aria-hidden="true">
            <Image
              src="/images/cta3.webp"
              alt=""
              fill
              sizes="290px"
              className="object-contain object-right-bottom"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default CtaSection;
