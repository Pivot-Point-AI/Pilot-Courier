'use client';
import { customerEmail, customerName, money, when } from '@/admin-panel/lib/api';
import { StatusBadge } from './ui';

/** The one shipments table, used by the Shipments page and the Work queue. */
export default function ShipmentTable({ rows, onOpen, showCancellation = false, compact = false }: { rows: any[]; onOpen: (s: any) => void; showCancellation?: boolean; compact?: boolean }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead><tr className="border-b border-[color:var(--line)] bg-slate-50/70">
          {['Shipment', 'Customer', 'Route', 'Carrier', 'Amount', showCancellation ? 'Refund' : 'Status', 'Created'].filter(h => !(compact && (h === 'Route' || h === 'Carrier'))).map(h => <th key={h} className="th">{h}</th>)}
        </tr></thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map(s => {
            const c = s.cancellation || {};
            return (
              <tr key={s._id} tabIndex={0} className="row-link" onClick={() => onOpen(s)} onKeyDown={e => { if (e.key === 'Enter') onOpen(s); }}>
                <td className="td font-mono text-xs font-semibold text-brand-navy whitespace-nowrap">{s.shipmentNumber}</td>
                <td className="td"><p className="font-semibold text-slate-800">{customerName(s)}</p><p className="text-xs text-slate-400">{customerEmail(s)}</p></td>
                {!compact && <td className="td text-slate-600 whitespace-nowrap">{s.shipper?.city}, {s.shipper?.province} <span className="text-slate-300">→</span> {s.recipient?.city}, {s.recipient?.province}</td>}
                {!compact && <td className="td whitespace-nowrap">{s.selectedRate?.carrierName}</td>}
                <td className="td font-semibold whitespace-nowrap">{money(s.payment?.amount, s.payment?.currency)}</td>
                <td className="td">
                  {showCancellation
                    ? (c.needsReview ? <span className="text-amber-700 font-semibold text-xs">Check with carrier</span> : <span className="text-xs text-slate-700 font-semibold">{money(c.refundAmount, s.payment?.currency)} due</span>)
                    : <StatusBadge status={s.status} />}
                </td>
                <td className="td text-xs text-slate-400 whitespace-nowrap">{when(s.createdAt)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
