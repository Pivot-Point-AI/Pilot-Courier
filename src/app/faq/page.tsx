import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import JsonLd from '@/components/seo/JsonLd';
import { ALL_FAQS, FAQ_GROUPS, breadcrumbSchema, faqSchema, pageMetadata, webPageSchema } from '@/lib/seo';

const TITLE = 'Courier FAQ Canada | Pickup, Prices, Tracking, Refunds | Pilot Courier';
const DESCRIPTION = 'Answers about shipping from Canada with Pilot Courier: quotes, pickup charges, customs duties, tracking, cancellations and refunds.';

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: '/faq' });

export default function FaqPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <JsonLd
        graph={[
          webPageSchema({ path: '/faq', name: TITLE, description: DESCRIPTION }),
          faqSchema(ALL_FAQS),
          breadcrumbSchema([{ name: 'FAQ', path: '/faq' }]),
        ]}
      />
      <Navbar />

      <main>
        <section className="bg-hero-gradient pt-28 pb-16 px-4">
          <div className="max-w-3xl mx-auto text-center">
            <span className="text-brand-orange text-xs font-bold tracking-widest uppercase mb-3 block">HELP CENTRE</span>
            <h1 className="font-display font-800 text-4xl sm:text-5xl text-white mb-4">Shipping Questions, Answered</h1>
            <p className="text-white/80 text-lg">
              Pilot Courier is a Canadian courier company. You compare carrier rates, book, print your label and track your parcel online. Here is how it works in practice.
            </p>
          </div>
        </section>

        <section className="py-14 px-4">
          <div className="max-w-3xl mx-auto">
            <nav aria-label="FAQ sections" className="mb-10 flex flex-wrap gap-2">
              {FAQ_GROUPS.map((g) => (
                <a
                  key={g.id}
                  href={`#${g.id}`}
                  className="inline-flex items-center rounded-full bg-white border border-gray-200 px-4 py-2 text-sm font-semibold text-brand-navy hover:border-brand-orange hover:text-brand-orange transition-colors"
                >
                  {g.title}
                </a>
              ))}
            </nav>

            <div className="space-y-12">
              {FAQ_GROUPS.map((g) => (
                <section key={g.id} id={g.id} aria-labelledby={`${g.id}-title`} className="scroll-mt-28">
                  <h2 id={`${g.id}-title`} className="font-display font-800 text-2xl text-brand-navy mb-5">
                    {g.title}
                  </h2>
                  <div className="space-y-4">
                    {g.items.map((f) => (
                      <article key={f.q} className="card p-6">
                        <h3 className="font-display font-700 text-lg text-brand-navy mb-2">{f.q}</h3>
                        <p className="text-gray-600 leading-relaxed">{f.a}</p>
                      </article>
                    ))}
                  </div>
                </section>
              ))}
            </div>

            <p className="mt-10 text-sm text-gray-500">
              The full rules for pricing, cancellations, claims and customs are in our{' '}
              <Link href="/terms" className="font-semibold text-brand-navy underline hover:text-brand-orange">Terms and Conditions</Link>.
            </p>
          </div>
        </section>

        <section className="py-16 px-4 bg-white">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="font-display font-800 text-3xl text-brand-navy mb-4">Ready to ship?</h2>
            <p className="text-gray-500 mb-8">Get live carrier rates in seconds. No account needed to compare.</p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link href="/quote" className="btn-primary py-4 px-8 text-base gap-2">
                Get a Quote <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Link>
              <Link href="/contact" className="btn-secondary py-4 px-8 text-base">Contact Us</Link>
            </div>
            <p className="mt-6 text-sm text-gray-600">
              <Link href="/quote" className="font-semibold text-brand-navy underline underline-offset-2 hover:text-brand-orange">Get a quote</Link>
              {' · '}
              <Link href="/track" className="font-semibold text-brand-navy underline underline-offset-2 hover:text-brand-orange">Track your shipment</Link>
              {' · '}
              <Link href="/contact" className="font-semibold text-brand-navy underline underline-offset-2 hover:text-brand-orange">Contact</Link>
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
