import LegalDocument, { type LegalBlock, type LegalSection } from '@/components/legal/LegalDocument';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Terms and Conditions',
  description: 'The terms and conditions for using pilotcourier.com and booking courier and shipping services with Pilot Courier Ltd.',
  path: '/terms',
  noindex: true,
});

const p = (text: string): LegalBlock => ({ type: 'p', text });
const ul = (...items: string[]): LegalBlock => ({ type: 'ul', items });

const intro: LegalBlock[] = [
  p(`These Terms and Conditions ("Terms") govern your use of the website pilotcourier.com (the "Website") and the courier and shipping services provided by Pilot Courier Ltd. ("Pilot Courier", "we", "us", "our"). By using the Website or booking a shipment with us, you agree to these Terms. If you do not agree, please do not use the Website or our services.`),
];

const sections: LegalSection[] = [
  {
    title: 'Who we are',
    blocks: [
      p(`Pilot Courier Ltd. is a courier company based in Mississauga, Ontario, Canada. Our office is at 30 Eglinton Ave W, Unit 401, Mississauga, ON L5R 3E7, Canada. Phone: 647-701-7778 and 1-888-200-1845. Email: support@pilotcourier.com. Website: pilotcourier.com.`),
      p(`We arrange the carriage of documents and parcels within Canada and around the world through third-party carriers, including FedEx, UPS, DHL, Purolator, Canpar, Canada Post, ICS Courier, Loomis Express and GLS (each a "Carrier"). We are not the Carrier. The Carrier carries your shipment; we arrange the booking, the label and the payment on your behalf.`),
    ],
  },
  {
    title: 'Your agreement with us and with the Carrier',
    blocks: [
      p(`By booking a shipment you agree to these Terms and to the terms and conditions of the Carrier that carries your shipment. If there is a conflict between these Terms and the Carrier's terms about the carriage itself (for example, liability for loss or damage), the Carrier's terms will apply to the carriage.`),
      p(`We may change these Terms from time to time. The version on the Website at the time you book is the version that applies to your booking.`),
    ],
  },
  {
    title: 'Quotes and prices',
    blocks: [
      p(`A quote is an estimate based on the information you give us: the weight, the size, the pickup and delivery addresses, and the contents. The final charge is based on the higher of the actual (scale) weight and the dimensional (volumetric) weight, using the Carrier's formula.`),
      p(`Prices on the Website are in Canadian dollars (CAD) and include applicable taxes unless we say otherwise. Duties and taxes for international shipments are not included unless you have selected a service that includes them (for example, DDP).`),
      p(`If the Carrier measures or weighs your shipment and finds it heavier or larger than you declared, the Carrier may charge an adjustment. You agree to pay any such adjustment, even after the shipment has been delivered. The Carrier's measurement is final for billing.`),
      p(`Delivery times shown on the Website are estimates given by the Carrier. They are not guarantees. We are not liable for delays caused by the Carrier, customs, weather, or events outside our control.`),
    ],
  },
  {
    title: 'Booking, labels and pickup',
    blocks: [
      p(`A booking is complete when you have paid and we have issued a shipping label (air waybill). Labels are for one shipment only and cannot be reused.`),
      p(`You must print the label and attach it securely to the parcel, or drop the parcel at the location we tell you. If you ask for a pickup, please make the parcel ready at the agreed time and place. If the Carrier cannot collect the parcel because it is not ready, or the address is wrong, a further pickup charge may apply.`),
      p(`You are responsible for the information on the label. Please check it before the parcel is collected. If the information is wrong, please tell us at once.`),
    ],
  },
  {
    title: 'Payment',
    blocks: [
      p(`Payment is due when you book, unless we have agreed otherwise in writing.`),
      p(`Website checkout accepts card payments through Stripe or PayPal when available.`),
      p(`If the Carrier finds your shipment weighs more than booked, you authorize Pilot Courier to save your payment method securely with the payment provider and charge it later for the weight adjustment, including applicable service charges, using the original payment method, including PayPal when available. We will email the booked weight, carrier weight and amount charged. We record your agreement at checkout. A later charge is subject to the payment provider's required authorization.`),
      p(`If a payment is not made on time, we may charge interest of 1.5% per month (19.56% per year) on the amount owed, or the highest rate allowed by law, whichever is lower. We may also suspend your account until the amount is paid. You will pay our reasonable costs of collecting an overdue amount, including collection and legal fees.`),
    ],
  },
  {
    title: 'Your responsibilities',
    blocks: [
      p(`You must give us complete, accurate and truthful information, including:`),
      ul(
        `the true weight and size of each parcel after packing;`,
        `the number of parcels and the type of packaging;`,
        `a clear description of the contents, what each item is made of, and its intended use. Generic words such as "gift", "samples" or "parts" are not enough;`,
        `the true value of the goods, in the correct currency;`,
        `the country where the goods were made, and any claim for preferential treatment under a free trade agreement;`,
        `the correct Harmonized System (HS) code for each item;`,
        `the reason for export (for example, sale, gift, sample or return);`,
        `the correct duties and taxes terms (for example, DDP or DAP) and who will pay them; and`,
        `complete and correct sender, receiver and importer details, including any tax or business identification number required by the destination country.`,
      ),
      p(`You must pack the goods properly so they can travel safely, and you must follow the Carrier's packaging rules. We are not responsible for damage caused by poor packaging.`),
      p(`You are responsible for knowing the import and export rules of the country you are shipping to. If a shipment is delayed, held, seized or destroyed by customs or another authority because the information was wrong or incomplete, you are responsible for all costs, including return charges, duties, taxes, fines and storage.`),
    ],
  },
  {
    title: 'Items we do not carry (prohibited and restricted items)',
    blocks: [
      p(`We do not carry:`),
      ul(
        `dangerous goods or hazardous materials regulated by IATA, ICAO or the Canada Transportation of Dangerous Goods Act, including lithium batteries shipped on their own, flammable liquids, explosives, gases and corrosive substances;`,
        `illegal goods or counterfeit goods;`,
        `cash, coins, bank cards, cheques or negotiable instruments;`,
        `jewellery, precious stones or precious metals above the Carrier's limit, unless declared and accepted in writing;`,
        `live animals;`,
        `perishable goods, unless packed to the Carrier's rules and accepted in writing;`,
        `firearms, ammunition or weapons;`,
        `human or animal remains; or`,
        `any item that breaks the law of Canada or the law of the destination country.`,
      ),
      p(`If you ship a prohibited item, we may refuse, hold, return or dispose of the shipment. You will pay all costs. We will not be liable for any loss or damage to a prohibited item.`),
    ],
  },
  {
    title: 'Customs, duties and taxes',
    blocks: [
      p(`For international shipments, you (or the receiver, as agreed) must pay all customs duties, taxes, brokerage fees and other charges. If you choose a service where duties and taxes are paid in advance (DDP), the amount we quote is an estimate. If the actual duties or taxes are higher, you must pay the difference.`),
      p(`We do not guarantee that a shipment will clear customs. Customs may inspect, hold, delay, return or destroy a shipment. We are not liable for any such action, or for any duties, taxes, fines or penalties.`),
    ],
  },
  {
    title: 'Delivery, delays and undeliverable shipments',
    blocks: [
      p(`Delivery times are estimates. A delivery date is not a guarantee unless the Carrier's service is expressly guaranteed and we have told you so in writing.`),
      p(`If a shipment cannot be delivered (for example, the receiver refuses it, the address is wrong, or customs will not release it), we will tell you. The shipment may be returned to you. You will pay the return charges and any storage charges.`),
      p(`If a shipment is refused at the border or returned, you are still responsible for the original shipping charge.`),
    ],
  },
  {
    title: 'Cancellations and refunds',
    blocks: [
      p(`The same cancellation and refund rules apply to card and PayPal payments. Refunds are returned through the original payment method.`),
      p(`If you cancel a shipment on the same day you booked it, before the Carrier has collected the parcel and before the label has been used, we will refund the full shipping charge. This refund is paid automatically when you cancel and the Carrier confirms the cancellation, or when no label was ever produced. If the Carrier cannot confirm the cancellation, our team reviews and processes the refund manually.`),
      p(`If you cancel on a later day, we first check with the Carrier. If the Carrier returns the shipping cost, we refund the full shipping charge. If the Carrier keeps its cost, we refund our own service charge only (the part of the price that is not the Carrier's cost).`),
      p(`A fee of $25 applies only to a pickup that is cancelled less than 1 hour before the pickup time, or after the driver is already on the way. If you cancel a pickup earlier than that, there is no fee.`),
      p(`After the Carrier has collected the parcel, no refund is made automatically. A person from our team will review the request.`),
      p(`If a shipment is delayed, the Carrier's terms decide whether any refund applies. Delivery times are estimates, and a delay alone does not give a right to a refund unless the service was guaranteed.`),
      p(`Carrier adjustments (section 3) may still be charged after a cancellation if the Carrier has already measured or moved the parcel.`),
    ],
  },
  {
    title: 'Loss, damage and claims',
    blocks: [
      p(`If a shipment is damaged, please tell us within 7 days of delivery. If a shipment is lost, please tell us within 30 days of the ship date. Please send photos of the damage and the packaging, the shipping label, the invoice for the goods, and the packing list. If you do not tell us in time, we may not be able to claim from the Carrier, and your claim may be refused.`),
      p(`We will file the claim with the Carrier on your behalf. The Carrier's terms decide the claim, including how much is paid and how long it takes. We do not offer insurance of our own. If you buy insurance through the Carrier, the Carrier's insurance terms apply.`),
      p(`The value you declare is not insurance. Declaring a higher value does not insure the shipment unless you have bought insurance and the Carrier has accepted it.`),
    ],
  },
  {
    title: 'Our liability',
    blocks: [
      p(`We arrange carriage through third-party Carriers. We are not liable for loss, damage, delay or failure to deliver caused by the Carrier, customs, weather, or any event outside our reasonable control.`),
      p(`In no case will our total liability to you for any shipment be more than the amount you paid us for that shipment.`),
      p(`We will not be liable for any indirect, special, incidental or consequential loss, including loss of profits, loss of business, or loss of use, even if we were told such a loss might happen.`),
      p(`Nothing in these Terms limits any liability that cannot be limited by law.`),
    ],
  },
  {
    title: 'Your indemnity (you protect us)',
    blocks: [
      p(`You agree to compensate us, our officers, employees and agents for any loss, cost, fine, penalty, duty, tax or legal fee that arises because the information you gave us was wrong or incomplete, or because you broke these Terms, the Carrier's terms, or any customs, export, sanctions or dangerous goods law.`),
    ],
  },
  {
    title: 'Force majeure',
    blocks: [
      p(`We will not be liable for any delay or failure to perform our obligations if it is caused by an event outside our reasonable control, including a natural disaster, war, terrorism, pandemic, strike, government action, or a failure of the Carrier.`),
    ],
  },
  {
    title: 'Changes to the Website and the services',
    blocks: [
      p(`We may change the Website, the services or the prices at any time. We will post the current prices and terms on the Website. A booking you have already paid for will not be affected by a later price change.`),
    ],
  },
  {
    title: 'Ending the service',
    blocks: [
      p(`We may suspend or end your account at once, without notice, if you break these Terms, give false information, or do not pay an amount you owe. Any amount you owe remains due. Sections that should continue after the end (including liability, indemnity and payment) will continue.`),
    ],
  },
  {
    title: 'Disputes',
    blocks: [
      p(`If there is a dispute, we will first try to resolve it by talking with you in good faith. Please contact us at support@pilotcourier.com or 647-701-7778.`),
      p(`If we cannot resolve the dispute within 30 days, it will be resolved by binding arbitration in the Province of Ontario, under the rules of the Arbitration and Mediation Institute of Ontario, by one arbitrator. The arbitrator's decision will be final, and there will be no appeal.`),
      p(`These Terms are governed by the laws of the Province of Ontario and the federal laws of Canada that apply in Ontario.`),
    ],
  },
  {
    title: 'General',
    blocks: [
      p(`If any part of these Terms is found to be unenforceable by a court, the rest of the Terms will still apply.`),
      p(`These Terms are the whole agreement between you and us about the services. They replace any earlier agreement about the same services.`),
      p(`If you have a question about these Terms, please contact us at support@pilotcourier.com or 647-701-7778.`),
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalDocument
      title="Terms and Conditions"
      lastUpdated="December 15, 2026"
      intro={intro}
      sections={sections}
    />
  );
}
