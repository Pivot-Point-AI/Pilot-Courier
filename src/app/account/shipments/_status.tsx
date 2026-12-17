'use client';
// Shipment status wording, colours and the cancel question, shared by the history list and the shipment page.
import { Button, Modal, Pill, type Tone } from '../_ui/kit';

export const STATUS_LABEL: Record<string, string> = {
  pending_payment:  'Pending Payment',
  paid:             'Paid',
  label_generated:  'Ready For Shipping',
  pickup_scheduled: 'Ready For Shipping',
  in_transit:       'In Transit',
  out_for_delivery: 'Out for Delivery',
  delivered:        'Delivered',
  cancelled:        'Cancelled',
  refunded:         'Refunded',
  exception:        'Exception',
};

const STATUS_TONE: Record<string, Tone> = {
  pending_payment: 'amber', paid: 'blue', label_pending: 'blue', label_generated: 'indigo', pickup_scheduled: 'indigo',
  in_transit: 'blue', out_for_delivery: 'orange', delivered: 'green', cancelled: 'red', refunded: 'gray', exception: 'red',
};

// A paid shipment whose carrier order could not be created is netParcel's "Exception".
export const effectiveStatus = (s: any): string =>
  (s.status === 'paid' || s.status === 'label_pending') && s.labelFailure ? 'exception' : s.status;

export const hasLabel = (s: any) => ['label_generated', 'pickup_scheduled', 'in_transit', 'out_for_delivery', 'delivered'].includes(s.status);
export const cancellable = (s: any) => ['pending_payment', 'paid', 'label_generated', 'pickup_scheduled'].includes(s.status);

export const StatusPill = ({ status, label }: { status: string; label?: string }) => (
  <Pill tone={STATUS_TONE[status] || 'gray'}>{label || STATUS_LABEL[status] || String(status || '').replace(/_/g, ' ')}</Pill>
);

export function CancelShipmentModal({ number, busy, onConfirm, onClose }: { number: string; busy?: boolean; onConfirm: () => void; onClose: () => void }) {
  return (
    <Modal title="Cancel this shipment?" size="sm" busy={busy} onClose={onClose} footer={<>
      <Button onClick={onClose} disabled={busy}>Keep shipment</Button>
      <Button variant="danger" onClick={onConfirm} busy={busy}>Cancel shipment</Button>
    </>}>
      <p className="text-sm text-slate-700">Shipment <span className="font-semibold text-slate-900">{number}</span> will be cancelled.</p>
    </Modal>
  );
}
