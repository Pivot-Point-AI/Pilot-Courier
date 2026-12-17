import { formatDeliveryDate, formatTransit, showableDeliveryDate } from '@/lib/rate-display';
import CarrierLogo from '@/components/CarrierLogo';
import type { Rate } from '@/lib/api';
import { useAppliedSettings } from '@/lib/user-settings';
import { retailPriceToShow } from '@/lib/rate-display';

export function RateCard({ rate, selected, onSelect }: { rate: Rate; selected: boolean; onSelect: () => void }) {
  const showRetail = useAppliedSettings()?.showRetailPrices === true;
  const retail = showRetail ? retailPriceToShow(rate) : null;
  return (
    <label className={`flex flex-wrap sm:flex-nowrap items-center gap-4 p-4 rounded-lg border-2 cursor-pointer transition-all ${selected ? 'border-brand-orange bg-orange-50' : 'border-gray-200 hover:border-gray-300 bg-white'}`}>
      <input type="radio" checked={selected} onChange={onSelect} className="sr-only" />
      <CarrierLogo carrier={rate.carrierName} service={rate.serviceName} className="w-24 h-10" />
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-gray-800 text-sm">{rate.serviceName}{rate.dropOffOnly && <span className="ml-2 text-[11px] font-semibold text-red-600">Drop-off only</span>}</p>
        <p className="text-xs text-gray-400">{[formatTransit(rate.transitDays, rate.serviceName, rate.transitDaysUnit), showableDeliveryDate(rate.estimatedDelivery) ? `Est. ${formatDeliveryDate(rate.estimatedDelivery!)}` : null].filter(Boolean).join(' · ') || 'Delivery time not provided'}</p>
      </div>
      <div className="flex items-center gap-3 flex-wrap sm:flex-nowrap flex-shrink-0 w-full sm:w-auto justify-between sm:justify-end">
        <div className="flex items-center gap-2">
          {rate.isCheapest && <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">Best Value · Cheapest{rate.currency ? ` in ${rate.currency}` : ''}</span>}
          {rate.isFastest && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">Fastest</span>}
        </div>
        <div className="text-right">
          <p className="font-bold text-lg text-brand-navy">${rate.totalCharge.toFixed(2)} <span className="text-xs font-normal text-gray-400">{rate.currency}</span></p>
          {retail !== null && <p className="text-xs text-gray-400 line-through">Retail ${retail.toFixed(2)}</p>}
        </div>
        <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 ${selected ? 'border-brand-orange bg-brand-orange' : 'border-gray-300'}`}>
          {selected && <div className="w-2.5 h-2.5 bg-white rounded-full m-auto mt-0.5" />}
        </div>
      </div>
    </label>
  );
}
