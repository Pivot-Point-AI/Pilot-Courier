import LegalDocument, { type LegalBlock, type LegalSection } from '@/components/legal/LegalDocument';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy — Pilot Courier',
  description: `How Pilot Courier Ltd. collects, uses, shares and protects your personal information, in line with PIPEDA.`,
  alternates: { canonical: '/privacy' },
  robots: { index: false, follow: true },
};

const p = (text: string): LegalBlock => ({ type: 'p', text });
const ul = (...items: string[]): LegalBlock => ({ type: 'ul', items });

const intro: LegalBlock[] = [
  p(`Pilot Courier Ltd. ("Pilot Courier", "we", "us", "our") respects your privacy. This Privacy Policy explains what personal information we collect, why we collect it, how we use it and share it, and how you can see or correct it. Our practices follow the Personal Information Protection and Electronic Documents Act (PIPEDA), the federal privacy law of Canada.`),
];

const sections: LegalSection[] = [
  {
    title: 'What personal information we collect',
    blocks: [
      p(`When you book a shipment or set up an account, we collect:`),
      ul(
        `your name, business name (if any), address, phone number and email address;`,
        `the sender's and receiver's names, addresses, phone numbers and email addresses;`,
        `the details of the shipment, including the contents, weight, size, value and country of origin; and`,
        `payment information at the time of a transaction.`,
      ),
      p(`Payment card information is processed by our payment provider. We do not store your full card number on our website.`),
      p(`We also collect information automatically when you use our website, including your IP address, browser type, the pages you visit, and the time and length of your visit. This information is kept in server logs.`),
      p(`We do not knowingly collect personal information from children. Our services are for people who are of the age of majority in their province or territory, or who are using the services with the permission of a parent, guardian or employer.`),
    ],
  },
  {
    title: 'Why we collect it',
    blocks: [
      p(`We collect and use your personal information to:`),
      ul(
        `provide the shipping services you ask for, including quotes, bookings, labels, pickup and delivery;`,
        `identify you and manage your account;`,
        `communicate with you about your shipment, including tracking and delivery updates;`,
        `process payments and prevent fraud;`,
        `meet legal, regulatory and customs requirements, including providing shipment information to carriers, customs brokers and government authorities as required by law;`,
        `improve our website and services; and`,
        `send you information about our services, but only if you have agreed to receive it. You can withdraw your consent at any time by contacting us.`,
      ),
    ],
  },
  {
    title: 'How we share it',
    blocks: [
      p(`We share your information with the Carrier that carries your shipment, and with customs brokers and government authorities, so that the shipment can be delivered and cleared through customs. A shipment cannot be prepared without this information.`),
      p(`We share payment information with our payment provider to process your payment.`),
      p(`We do not sell your personal information to anyone.`),
      p(`We may share information with companies that help us run our business (for example, website hosting or customer service), but only as much as they need to do their work, and they must keep it confidential.`),
      p(`We will share information with law enforcement or a government authority if we are legally required to do so, or if it is needed to protect our rights, our customers, or the public, or to prevent fraud.`),
      p(`If our business is sold or transferred, customer information may be transferred as part of the business.`),
    ],
  },
  {
    title: 'Your consent',
    blocks: [
      p(`By giving us your personal information, you consent to our collecting, using and sharing it as described in this Privacy Policy. Consent may be express (for example, by ticking a box) or implied (for example, when you give us information needed for a shipment you have asked for).`),
      p(`You may withdraw your consent at any time, subject to legal and contractual limits and reasonable notice. If you withdraw consent for information we need to provide a service, we may no longer be able to provide that service. To withdraw consent, please contact us as set out in section 9.`),
    ],
  },
  {
    title: 'How long we keep it',
    blocks: [
      p(`We keep your personal information only as long as it is needed for the purposes set out in this policy, and as long as the law requires. For example, we keep shipment and payment records for our accounts and for tax purposes. When information is no longer needed, we delete it or make it anonymous.`),
    ],
  },
  {
    title: 'How we protect it',
    blocks: [
      p(`We protect your personal information with reasonable safeguards, including SSL encryption on our website, password-protected systems, and access limited to employees and agents who need the information to do their work.`),
      p(`No method of sending information over the internet is completely secure. While we work hard to protect your information, we cannot guarantee its absolute security. If there is a breach of the security of your personal information, we will tell you as required by law so that you can take steps to protect yourself.`),
    ],
  },
  {
    title: 'Cookies',
    blocks: [
      p(`Our website uses cookies. A cookie is a small text file that identifies your browser to our servers. Cookies tell us which pages are visited and by how many visitors. They do not by themselves identify you.`),
      p(`You can set your browser to refuse cookies. However, you must have cookies enabled to book a shipment, log in to your account, or download a label.`),
    ],
  },
  {
    title: 'Accessing and correcting your information',
    blocks: [
      p(`You have the right to see the personal information we hold about you, and to ask us to correct it if it is wrong or incomplete. To do so, please contact us as set out in section 9. We will respond within a reasonable time, and as required by PIPEDA.`),
      p(`If you ask us to delete your account information, we will make reasonable efforts to delete it, but some information may remain in backups or in records we must keep by law (for example, tax records).`),
    ],
  },
  {
    title: 'Contact us — Privacy Officer',
    blocks: [
      p(`If you have a question or concern about this Privacy Policy, or if you would like to see or correct your personal information, please contact our Privacy Officer:`),
      p(`Pilot Courier Ltd., Attention: Privacy Officer, 30 Eglinton Ave W, Unit 401, Mississauga, ON L5R 3E7, Canada. Phone: 647-701-7778. Email: support@pilotcourier.com.`),
      p(`If you are not satisfied with our response, you may contact the Office of the Privacy Commissioner of Canada at 1-800-267-0441 or at www.priv.gc.ca.`),
    ],
  },
  {
    title: 'Changes to this policy',
    blocks: [
      p(`We may change this Privacy Policy from time to time. The current version will always be posted on our website. If a change is material, we will tell you by email at the address on your account. By continuing to use our services after a change, you agree to the new policy.`),
    ],
  },
];

export default function PrivacyPage() {
  return (
    <LegalDocument
      title="Privacy Policy"
      lastUpdated="November 24, 2026"
      intro={intro}
      sections={sections}
    />
  );
}
