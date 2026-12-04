import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import type { ReactNode } from 'react';

export type LegalBlock =
  | { type: 'p'; text: string }
  | { type: 'ul'; items: string[] };

export interface LegalSection {
  title: string;
  blocks: LegalBlock[];
}

interface Props {
  title: string;
  lastUpdated: string;
  intro: LegalBlock[];
  sections: LegalSection[];
  /** Optional extra content rendered under the sections (e.g. contact card). */
  footer?: ReactNode;
}

const EMAIL = 'support@pilotcourier.com';

/** Turns the contact email and phone numbers inside legal text into links. */
function linkify(text: string): ReactNode[] {
  const pattern = /(pilotcourier@live\.com|647-701-7778|1-888-200-1845|www\.priv\.gc\.ca)/g;
  return text.split(pattern).map((part, i) => {
    if (part === EMAIL) {
      return <a key={i} href={`mailto:${EMAIL}`} className="text-brand-orange underline">{part}</a>;
    }
    if (part === '647-701-7778' || part === '1-888-200-1845') {
      return <a key={i} href={`tel:${part.replace(/-/g, '')}`} className="text-brand-orange underline">{part}</a>;
    }
    if (part === 'www.priv.gc.ca') {
      return (
        <a key={i} href="https://www.priv.gc.ca" target="_blank" rel="noopener noreferrer" className="text-brand-orange underline">
          {part}
        </a>
      );
    }
    return part;
  });
}

function Blocks({ blocks }: { blocks: LegalBlock[] }) {
  return (
    <>
      {blocks.map((b, i) =>
        b.type === 'p' ? (
          <p key={i} className="text-gray-600 text-sm leading-relaxed mb-3 last:mb-0">
            {linkify(b.text)}
          </p>
        ) : (
          <ul key={i} className="space-y-1.5 mb-3 last:mb-0">
            {b.items.map((item, j) => (
              <li key={j} className="flex items-start gap-2 text-sm text-gray-600 leading-relaxed">
                <span className="text-brand-orange mt-0.5 flex-shrink-0">•</span>
                <span>{linkify(item)}</span>
              </li>
            ))}
          </ul>
        ),
      )}
    </>
  );
}

export default function LegalDocument({ title, lastUpdated, intro, sections, footer }: Props) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="bg-hero-gradient pt-28 pb-14 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <span className="text-brand-orange text-xs font-bold tracking-widest uppercase mb-3 block">LEGAL</span>
          <h1 className="font-display font-800 text-4xl text-white">{title}</h1>
          <p className="text-white/60 mt-2 text-sm">Last updated: {lastUpdated} · Pilot Courier Ltd.</p>
        </div>
      </div>

      <div className="px-4 pb-20 pt-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6">
          {/* Table of contents */}
          <aside className="hidden lg:block">
            <nav
              aria-label="Table of contents"
              className="sticky top-24 bg-white border border-gray-200 rounded-2xl p-4 shadow-sm max-h-[calc(100vh-7rem)] overflow-y-auto"
            >
              <h2 className="font-semibold text-brand-navy text-sm mb-3">Contents</h2>
              <ol className="space-y-1.5">
                {sections.map((s, i) => (
                  <li key={s.title}>
                    <a
                      href={`#section-${i + 1}`}
                      className="text-xs text-gray-500 hover:text-brand-orange transition-colors flex items-start gap-1.5"
                    >
                      <span className="flex-shrink-0">{i + 1}.</span>
                      <span>{s.title}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </aside>

          {/* Document */}
          <article className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-10 shadow-sm">
            <div className="mb-8 pb-8 border-b border-gray-100">
              <Blocks blocks={intro} />
            </div>

            <div className="space-y-8">
              {sections.map((s, i) => (
                <section key={s.title} id={`section-${i + 1}`} className="scroll-mt-24">
                  <h2 className="font-display font-700 text-brand-navy text-lg mb-3">
                    {i + 1}. {s.title}
                  </h2>
                  <Blocks blocks={s.blocks} />
                </section>
              ))}
            </div>

            {footer}
          </article>
        </div>
      </div>

      <Footer />
    </div>
  );
}
