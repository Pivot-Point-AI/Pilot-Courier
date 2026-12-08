// Each carrier's own page for finding a drop-off location. We link to the carrier first, because the carrier's own
// list is always the current one. Checked 8 Dec 2026. A carrier with no entry here shows no link.
import { resolveCarrier } from '@/components/CarrierLogo';

const DROP_OFF_FINDERS: Record<string, string> = {
  canadapost: 'https://www.canadapost-postescanada.ca/cpc/en/tools/find-a-post-office.page',
  canpar: 'https://www.canpar.com/en/shipping/find_location.htm',
  purolator: 'https://www.purolator.com/dropofflocator',
  fedex: 'https://www.fedex.com/en-ca/locations.html',
  ups: 'https://www.ups.com/dropoff?loc=en_CA',
  dhl: 'https://locator.dhl.com/',
};

export function dropOffFinder(carrierName?: string, serviceName?: string): { label: string; url: string } | null {
  const carrier = resolveCarrier(carrierName, serviceName);
  const url = DROP_OFF_FINDERS[carrier.key];
  return url ? { label: carrier.label, url } : null;
}
