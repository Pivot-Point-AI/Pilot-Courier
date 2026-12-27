'use client';
import { useAppliedSettings } from './user-settings';

// English / French for the signed-in chrome (header, account tabs, Settings page). Pages not listed here stay in English.
const DICT = {
  quickQuote: { en: 'Quick Quote', fr: 'Soumission rapide' },
  rateShip: { en: 'Rates & Ship', fr: 'Tarifs et expédition' },
  history: { en: 'History & Tracking', fr: 'Historique et suivi' },
  myAccount: { en: 'My Account', fr: 'Mon compte' },
  welcome: { en: 'Welcome', fr: 'Bienvenue' },
  settings: { en: 'Settings', fr: 'Paramètres' },
  signOut: { en: 'Sign out', fr: 'Se déconnecter' },
  adminDashboard: { en: 'Admin Dashboard', fr: 'Tableau de bord admin' },
  singleShipment: { en: 'Single Shipment', fr: 'Expédition unique' },
  bulkShipping: { en: 'Bulk Shipping', fr: 'Expédition en lot' },
  tabPayment: { en: 'Account / Payment', fr: 'Compte / Paiement' },
  tabAddresses: { en: 'Address Book', fr: "Carnet d'adresses" },
  tabInvoices: { en: 'Invoices', fr: 'Factures' },
  tabStores: { en: 'Stores', fr: 'Boutiques' },
  tabCarriers: { en: 'Carriers', fr: 'Transporteurs' },
  tabProducts: { en: 'Products', fr: 'Produits' },
  tabPackages: { en: 'Packages', fr: 'Colis' },
  tabQuotes: { en: 'Saved Quotes', fr: 'Soumissions enregistrées' },
  tabTickets: { en: 'Tickets', fr: 'Billets' },
  systemSettings: { en: 'System Settings', fr: 'Paramètres du système' },
  language: { en: 'Language / Langue', fr: 'Language / Langue' },
  showSteps: { en: 'Show steps remaining in shipping process?', fr: "Afficher les étapes restantes du processus d'expédition?" },
  yes: { en: 'Yes', fr: 'Oui' },
  noSteps: { en: "No, don't display steps", fr: "Non, ne pas afficher les étapes" },
  defaultPage: { en: 'Select default page after Login', fr: 'Choisir la page par défaut après la connexion' },
  notify: { en: 'Send shipping confirmation e-mails to recipient?', fr: "Envoyer les courriels de confirmation d'expédition au destinataire?" },
  notifyYes: { en: 'Yes, Send to Recipient', fr: 'Oui, envoyer au destinataire' },
  notifyNo: { en: 'No, I will send my own confirmation e-mail', fr: "Non, j'enverrai mon propre courriel de confirmation" },
  unit: { en: 'Unit of Measurement', fr: 'Unité de mesure' },
  metric: { en: 'Metric (cm) / (kg)', fr: 'Métrique (cm) / (kg)' },
  imperial: { en: 'Imperial (in) / (lb)', fr: 'Impérial (po) / (lb)' },
  labelSize: { en: 'Preferred Label Size', fr: "Format d'étiquette préféré" },
  label4x6: { en: '4 x 6 Inch Thermal', fr: '4 x 6 pouces thermique' },
  labelLetter: { en: '8.5 x 11 Inch Letter', fr: '8,5 x 11 pouces (lettre)' },
  shopify: { en: 'Shopify | Add Estimated Duties & Taxes at Checkout', fr: 'Shopify | Ajouter les droits et taxes estimés au paiement' },
  no: { en: 'No', fr: 'Non' },
  skipPayment: { en: 'Skip Payment Confirmation Page?', fr: 'Ignorer la page de confirmation du paiement?' },
  skipPaymentNote: { en: "The payment page can't be skipped because 3D Secure verification is enabled for your account.", fr: "La page de paiement ne peut pas être ignorée, car la vérification 3D Secure est activée pour votre compte." },
  skipPaymentNoCard: { en: 'Save a card under My Account / Payment first; until then the payment page is shown.', fr: "Enregistrez d'abord une carte sous Mon compte / Paiement; d'ici là, la page de paiement est affichée." },
  addressValidation: { en: 'Address Validation Service', fr: "Service de validation d'adresse" },
  enabled: { en: 'Enabled', fr: 'Activé' },
  disabled: { en: 'Disabled', fr: 'Désactivé' },
  retail: { en: 'Show Retail Prices on Rates Page?', fr: 'Afficher les prix de détail sur la page des tarifs?' },
  save: { en: 'Save Settings', fr: 'Enregistrer les paramètres' },
  saving: { en: 'Saving…', fr: 'Enregistrement…' },
  saved: { en: 'Settings saved.', fr: 'Paramètres enregistrés.' },
  unsavedChanges: { en: 'You have unsaved changes', fr: 'Vous avez des modifications non enregistrées' },
  saveFailed: { en: 'Could not save settings.', fr: "Impossible d'enregistrer les paramètres." },
} as const;

export type I18nKey = keyof typeof DICT;

export function useT() {
  const lang = useAppliedSettings()?.language === 'fr' ? 'fr' : 'en';
  return (key: I18nKey): string => DICT[key][lang];
}
