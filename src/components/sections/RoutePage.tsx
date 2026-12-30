// Layout shared by the three route pages (across Canada, to the USA, worldwide). Each page passes its own text and
// stays on its own route, so the pages do not compete with each other in search results.
import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbSchema, faqSchema, routeServiceSchema, webPageSchema } from '@/lib/seo';
import { SHIPPING_ROUTES, type ShippingRoute } from '@/lib/shipping-routes';

export default function RoutePage({ route }: { route: ShippingRoute }) {
  const { path, title, description, heading, intro, label, blocks, faqs } = route;
  return (
    <div className="min-h-screen bg-gray-50">
      <JsonLd graph={[webPageSchema({ path, name: title, description }), routeServiceSchema(route), faqSchema(faqs), breadcrumbSchema([{ name: label, path }])]} />
      <Navbar />
      <main>
        <section className="bg-hero-gradient px-4 pb-14 pt-32 sm:pb-16 sm:pt-36">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-white [text-wrap:balance] sm:text-5xl">{heading}</h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">{intro}</p>
            <Link href="/quote" className="btn-primary mt-8 px-8 py-4 text-base">Get a quote <ArrowRight className="h-5 w-5" aria-hidden="true" /></Link>
          </div>
        </section>

        <section className="px-4 py-12 sm:py-16">
          <div className="mx-auto grid max-w-5xl gap-5 md:grid-cols-2">
            {blocks.map((b) => (
              <div key={b.title} className="card p-6 sm:p-8">
                <h2 className="text-xl font-bold text-brand-navy sm:text-2xl">{b.title}</h2>
                <p className="mt-3 leading-relaxed text-gray-600">{b.text}</p>
                <ul className="mt-4 space-y-2.5">
                  {b.points.map((x) => (
                    <li key={x} className="flex items-start gap-2.5 leading-relaxed text-gray-700">
                      <CheckCircle2 className="mt-1 h-4 w-4 flex-shrink-0 text-brand-orange" aria-hidden="true" />
                      <span>{x}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white px-4 py-12 sm:py-16">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-2xl font-extrabold text-brand-navy sm:text-3xl">Common Questions</h2>
            <div className="mt-6 space-y-6">
              {faqs.map((f) => (
                <article key={f.q}>
                  <h3 className="text-lg font-bold text-brand-navy">{f.q}</h3>
                  <p className="mt-1.5 leading-relaxed text-gray-600">{f.a}</p>
                </article>
              ))}
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-gray-200 pt-8">
              <Link href="/quote" className="btn-primary px-6 py-3">Get a quote <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
              {SHIPPING_ROUTES.filter((l) => l.path !== path).map((l) => (
                <Link key={l.path} href={l.path} className="py-1 text-sm font-semibold text-brand-navy underline underline-offset-4 hover:text-brand-orange">{l.label}</Link>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
