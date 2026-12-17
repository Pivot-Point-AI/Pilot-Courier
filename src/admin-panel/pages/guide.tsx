import { PageHeader } from '@/admin-panel/components/ui';

const RULES = [
  ['Cancelled the same day as the booking, before pickup or label use', 'Full refund.'],
  ['Cancelled on a later day', 'Staff check with the carrier first. If the carrier returns its cost, refund everything. If it keeps its cost, refund only our part.'],
  ['Pickup cancelled less than 1 hour before pickup time, or driver already on the way', 'A $25 fee is taken from the refund.'],
  ['Cancelled earlier than that', 'No fee.'],
  ['After pickup', 'No automatic refund. A person reviews the case.'],
];

export default function Guide() {
  return (
    <>
      <PageHeader title="Staff guide" sub="How each task works. Refunds are always paid by a person, never automatically." />
      <div className="grid lg:grid-cols-2 gap-4">
        <section className="card p-6">
          <h2 className="font-semibold text-brand-navy mb-3">Refund rule</h2>
          <dl className="divide-y divide-slate-100">
            {RULES.map(([k, v]) => <div key={k} className="py-3"><dt className="text-[13px] font-semibold text-slate-800">{k}</dt><dd className="text-[13px] text-slate-500 mt-0.5">{v}</dd></div>)}
          </dl>
        </section>
        <div className="space-y-4">
          <section className="card p-6">
            <h2 className="font-semibold text-brand-navy mb-3">Cancel a shipment</h2>
            <ol className="list-decimal pl-5 space-y-1.5 text-[13px] text-slate-600">
              <li>Open the shipment and press <b>Cancel shipment</b>. The carrier order is cancelled first.</li>
              <li>The page shows the amount due, or says to check with the carrier.</li>
              <li>Press <b>Refund</b>, check the amount, and confirm. It goes back to the customer's card and the customer gets an email.</li>
            </ol>
          </section>
          <section className="card p-6">
            <h2 className="font-semibold text-brand-navy mb-3">Paid, but no label</h2>
            <p className="text-[13px] text-slate-600">These are in the <b>Work queue</b>. Open one and press <b>Retry label</b>. If it says the carrier gave no answer, open the carrier portal and make sure there is no order for that shipment before you confirm. Otherwise the parcel could be booked twice.</p>
          </section>
          <section className="card p-6">
            <h2 className="font-semibold text-brand-navy mb-3">Guest orders</h2>
            <p className="text-[13px] text-slate-600">A guest who paid without an account gets the label by email. If it did not arrive, open the shipment and press <b>Send label by email</b>.</p>
          </section>
          <section className="card p-6">
            <h2 className="font-semibold text-brand-navy mb-3">Changing a status by hand</h2>
            <p className="text-[13px] text-slate-600">This only edits the record. It does not tell the carrier or the customer. Use it to correct a mistake, and always add a note.</p>
          </section>
          <section className="card p-6">
            <h2 className="font-semibold text-brand-navy mb-3">Label rejected: ship date or customs code</h2>
            <p className="text-[13px] text-slate-600 mb-2">If a retry fails with <b>"Ship Date cannot be in the past"</b>, press Retry label again. The booked date is replaced with today's date automatically and the change is written in the history.</p>
            <p className="text-[13px] text-slate-600">If it says <b>"10 Digit HTS Code Required"</b>, open the shipment, use <b>Correct customs codes</b> to enter a real 10-digit code for each product (for example 6109.10.0004), save, then retry the label. This applies to UPS, FedEx, DHL, Purolator and Asendia shipments to the US.</p>
          </section>
          <section className="card p-6">
            <h2 className="font-semibold text-brand-navy mb-3">Support inbox</h2>
            <p className="text-[13px] text-slate-600"><b>Support</b> lists customers' tickets and the messages sent from the website Contact form. Open one, use <b>Reply by email</b>, then set the ticket to <b>Closed</b> or mark the message <b>handled</b>. Staff notes are never shown to customers. The orange number in the menu counts what is still open.</p>
          </section>
          <section className="card p-6">
            <h2 className="font-semibold text-brand-navy mb-3">Customers</h2>
            <p className="text-[13px] text-slate-600">Click a customer to see their shipments, totals and tickets. <b>Deactivate account</b> stops them signing in; nothing is deleted and you can reactivate at any time. Admin accounts cannot be changed from here.</p>
          </section>
          <section className="card p-6">
            <h2 className="font-semibold text-brand-navy mb-3">Shortcuts</h2>
            <p className="text-[13px] text-slate-600">Press <kbd className="px-1.5 py-0.5 rounded border border-slate-300 bg-slate-50 text-xs">/</kbd> on any page to jump to the shipment search. Press <kbd className="px-1.5 py-0.5 rounded border border-slate-300 bg-slate-50 text-xs">Esc</kbd> to close a side panel or dialog.</p>
          </section>
        </div>
      </div>
    </>
  );
}
