// Renders one JSON-LD block. Server component: the markup is in the first HTML response, so
// crawlers and AI fetchers that do not run JavaScript still see it.
export default function JsonLd({ graph }: { graph: Record<string, unknown>[] }) {
  // "<" is escaped so a stray "</script>" in any string can never close the tag early.
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
