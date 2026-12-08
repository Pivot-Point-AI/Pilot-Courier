import { dropOffFinder } from '@/lib/dropoff-links';

/** Link to the carrier's own page for finding a drop-off location. Renders nothing for a carrier we have no page for. */
export function DropOffLink({ carrierName, serviceName, className = '' }: { carrierName?: string; serviceName?: string; className?: string }) {
  const finder = dropOffFinder(carrierName, serviceName);
  if (!finder) return null;
  return (
    <a href={finder.url} target="_blank" rel="noopener noreferrer"
      className={`font-semibold text-brand-orange underline ${className}`}>
      Find a {finder.label} drop-off location
    </a>
  );
}
