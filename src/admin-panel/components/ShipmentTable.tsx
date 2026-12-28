'use client';
import { Fragment } from 'react';
import { customerEmail, customerName, money, when } from '@/admin-panel/lib/api';
import { StatusBadge } from './ui';

/** The one shipments table, used by the Shipments page and the Work queue. */
export default function ShipmentTable({ rows, onOpen, showCancellation = false, compact = false }: { rows: any[]; onOpen: (s: any) => void; showCancellation?: boolean; compact?: boolean }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead><tr className="border-b border-[color:var(--line)] bg-slate-50/70">
          {['Shipment', 'Customer', 'Route', 'Carrier', 'Amount', showCancellation ? 'Refund' : 'Status', 'Created'].filter(h => !(compact && (h === 'Route' || h === 'Carrier'))).map(h => <th key={h} className="th px-2.5 text-[10px]">{h}</th>)}
        </tr></thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map(s => {
            const c = s.cancellation || {};
            return (
              <tr key={s._id} tabIndex={0} className="row-link" onClick={() => onOpen(s)} onKeyDown={e => { if (e.key === 'Enter') onOpen(s); }}>
                <td className="td px-2.5 py-2.5 text-[11px] font-mono font-semibold text-brand-navy whitespace-nowrap">{s.shipmentNumber}</td>
                <td className="td px-2.5 py-2.5 text-xs"><p className="font-semibold text-slate-800">{customerName(s)}</p><p className="text-[11px] text-slate-400 max-w-[200px] truncate" title={customerEmail(s)}>{customerEmail(s)}</p></td>
                {!compact && <td className="td px-2.5 py-2.5 text-xs text-slate-600"><span className="whitespace-nowrap">{s.shipper?.city}, {s.shipper?.province}</span> <span className="whitespace-nowrap"><span className="text-slate-300">→</span> {s.recipient?.city}, {s.recipient?.province}</span></td>}
                {!compact && <td className="td px-2.5 py-2.5 text-xs whitespace-nowrap">{s.selectedRate?.carrierName}</td>}
                <td className="td px-2.5 py-2.5 text-xs font-semibold whitespace-nowrap">{money(s.payment?.amount, s.payment?.currency)}</td>
                <td className="td px-2.5 py-2.5 text-xs">
                  {showCancellation
                    ? (c.needsReview ? <span className="text-amber-700 font-semibold text-xs">Check with carrier</span> : <span className="text-xs text-slate-700 font-semibold">{money(c.refundAmount, s.payment?.currency)} due</span>)
                    : <StatusBadge status={s.status} />}
                </td>
                <td className="td px-2.5 py-2.5 text-[11px] text-slate-400">{when(s.createdAt).split(/, (?=\d{1,2}:)/).map((part, i) => <Fragment key={i}>{i > 0 && ', '}<span className="whitespace-nowrap">{part}</span></Fragment>)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
