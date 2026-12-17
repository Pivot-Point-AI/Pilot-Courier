'use client';
import { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CarrierLogo from '@/components/CarrierLogo';
import { formatDeliveryDate, showableDeliveryDate } from '@/lib/rate-display';
import { shipmentApi } from '@/lib/api';
import { Search, Package, Truck, CheckCircle2, MapPin, Clock, Loader2, AlertCircle, Check, Copy, ExternalLink, X, CalendarDays, FileText } from 'lucide-react';
import toast from 'react-hot-toast';

const MAX_TRACKING_LENGTH = 60; // real tracking numbers are far shorter; this only stops absurd input

const STATUS_STEPS = [
  { key: 'paid', label: 'Order Confirmed', icon: CheckCircle2 },
  { key: 'label_generated', label: 'Label Generated', icon: FileText },
  { key: 'pickup_scheduled', label: 'Pickup Scheduled', icon: Clock },
  { key: 'in_transit', label: 'In Transit', icon: Truck },
  { key: 'out_for_delivery', label: 'Out for Delivery', icon: MapPin },
  { key: 'delivered', label: 'Delivered', icon: CheckCircle2 },
];

const STATUS_ORDER = STATUS_STEPS.map(s => s.key);

// The status comes either as our own key ("in_transit") or as the carrier system's wording ("In Transit",
// "Ready For Shipping"). Both are brought to one key so the right step lights up.
const ALIASES: Record<string, string> = {
  ready_for_shipping: 'label_generated', label_created: 'label_generated', pickup: 'pickup_scheduled',
  intransit: 'in_transit', out_for_delivery: 'out_for_delivery', canceled: 'cancelled',
};
const statusKey = (status: unknown) => {
  const k = String(status || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
  return ALIASES[k] || k;
};
const statusText = (status: unknown) => {
  const s = String(status || '');
  return /_/.test(s) || s === s.toLowerCase() ? s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : s;
};

function getStepIndex(status: string) {
  const idx = STATUS_ORDER.indexOf(statusKey(status));
  return idx === -1 ? 0 : idx;
}

const TONE: Record<string, string> = {
  delivered: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  cancelled: 'bg-red-50 text-red-800 ring-red-200',
  exception: 'bg-red-50 text-red-800 ring-red-200',
  in_transit: 'bg-blue-50 text-blue-800 ring-blue-200',
  out_for_delivery: 'bg-orange-50 text-orange-800 ring-orange-200',
  pending_payment: 'bg-amber-50 text-amber-900 ring-amber-200',
};

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00529B] focus-visible:ring-offset-2';
const card = 'bg-white border border-slate-200 rounded-2xl shadow-[0_1px_2px_rgba(15,23,42,0.04)]';

/** Plain-text explanation of tracking. Shown on the live page and, server-rendered, as the loading shell. */
function TrackInfo() {
  const steps = [
    'Find your tracking number in your booking confirmation email. It is also printed on the shipping label under the bar code.',
    'Enter it in the box above and press Track, or click the tracking number in the email to open the carrier\u2019s live tracking page directly.',
    'Delivery dates shown are carrier estimates, not guarantees.',
  ];
  return (
    <section aria-labelledby="track-help-title" className="mt-12 text-left">
      <h2 id="track-help-title" className="text-xl font-bold tracking-tight text-brand-navy">How to track a Pilot Courier shipment</h2>
      <ol className="mt-5 grid sm:grid-cols-3 gap-4">
        {steps.map((text, i) => (
          <li key={i} className={`${card} p-5`}>
            <span className="flex w-8 h-8 items-center justify-center rounded-full bg-[#e8f0fb] text-sm font-bold text-[#00529B] tabular-nums">{i + 1}</span>
            <p className="mt-3 text-sm leading-relaxed text-slate-700">{text}</p>
          </li>
        ))}
      </ol>
      <p className="mt-5 text-sm text-slate-600">
        Cannot find your tracking number? See the <Link href="/faq" className="font-semibold text-[#00529B] hover:underline underline-offset-2">FAQ</Link> or{' '}
        <Link href="/contact" className="font-semibold text-[#00529B] hover:underline underline-offset-2">contact us</Link>.
      </p>
    </section>
  );
}

function Hero({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative isolate overflow-hidden bg-brand-navy pt-32 sm:pt-36 pb-14 sm:pb-16 px-4">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(0,82,155,0.55),transparent_60%)]" />
      <div className="max-w-2xl mx-auto text-center">
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">Where&apos;s My Package?</h1>
        <p className="mt-4 text-base sm:text-lg text-blue-100">Enter your tracking number to get real-time updates. You can find it in your booking email.</p>
        {children}
      </div>
    </div>
  );
}

const searchBox = 'mt-8 flex items-center gap-2 max-w-xl mx-auto rounded-xl bg-white p-1.5 shadow-[0_16px_40px_-16px_rgba(0,0,0,0.6)]';
const trackBtn = 'inline-flex items-center justify-center gap-2 h-12 px-6 rounded-lg bg-orange-700 text-white font-semibold hover:bg-orange-800 transition-colors disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400';

/** Suspense fallback. useSearchParams forces this page to render on the client, so without a real shell the
 *  server HTML (what search engines and AI crawlers without JavaScript read) would be an empty spinner. */
function TrackShell() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <Hero>
        <div className={searchBox} aria-hidden="true">
          <Search className="ml-3 w-5 h-5 text-slate-400 flex-shrink-0" />
          <input disabled tabIndex={-1} placeholder="Enter tracking number" className="flex-1 min-w-0 h-12 bg-transparent px-1 text-base text-slate-900 placeholder:text-slate-500" />
          <span className={trackBtn}>Track</span>
        </div>
      </Hero>
      <div className="max-w-4xl mx-auto px-4 py-12"><TrackInfo /></div>
      <Footer />
    </div>
  );
}

function CopyNumber({ value }: { value: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" aria-label={done ? 'Copied' : 'Copy tracking number'} title={done ? 'Copied' : 'Copy tracking number'}
      onClick={async () => { try { await navigator.clipboard.writeText(value); setDone(true); setTimeout(() => setDone(false), 1800); } catch { /* still visible to copy by hand */ } }}
      className={`inline-flex w-8 h-8 items-center justify-center rounded-md transition-colors ${done ? 'bg-emerald-50 text-emerald-700' : 'text-slate-500 hover:bg-slate-100 hover:text-[#00529B]'} ${FOCUS}`}>
      {done ? <Check className="w-4 h-4" aria-hidden /> : <Copy className="w-4 h-4" aria-hidden />}
    </button>
  );
}

function TrackPageContent() {
  const searchParams = useSearchParams();
  const [trackingInput, setTrackingInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [trackingData, setTrackingData] = useState<any>(null);
  const [error, setError] = useState('');
  const results = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const numberParam = searchParams.get('number');
    if (numberParam) {
      const cleaned = numberParam.trim().slice(0, MAX_TRACKING_LENGTH);
      setTrackingInput(cleaned);
      handleTrack(cleaned);
    }
  }, [searchParams]);

  const handleTrack = async (number?: string) => {
    const num = (number || trackingInput).trim().slice(0, MAX_TRACKING_LENGTH);
    if (!num) { toast.error('Please enter a tracking number.'); return; }

    setLoading(true);
    setError('');
    setTrackingData(null);

    try {
      const { data } = await shipmentApi.track(num);
      setTrackingData(data.tracking);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Tracking number not found. Please check and try again.');
    } finally {
      setLoading(false);
    }
  };

  // Bring the result into view on phones, where it starts below the fold.
  useEffect(() => {
    if ((trackingData || error) && results.current && window.innerWidth < 768) {
      results.current.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    }
  }, [trackingData, error]);

  const key = trackingData ? statusKey(trackingData.status) : '';
  const stopped = key === 'cancelled' || key === 'exception' || key === 'refunded';
  const currentStep = trackingData ? getStepIndex(trackingData.status) : -1;
  const progress = currentStep <= 0 ? 0.04 : currentStep / (STATUS_STEPS.length - 1);
  const liveUrl: string | undefined = trackingData?.liveTracking?.trackingUrl;
  const history = trackingData?.statusHistory?.length ? [...trackingData.statusHistory].reverse() : [];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <Hero>
        <form role="search" onSubmit={e => { e.preventDefault(); handleTrack(); }} className={`${searchBox} focus-within:ring-2 focus-within:ring-orange-400`}>
          <Search className="ml-3 w-5 h-5 text-slate-400 flex-shrink-0" aria-hidden />
          <label htmlFor="track-input" className="sr-only">Tracking number</label>
          <input
            id="track-input"
            type="text"
            value={trackingInput}
            maxLength={MAX_TRACKING_LENGTH}
            autoComplete="off"
            spellCheck={false}
            onChange={e => setTrackingInput(e.target.value)}
            placeholder="Enter tracking number"
            className="flex-1 min-w-0 h-12 bg-transparent px-1 text-base text-slate-900 placeholder:text-slate-500 focus:outline-none tabular-nums"
          />
          {trackingInput && !loading && (
            <button type="button" onClick={() => setTrackingInput('')} aria-label="Clear" className={`p-2 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 ${FOCUS}`}>
              <X className="w-4 h-4" aria-hidden />
            </button>
          )}
          <button type="submit" disabled={loading} className={trackBtn}>
            {loading ? <Loader2 className="w-5 h-5 animate-spin" aria-label="Tracking" /> : 'Track'}
          </button>
        </form>
      </Hero>

      {/* Results */}
      <div ref={results} className="max-w-4xl mx-auto px-4 py-10 sm:py-12 scroll-mt-24" aria-live="polite">
        {loading && (
          <div className={`${card} p-6 sm:p-8 animate-pulse`} aria-hidden>
            <div className="h-4 w-32 rounded bg-slate-200" />
            <div className="mt-3 h-7 w-64 rounded bg-slate-200" />
            <div className="mt-8 h-2 rounded-full bg-slate-200" />
            <div className="mt-8 grid grid-cols-3 gap-4"><div className="h-12 rounded bg-slate-100" /><div className="h-12 rounded bg-slate-100" /><div className="h-12 rounded bg-slate-100" /></div>
          </div>
        )}

        {error && (
          <div className={`${card} p-8 text-center animate-fade-in motion-reduce:animate-none`}>
            <span className="mx-auto flex w-14 h-14 items-center justify-center rounded-full bg-red-50 text-red-600"><AlertCircle className="w-7 h-7" aria-hidden /></span>
            <p className="mt-4 text-lg font-bold text-slate-900">Shipment Not Found</p>
            <p className="mt-1 text-slate-600">{error}</p>
            {/^1Z[0-9A-Z]{16}$/i.test(trackingInput.trim()) && (
              <p className="text-slate-600 text-sm mt-3">
                This looks like a UPS number. If it was not booked on Pilot Courier, you can{' '}
                <a className="font-semibold text-[#00529B] underline underline-offset-2" target="_blank" rel="noopener noreferrer"
                  href={`https://www.ups.com/track?loc=en_CA&tracknum=${encodeURIComponent(trackingInput.trim().toUpperCase())}`}>track it on UPS</a>.
              </p>
            )}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={() => { setError(''); document.getElementById('track-input')?.focus(); }}
                className={`inline-flex items-center h-11 px-5 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-800 hover:bg-slate-50 ${FOCUS}`}>Try another number</button>
              <Link href="/contact" className={`inline-flex items-center h-11 px-5 rounded-lg text-sm font-semibold text-[#00529B] hover:bg-[#e8f0fb] ${FOCUS}`}>Contact us</Link>
            </div>
          </div>
        )}

        {trackingData && (
          <div className="space-y-5 animate-fade-in motion-reduce:animate-none">
            {/* Status */}
            <div className={`${card} overflow-hidden`}>
              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm text-slate-600">Tracking number</p>
                    <p className="mt-0.5 flex items-center gap-1 text-xl sm:text-2xl font-bold text-brand-navy break-all tabular-nums">
                      {trackingData.trackingNumber} <CopyNumber value={trackingData.trackingNumber} />
                    </p>
                  </div>
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ring-1 ring-inset ${TONE[key] || 'bg-slate-100 text-slate-800 ring-slate-200'}`}>
                    {key === 'delivered' ? <CheckCircle2 className="w-4 h-4" aria-hidden /> : <span className="w-2 h-2 rounded-full bg-current" aria-hidden />}
                    {statusText(trackingData.status)}
                  </span>
                </div>

                {/* Route, with the truck standing at the current step */}
                {trackingData.shipper && trackingData.recipient && (
                  <div className="mt-7">
                    <div className="flex items-end justify-between gap-4 text-sm">
                      <div>
                        <p className="text-xs text-slate-600">From</p>
                        <p className="font-semibold text-slate-900">{trackingData.shipper.city}{trackingData.shipper.province ? `, ${trackingData.shipper.province}` : ''}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-slate-600">To</p>
                        <p className="font-semibold text-slate-900">{trackingData.recipient.city}{trackingData.recipient.province ? `, ${trackingData.recipient.province}` : ''}</p>
                      </div>
                    </div>
                    {!stopped && (
                      <div className="relative mt-4 h-2 rounded-full bg-slate-200" role="progressbar" aria-label="Delivery progress"
                        aria-valuemin={0} aria-valuemax={STATUS_STEPS.length} aria-valuenow={currentStep + 1} aria-valuetext={STATUS_STEPS[currentStep]?.label}>
                        <div className={`absolute inset-y-0 left-0 rounded-full transition-[width] duration-1000 ease-out motion-reduce:transition-none ${key === 'delivered' ? 'bg-emerald-600' : 'bg-orange-600'}`} style={{ width: `${progress * 100}%` }} />
                        <span className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex w-9 h-9 items-center justify-center rounded-full bg-white ring-2 ring-orange-600 text-orange-700 shadow transition-[left] duration-1000 ease-out motion-reduce:transition-none"
                          style={{ left: `${progress * 100}%` }} aria-hidden>
                          {key === 'delivered' ? <CheckCircle2 className="w-5 h-5 text-emerald-700" /> : <Truck className="w-5 h-5" />}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Carrier, service, estimate */}
                <dl className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {trackingData.carrier && (
                    <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3">
                      <CarrierLogo carrier={trackingData.carrier} service={trackingData.serviceName || ''} className="w-12 h-8 flex-shrink-0" />
                      <div className="min-w-0"><dt className="text-xs text-slate-600">Carrier</dt><dd className="font-semibold text-slate-900 truncate">{trackingData.carrier}</dd></div>
                    </div>
                  )}
                  {trackingData.serviceName && (
                    <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3">
                      <Package className="w-5 h-5 text-slate-500 flex-shrink-0" aria-hidden />
                      <div className="min-w-0"><dt className="text-xs text-slate-600">Service</dt><dd className="font-semibold text-slate-900">{trackingData.serviceName}</dd></div>
                    </div>
                  )}
                  {showableDeliveryDate(trackingData.estimatedDelivery) && (
                    <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3">
                      <CalendarDays className="w-5 h-5 text-slate-500 flex-shrink-0" aria-hidden />
                      <div className="min-w-0"><dt className="text-xs text-slate-600">Est. Delivery</dt><dd className="font-semibold text-slate-900">{formatDeliveryDate(trackingData.estimatedDelivery)}</dd></div>
                    </div>
                  )}
                </dl>
              </div>

              {liveUrl && /^https?:\/\//i.test(liveUrl) && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 sm:px-8 py-4 bg-[#e8f0fb] border-t border-blue-100">
                  <p className="text-sm text-slate-700">See every scan and the latest location on the carrier&apos;s own page.</p>
                  <a href={liveUrl} target="_blank" rel="noopener noreferrer"
                    className={`inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-[#00529B] text-white text-sm font-semibold hover:bg-[#00417c] transition-colors whitespace-nowrap ${FOCUS}`}>
                    Live tracking{trackingData.carrier ? ` on ${trackingData.carrier}` : ''} <ExternalLink className="w-4 h-4" aria-hidden />
                  </a>
                </div>
              )}
            </div>

            {/* Steps */}
            {stopped ? (
              <div role="alert" className="flex gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-red-900">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" aria-hidden />
                <p className="text-sm">This shipment is <span className="font-semibold">{statusText(trackingData.status)}</span>. For help with it, please <Link href="/contact" className="font-semibold underline underline-offset-2">contact us</Link>.</p>
              </div>
            ) : (
              <div className={`${card} p-6 sm:p-8`}>
                <h2 className="text-lg font-bold text-brand-navy">Progress</h2>
                <ol className="mt-6 grid gap-y-4 md:grid-cols-6 md:gap-x-2">
                  {STATUS_STEPS.map(({ key: k, label, icon: Icon }, i) => {
                    const isDone = i < currentStep || (i === currentStep && k === 'delivered');
                    const isCurrent = i === currentStep && k !== 'delivered';
                    return (
                      <li key={k} aria-current={i === currentStep ? 'step' : undefined} className="relative flex md:flex-col items-center md:text-center gap-3 md:gap-2.5">
                        {i < STATUS_STEPS.length - 1 && (
                          <span aria-hidden className={`absolute ${i < currentStep ? 'bg-emerald-500' : 'bg-slate-200'} max-md:left-[17px] max-md:top-9 max-md:h-4 max-md:w-0.5 md:top-[17px] md:left-[calc(50%+22px)] md:right-[calc(-50%+22px)] md:h-0.5`} />
                        )}
                        <span className={`relative flex w-9 h-9 flex-shrink-0 items-center justify-center rounded-full transition-colors ${
                          isCurrent ? 'bg-orange-600 text-white ring-4 ring-orange-100'
                          : isDone ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 text-slate-400'
                        }`}>
                          {isDone ? <Check className="w-4 h-4" aria-hidden /> : <Icon className="w-4 h-4" aria-hidden />}
                          {isCurrent && <span className="absolute inset-0 rounded-full bg-orange-500/40 animate-ping motion-reduce:hidden" aria-hidden />}
                        </span>
                        <div>
                          <p className={`text-sm font-semibold ${isDone || isCurrent ? 'text-slate-900' : 'text-slate-500'}`}>{label}</p>
                          {isCurrent && <p className="text-xs font-medium text-orange-700">In Progress</p>}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}

            {/* Status History */}
            {history.length > 0 && (
              <div className={`${card} p-6 sm:p-8`}>
                <h2 className="text-lg font-bold text-brand-navy">Activity History</h2>
                <ol className="mt-5">
                  {history.map((event: any, i: number) => (
                    <li key={i} className="relative flex gap-4 pb-5 last:pb-0">
                      {i < history.length - 1 && <span aria-hidden className="absolute left-[5px] top-4 bottom-0 w-0.5 bg-slate-200" />}
                      <span aria-hidden className={`relative mt-1.5 w-3 h-3 flex-shrink-0 rounded-full ${i === 0 ? 'bg-orange-600 ring-4 ring-orange-100' : 'bg-slate-300'}`} />
                      <div className="min-w-0 flex-1 flex flex-wrap items-baseline justify-between gap-x-4">
                        <p className={`font-semibold capitalize ${i === 0 ? 'text-slate-900' : 'text-slate-700'}`}>{String(event.status).replace(/_/g, ' ')}</p>
                        <p className="text-sm text-slate-600 tabular-nums">
                          {new Date(event.timestamp).toLocaleString('en-CA', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        )}

        {!loading && !trackingData && !error && (
          <div className="text-center py-6">
            <span className="mx-auto flex w-16 h-16 items-center justify-center rounded-full bg-white border border-slate-200 text-slate-400"><Package className="w-8 h-8" aria-hidden /></span>
            <p className="mt-4 font-medium text-slate-600">Enter a tracking number to see shipment status.</p>
          </div>
        )}

        {!trackingData && !error && !loading && <TrackInfo />}
      </div>

      <Footer />
    </div>
  );
}

export default function TrackClient() {
  return (
    <Suspense fallback={<TrackShell />}>
      <TrackPageContent />
    </Suspense>
  );
}
