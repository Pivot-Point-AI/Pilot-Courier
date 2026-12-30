'use client';
import { isPostalFormatValid } from '@/lib/postal';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { DropOffLink } from './_components/DropOffLink';
import { prepareRates, formatTransit } from '@/lib/rate-display';
import { shipmentApi, paymentApi, authApi, configApi } from '@/lib/api';
import { torontoDate } from '@/lib/dates';
import type { Rate, Address } from '@/lib/api';
import { Loader2, CheckCircle2, Download, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/lib/store';
import { Elements } from '@stripe/react-stripe-js';

import { getStripePromise } from './_lib/stripe';
import { type PkgRow, type ProductRow, mkPkg, mkProduct, DEFAULT_SHIPPER, DEFAULT_RECIPIENT } from './_lib/types';
import { tidyNumber } from '@/lib/number';
import { normalizeHsCode, requiresTenDigitHts, hasTenDigits } from '@/lib/hs-code';
import { MAX_PACKAGES, ENVELOPE_MAX_WEIGHT, CUSMA_COUNTRIES, isSection232Restricted } from './_lib/constants';
import { type BookingDraft, type PickupPreference, DRAFT_VERSION, draftKey, pickupPrefKey, readLocal, writeLocal, removeLocal } from './_lib/local-draft';
import { StepBar } from './_components/StepBar';
import { useAppliedSettings } from '@/lib/user-settings';
// import { ShipmentModeTabs } from './_components/ShipmentModeTabs'; // hidden for now, see below
import { ShipmentDetailsStep } from './_components/ShipmentDetailsStep';
import { RateCard } from './_components/RateCard';
import { StripePaymentForm } from './_components/StripePaymentForm';
import { SavedCardPay } from './_components/SavedCardPay';
import { useSavedCards } from '@/lib/saved-cards';
import { PayPalPaymentForm } from './_components/PayPalPaymentForm';
import { GuestClaimPanel } from './_components/GuestClaimPanel';
import { guestFlowAvailable, readGuestSession, writeGuestSession, clearGuestSession, looksLikeEmail } from '@/lib/guest';

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function BookingClient() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const appliedSettings = useAppliedSettings(); // null until the person has saved System Settings
  const savedCards = useSavedCards(); // enabled stays false unless the server has saved cards switched on
  // One-click card payment: only for a signed-in person who chose "Skip Payment Confirmation Page" and has a saved card.
  const savedCard = isAuthenticated && savedCards.enabled && appliedSettings?.skipPayment === true ? savedCards.defaultCard : null;
  const [savedMode, setSavedMode] = useState(false);
  const [step, setStep] = useState(0); // 0=details, 1=quote, 2=review, 3=label

  // Addresses
  const [shipper, setShipper] = useState<Address>({ ...DEFAULT_SHIPPER });
  const [recipient, setRecipient] = useState<Address>({ ...DEFAULT_RECIPIENT });

  // Packages
  const [packages, setPackages] = useState<PkgRow[]>([mkPkg()]);
  const [weightUnit, setWeightUnit] = useState<'lbs' | 'kg'>('kg');
  const [dimUnit, setDimUnit] = useState<'in' | 'cm'>('cm');
  const [packagingType, setPackagingType] = useState('My Packaging');

  // Product Information (customs invoice) — required for international shipments
  const [products, setProducts] = useState<ProductRow[]>([mkProduct()]);
  const [taxType, setTaxType] = useState('');
  const [invoiceCurrency, setInvoiceCurrency] = useState<'CAD' | 'USD' | 'EUR'>('CAD');

  // Pickup & services
  const [pickupMethod, setPickupMethod] = useState<'schedule_pickup' | 'drop_off'>('drop_off');
  const [pickupDate, setPickupDate] = useState('');
  const [pickupLocation, setPickupLocation] = useState('Front Door');
  const [pickupInstructions, setPickupInstructions] = useState('');
  const [readyHour, setReadyHour] = useState('15');
  const [readyMin, setReadyMin] = useState('30');
  const [closeHour, setCloseHour] = useState('18');
  const [closeMin, setCloseMin] = useState('00');
  const [signatureType, setSignatureType] = useState('none');
  const [saturdayDelivery, setSaturdayDelivery] = useState(false);
  const [holdForPickup, setHoldForPickup] = useState(false);
  const [references, setReferences] = useState([{ name: '', value: '' }]);
  const [savePickupPref, setSavePickupPref] = useState(false);

  // Address book + recipient notification
  const [saveShipperToBook, setSaveShipperToBook] = useState(false);
  const [saveRecipientToBook, setSaveRecipientToBook] = useState(false);
  const [notifyRecipient, setNotifyRecipient] = useState(true);

  // System Settings: starting values only. Skipped for anyone who never saved the Settings page, and the
  // units are left alone when the form was filled from a Quick Quote (it carries its own units).
  const settingsApplied = useRef(false);
  useEffect(() => {
    if (settingsApplied.current || !appliedSettings) return;
    settingsApplied.current = true;
    setNotifyRecipient(appliedSettings.notifyRecipient);
    if (!sessionStorage.getItem('pc_quote_form')) {
      setWeightUnit(appliedSettings.unit === 'imperial' ? 'lbs' : 'kg');
      setDimUnit(appliedSettings.unit === 'imperial' ? 'in' : 'cm');
    }
  }, [appliedSettings]);

  // Draft saved in this browser, offered for restore on arrival
  const [pendingDraft, setPendingDraft] = useState<BookingDraft | null>(null);

  // Quote results
  const [rates, setRates] = useState<Rate[]>([]);
  const [selectedRate, setSelectedRate] = useState<Rate | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);

  // Keep selectedRate in sync with the current service and currency so a stale
  // object from an earlier fetch/resume never shows a different price than the rates list.
  useEffect(() => {
    if (!rates.length) return;
    setSelectedRate(prev => {
      const match = prev && rates.find(r => r.serviceCode === prev.serviceCode && r.currency === prev.currency && r.carrierId === prev.carrierId);
      return match || rates.find(r => r.isCheapest) || rates[0];
    });
  }, [rates]);

  // Booking result
  const [bookLoading, setBookLoading] = useState(false);
  const [createdId, setCreatedId] = useState('');
  const [createdNumber, setCreatedNumber] = useState('');
  const [labelBase64, setLabelBase64] = useState('');
  const [clientSecret, setClientSecret] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'stripe' | 'paypal'>('stripe');
  const [paypalClientId, setPaypalClientId] = useState('');
  const [paypalOrderId, setPaypalOrderId] = useState('');
  const [acceptWeightAdjustment, setAcceptWeightAdjustment] = useState(false);
  const [amountDue, setAmountDue] = useState<{ amount: number; currency: string } | null>(null);
  const [trackingNumber, setTrackingNumber] = useState('');
  // Card payment. `paymentTxId` is set the moment Stripe reports the card charged; from then on the
  // booking must never be replaced or paid again, only confirmed (confirm-payment is safe to repeat).
  const [paymentTxId, setPaymentTxId] = useState('');
  const [confirmFailed, setConfirmFailed] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [shipmentStatus, setShipmentStatus] = useState('');

  // Guest checkout. `guestAllowed` is null while the server is asked, then true/false. The server still decides
  // at booking time; this only chooses between the guest flow and the sign-in page.
  const [mounted, setMounted] = useState(false);
  const [guestAllowed, setGuestAllowed] = useState<boolean | null>(null);
  const [guestToken, setGuestToken] = useState('');
  const [guestEmail, setGuestEmail] = useState<string | undefined>(undefined);
  const [guestPhone, setGuestPhone] = useState<string | undefined>(undefined);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [trap, setTrap] = useState(''); // hidden spam-trap field: people never fill it in
  const [guestError, setGuestError] = useState('');
  const guestFlow = !isAuthenticated && guestAllowed === true;

  useEffect(() => { setMounted(true); }, []);
  useEffect(() => {
    configApi.getPublic().then(({ data }) => setPaypalClientId(data.paypalClientId || '')).catch(() => {});
  }, []);
  useEffect(() => {
    if (isAuthenticated) return;
    let cancelled = false;
    guestFlowAvailable().then(ok => { if (!cancelled) setGuestAllowed(ok); });
    return () => { cancelled = true; };
  }, [isAuthenticated]);

  // Returns a guest to where they were: an unpaid booking goes back to the card form, a paid one to "unlock your label".
  const resumeGuestBooking = async (hasFreshQuote: boolean) => {
    const saved = readGuestSession();
    if (!saved) return;
    if (!saved.paid && hasFreshQuote) { clearGuestSession(); return; } // a new quote replaces an unpaid booking
    setCreatedId(saved.shipmentId);
    setCreatedNumber(saved.shipmentNumber);
    setGuestToken(saved.token);
    if (saved.trackingNumber) setTrackingNumber(saved.trackingNumber);
    if (saved.paid) { setStep(4); return; }
    if (saved.paymentMethod === 'paypal') {
      setPaymentMethod('paypal');
      try {
        const { data } = await paymentApi.createPayPalOrder(saved.shipmentId, saved.token);
        setPaypalOrderId(data.orderId);
        setAmountDue({ amount: data.amount, currency: data.currency });
        if (['APPROVED', 'COMPLETED'].includes(data.orderStatus)) { setPaymentTxId(data.orderId); setConfirmFailed(true); }
        setStep(3);
      } catch { toast.error('Unable to restore PayPal checkout. Please contact support with your order number.'); }
      return;
    }
    try {
      const { data } = await paymentApi.createStripeIntent(saved.shipmentId, saved.token);
      setClientSecret(data.clientSecret);
      setAmountDue({ amount: data.amount, currency: data.currency });
      setStep(3);
    } catch (err: any) {
      if (err?.response?.status === 409) {
        // The shipment is no longer waiting for payment: the card was charged but the page never heard back.
        writeGuestSession({ ...saved, paid: true });
        setStep(4);
      } else {
        clearGuestSession();
        setCreatedId(''); setCreatedNumber(''); setGuestToken('');
      }
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      if (guestAllowed === null) return; // still asking the server
      if (!guestAllowed) {
        sessionStorage.setItem('pc_redirect_after_login', '/booking');
        router.push('/auth/login?next=/booking');
        return;
      }
    }

    // Pre-fill from quote form if coming from quick quote or a resumed saved quote
    const savedForm = sessionStorage.getItem('pc_quote_form');
    const savedRate = sessionStorage.getItem('pc_selected_rate');
    const savedRates = sessionStorage.getItem('pc_booking_rates');

    if (savedForm) {
      const f = JSON.parse(savedForm);
      setShipper(prev => ({
        ...prev,
        postalCode: f.originPostal || '',
        city: f.originCity || '',
        province: f.originProvince || '',
        country: f.originCountry || prev.country || 'CA',
        isResidential: f.originResidential ?? prev.isResidential,
        addressType: f.shipperType || prev.addressType,
        name: f.originName || prev.name,
        company: f.originCompany || prev.company,
        street: f.originStreet || prev.street,
        street2: f.originStreet2 || prev.street2,
        phone: f.originPhone || prev.phone,
        email: f.originEmail || prev.email,
      }));
      setRecipient(prev => ({
        ...prev,
        postalCode: f.destinationPostal || '',
        city: f.destinationCity || '',
        province: f.destinationProvince || '',
        country: f.destinationCountry || 'CA',
        isResidential: f.destinationResidential ?? prev.isResidential,
        addressType: f.consigneeType || prev.addressType,
        name: f.destinationName || prev.name,
        company: f.destinationCompany || prev.company,
        street: f.destinationStreet || prev.street,
        street2: f.destinationStreet2 || prev.street2,
        phone: f.destinationPhone || prev.phone,
        email: f.destinationEmail || prev.email,
      }));
      if (f.weightUnit) setWeightUnit(f.weightUnit);
      if (f.dimensionUnit) setDimUnit(f.dimensionUnit);
      // Keep the pickup / drop-off choice the price was quoted with, so the booking price matches the quote.
      if (f.pickupMethod === 'schedule_pickup' || f.pickupMethod === 'drop_off') setPickupMethod(f.pickupMethod);
      // Without this the booking page re-rates an envelope quote as "My Packaging" (parcel prices, wrong carriers).
      if (f.packagingType) setPackagingType(f.packagingType);
      if (f.packages?.length) {
        setPackages(f.packages.map((p: any) => ({
          id: p.id || Math.random().toString(36).slice(2),
          length: String(p.length || ''), width: String(p.width || ''), height: String(p.height || ''),
          weight: tidyNumber(p.weight || ''), insuranceAmount: String(p.insuranceAmount || '0.00'),
          specialHandling: p.specialHandling || false, description: p.description || '', freightClass: p.freightClass || '',
        })));
      } else if (f.length || f.width || f.height || f.weight) {
        // Flat rate-request shape (e.g. resumed from a saved quote) — rebuild a single package row
        setPackages([{
          id: Math.random().toString(36).slice(2),
          length: String(f.length ?? '1'), width: String(f.width ?? '1'), height: String(f.height ?? '1'),
          weight: tidyNumber(f.weight ?? '1'), insuranceAmount: String(f.insuranceAmount ?? '0.00'),
          specialHandling: !!f.specialHandling, description: f.description || '', freightClass: f.freightClass || '',
        }]);
      }
    }

    // Resumed detailed quote — skip straight to the rates step with the previously fetched rates
    if (savedRates) {
      try {
        const parsedRates = prepareRates(JSON.parse(savedRates));
        if (parsedRates?.length) {
          setRates(prepareRates(parsedRates));
          setSelectedRate(parsedRates.find((r: Rate) => r.isCheapest) || parsedRates[0]);
          setStep(1);
        }
      } catch {}
      sessionStorage.removeItem('pc_booking_rates');
    }

    // Pre-fill user's shipper address if available
    if (user) {
      setShipper(prev => ({
        ...prev,
        name: prev.name || `${user.firstName} ${user.lastName}`,
        email: prev.email || user.email,
        phone: prev.phone || user.phone || '',
      }));
    }

    // Default pickup date to today
    setPickupDate(torontoDate());

    if (user?.id) {
      const pref = readLocal<PickupPreference>(pickupPrefKey(user.id));
      if (pref) {
        setPickupLocation(pref.location || 'Front Door');
        setPickupInstructions(pref.instructions || '');
        setReadyHour(pref.readyHour || '15'); setReadyMin(pref.readyMin || '30');
        setCloseHour(pref.closeHour || '18'); setCloseMin(pref.closeMin || '00');
        setSavePickupPref(true);
      }
      // Offer a saved draft unless the user arrived with a quote to book
      const draft = readLocal<BookingDraft>(draftKey(user.id));
      if (!savedForm && !savedRates && draft?.version === DRAFT_VERSION) setPendingDraft(draft);
    }

    // If we have a rate already selected (from quick quote flow), jump to review
    const quotedAt = Number(sessionStorage.getItem('pc_rates_at'));
    const rateIsFresh = quotedAt > 0 && Date.now() - quotedAt <= 10 * 60 * 1000;
    if (savedRate && !rateIsFresh) sessionStorage.removeItem('pc_selected_rate'); // old price: customer must re-quote
    if (savedRate && rateIsFresh) {
      const rate = JSON.parse(savedRate);
      setSelectedRate(rate);
      
      // Don't auto-advance; let them fill in the full form first
    }

    if (!isAuthenticated) void resumeGuestBooking(!!savedRate && rateIsFresh);
  }, [isAuthenticated, user, guestAllowed]);

  
  const updateShipper = (f: string, v: any) => setShipper(p => ({ ...p, [f]: v }));
  const updateRecipient = (f: string, v: any) => setRecipient(p => ({ ...p, [f]: v }));
  const updatePkg = (id: string, field: keyof PkgRow, value: any) =>
    setPackages(p => p.map(pkg => pkg.id === id ? { ...pkg, [field]: value } : pkg));
  const addPkg = () => setPackages(p => p.length < MAX_PACKAGES ? [...p, mkPkg()] : p);
  // Row copy actions match NetParcel: "Same as Above" copies the previous row into this row (no-op on the
  // first row); "All the Same" copies this row into every row. Each row keeps its own id.
  const sameAsAbove = (id: string) => setPackages(p => {
    const i = p.findIndex(pkg => pkg.id === id);
    return i > 0 ? p.map((pkg, j) => j === i ? { ...p[i - 1], id } : pkg) : p;
  });
  
  const allTheSame = (id: string) => setPackages(p => {
    const src = p.find(pkg => pkg.id === id);
    return src ? p.map(pkg => ({ ...src, id: pkg.id })) : p;
  });
  const removePkg = (id: string) => setPackages(p => p.length > 1 ? p.filter(pkg => pkg.id !== id) : p);
  const isInternational = !!shipper.country && !!recipient.country && shipper.country !== recipient.country;

  const [productErrors, setProductErrors] = useState<Record<string, { quantity?: string; unitPrice?: string }>>({});
  const updateProduct = (id: string, field: keyof ProductRow, value: any) => {
    setProductErrors(prev => (prev[id] ? Object.fromEntries(Object.entries(prev).filter(([k]) => k !== id)) : prev));
    setProducts(p => p.map(row => row.id === id ? {
      ...row, [field]: value,
      // CUSMA only applies to goods Made In US/CA/MX; changing to any other origin clears a stale claim
      ...(field === 'madeIn' && !CUSMA_COUNTRIES.includes(value) ? { cusma: false } : {}),
    } : row));
  };
  const addProduct = () => setProducts(p => [...p, mkProduct(shipper.country)]);
  const removeProduct = (id: string) => setProducts(p => p.length > 1 ? p.filter(row => row.id !== id) : p);
  const productTotal = (row: ProductRow) => (Number(row.quantity) || 0) * (Number(row.unitPrice) || 0);
  const invoiceTotal = products.reduce((sum, row) => sum + productTotal(row), 0);

  const swapAddresses = () => {
    const tmp = { ...shipper };
    setShipper({ ...recipient });
    setRecipient(tmp);
  };

  const validateStep0 = () => {
    if (packagingType === 'Pallet' && packages.some(p => !p.freightClass)) { toast.error('Please select a freight class for each pallet.'); return false; }
    for (const [label, address] of [['Shipping From', shipper], ['Shipping To', recipient]] as const) {
      if (!isPostalFormatValid(address.country, address.postalCode)) { toast.error(`${label}: postal code is missing or invalid for the selected country.`); return false; }
    }
    const reqFields = ['street', 'city', 'country', 'name', 'phone'];
    for (const f of reqFields) {
      if (!(shipper as any)[f]) { toast.error(`Shipping From: ${f.replace(/([A-Z])/g, ' $1').toLowerCase()} is required`); return false; }
      if (!(recipient as any)[f]) { toast.error(`Shipping To: ${f.replace(/([A-Z])/g, ' $1').toLowerCase()} is required`); return false; }
    }
    if (packagingType !== 'Envelope') {
      // Every package row is booked, so every row needs real measurements (not only the first).
      for (const [i, pkg] of packages.entries()) {
        const complete = [pkg.weight, pkg.length, pkg.width, pkg.height].every(v => v.trim() !== '' && Number.isFinite(Number(v)) && Number(v) > 0);
        if (!complete) {
          toast.error(packages.length > 1 ? `Package ${i + 1}: please enter a weight and length, width and height greater than zero.` : 'Please complete package dimensions and weight.');
          return false;
        }
      }
      if (isInternational) {
        // Customs lines: check EVERY product, collect all problems so they can be shown together.
        const errors: Record<string, { quantity?: string; unitPrice?: string }> = {};
        for (const p of products) {
          const e: { quantity?: string; unitPrice?: string } = {};
          const qty = p.quantity.trim() === '' ? NaN : Number(p.quantity);
          if (!Number.isInteger(qty) || qty < 1) e.quantity = 'Quantity must be a whole number, 1 or more.';
          const price = p.unitPrice.trim() === '' ? NaN : Number(p.unitPrice);
          if (!Number.isFinite(price) || price < 0) e.unitPrice = 'Unit price must be a number, 0 or more.';
          if (e.quantity || e.unitPrice) errors[p.id] = e;
        }
        setProductErrors(errors);
        if (Object.keys(errors).length) {
          toast.error('Please correct the highlighted product quantity or unit price.');
          return false;
        }
        for (const [i, p] of products.entries()) {
          if (!p.description.trim() || !p.madeIn) {
            toast.error(`Product ${i + 1}: please complete description and made in for customs.`);
            return false;
          }
          if (p.hsCode && !normalizeHsCode(p.hsCode)) {
            toast.error(`Product ${i + 1}: "${p.hsCode}" is not a valid HS code. Use the format 4901.99 (at least 6 digits).`);
            return false;
          }

        }
      }
    }
    return true;
  };

  // Envelope has no package table: quote and book one envelope at netParcel's envelope limit,
  // not the hidden default row (1 kg in metric would be rated as a parcel).
  const quotedPackages = (): PkgRow[] => packagingType === 'Envelope'
    ? [{ ...mkPkg(), weight: String(ENVELOPE_MAX_WEIGHT[dimUnit]), description: 'Documents' }]
    : packages;

  const handleGetQuote = async () => {
    if (!validateStep0()) return;
    setQuoteLoading(true);
    setRates([]);
    setSelectedRate(null);
    try {
      const rows = quotedPackages();
      const first = rows[0];
      const { data } = await shipmentApi.getRates({
        originPostal: shipper.postalCode,
        originCity: shipper.city,
        originProvince: shipper.province,
        originCountry: shipper.country,
        originResidential: shipper.isResidential,
        shipperType: shipper.addressType || 'consumer',
        consigneeType: recipient.addressType || 'consumer',
        packagingType,
        originName: shipper.name,
        originCompany: shipper.company,
        originStreet: shipper.street,
        originStreet2: shipper.street2,
        originPhone: shipper.phone,
        originEmail: shipper.email,
        destinationPostal: recipient.postalCode,
        destinationCity: recipient.city,
        destinationProvince: recipient.province,
        destinationCountry: recipient.country,
        destinationResidential: recipient.isResidential,
        destinationName: recipient.name,
        destinationCompany: recipient.company,
        destinationStreet: recipient.street,
        destinationStreet2: recipient.street2,
        destinationPhone: recipient.phone,
        destinationEmail: recipient.email,
        weight: parseFloat(first.weight),
        weightUnit,
        length: parseFloat(first.length),
        width: parseFloat(first.width),
        height: parseFloat(first.height),
        dimensionUnit: dimUnit,
        description: first.description || 'Package',
        insuranceAmount: parseFloat(first.insuranceAmount) || 0,
        specialHandling: first.specialHandling,
        packages: rows.map(p => ({
          length: p.length, width: p.width, height: p.height, weight: p.weight,
          insuranceAmount: p.insuranceAmount, specialHandling: p.specialHandling, description: p.description, freightClass: p.freightClass,
        })),
        quoteType: 'detailed',
        pickupMethod,
        pickupDate,
        pickupLocation,
        pickupInstructions,
        readyHour, readyMin, closeHour, closeMin,
        specialServices: {
          signatureRequired: signatureType === 'signature_required',
          adultSignature: signatureType === 'adult_signature',
          saturdayDelivery,
          holdForPickup,
        },
      } as any);
      setRates(prepareRates(data.rates || []));
      if (data.rates?.length) setSelectedRate(prepareRates(data.rates)[0]);
      // e.g. services removed because they can't be combined with the chosen options
      if (data.notice) toast(data.notice, { icon: 'ℹ️', duration: 6000 });
      setStep(1);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to fetch rates. Please try again.');
    } finally {
      setQuoteLoading(false);
    }
  };

  const handleSaveDraft = () => {
    if (!user?.id) { toast.error('Sign in to save your shipment as a draft.'); return; }
    const draft: BookingDraft = {
      version: DRAFT_VERSION, savedAt: new Date().toISOString(),
      shipper, recipient, saveShipperToBook, saveRecipientToBook, notifyRecipient,
      packages, packagingType, weightUnit, dimUnit,
      products, taxType, invoiceCurrency,
      pickupMethod, pickupLocation, pickupInstructions, readyHour, readyMin, closeHour, closeMin,
      signatureType, saturdayDelivery, holdForPickup, references,
    };
    if (writeLocal(draftKey(user.id), draft)) {
      setPendingDraft(null);
      toast.success('Draft saved in this browser. It will be offered when you return to Rates & Ship.');
    } else {
      toast.error('This browser blocked saving the draft.');
    }
  };

  const restoreDraft = (d: BookingDraft) => {
    setShipper(d.shipper); setRecipient(d.recipient);
    setSaveShipperToBook(d.saveShipperToBook); setSaveRecipientToBook(d.saveRecipientToBook); setNotifyRecipient(d.notifyRecipient);
    setPackages(d.packages); setPackagingType(d.packagingType); setWeightUnit(d.weightUnit); setDimUnit(d.dimUnit);
    setProducts(d.products); setTaxType(d.taxType); setInvoiceCurrency(d.invoiceCurrency);
    setPickupMethod(d.pickupMethod); setPickupLocation(d.pickupLocation); setPickupInstructions(d.pickupInstructions);
    setReadyHour(d.readyHour); setReadyMin(d.readyMin); setCloseHour(d.closeHour); setCloseMin(d.closeMin);
    setSignatureType(d.signatureType); setSaturdayDelivery(d.saturdayDelivery); setHoldForPickup(d.holdForPickup);
    setReferences(d.references);
    setPendingDraft(null);
  };

  const discardDraft = () => {
    if (user?.id) removeLocal(draftKey(user.id));
    setPendingDraft(null);
  };

  // Runs once the booking exists; a failure here never affects the shipment.
  const saveToAddressBook = async () => {
    const same = (a: any, b: Address) => ['name', 'street', 'postalCode', 'country'].every(k =>
      String(a?.[k] || '').trim().toLowerCase() === String((b as any)[k] || '').trim().toLowerCase());
    const chosen = [saveShipperToBook && shipper, saveRecipientToBook && recipient].filter(Boolean) as Address[];
    for (const a of chosen) {
      if ((user?.savedAddresses || []).some(saved => same(saved, a))) continue;
      try {
        await authApi.addAddress({
          label: a.company || a.name, name: a.name, company: a.company, street: a.street, street2: a.street2,
          city: a.city, province: a.province, postalCode: a.postalCode, country: a.country, phone: a.phone, email: a.email,
        });
      } catch {
        toast.error(`Shipment booked, but the address for ${a.company || a.name} could not be saved to your address book.`);
      }
    }
  };

  const handleBook = async () => {
    if (!selectedRate) { toast.error('Please select a shipping service.'); return; }
    if (!acceptWeightAdjustment) { toast.error('Please agree to carrier weight adjustments to continue.'); return; }
    const contactEmail = (guestEmail ?? shipper.email ?? '').trim();
    const contactPhone = (guestPhone ?? shipper.phone ?? '').trim();
    if (guestFlow) {
      setGuestError('');
      if (!looksLikeEmail(contactEmail)) { setGuestError('Enter the email address where we should send your receipt.'); return; }
      if (!acceptTerms) { setGuestError('Please accept the Terms and Privacy Policy to continue.'); return; }
    }
    setBookLoading(true);
    try {
      const pkgList = quotedPackages().map(p => ({
        weight: parseFloat(p.weight || '1'),
        weightUnit,
        length: parseFloat(p.length || '1'),
        width: parseFloat(p.width || '1'),
        height: parseFloat(p.height || '1'),
        dimensionUnit: dimUnit,
        description: p.description || 'Package',
        insuranceAmount: parseFloat(p.insuranceAmount) || 0,
        specialHandling: p.specialHandling,
        freightClass: p.freightClass,
        quantity: 1,
      }));

      const customsInvoice = packagingType !== 'Envelope' && isInternational ? {
        taxType: taxType || undefined,
        currency: invoiceCurrency,
        products: products.map(p => ({
          quantity: Number(p.quantity),
          description: p.description,
          hsCode: normalizeHsCode(p.hsCode) || p.hsCode,
          ...(p.sku.trim() ? { sku: p.sku.trim() } : {}),
          catalogueId: p.catalogueId, material: p.material, audience: p.audience,
          madeIn: p.madeIn,
          cusma: p.cusma,
          // Always send true when the HS code requires it, even if the checkbox's own state hasn't been touched
          section232: p.section232 || (recipient.country === 'US' && isSection232Restricted(p.hsCode)),
          unitPrice: Number(p.unitPrice),
          totalPrice: productTotal(p),
        })),
        totalValue: invoiceTotal,
      } : undefined;

      const bookingBody = {
        acceptWeightAdjustment: true,
        // The shipment from an earlier trip to the payment step in this session (customer pressed Back).
        // The server cancels it so only one unpaid booking stays open. Never sent after a card was charged.
        ...(createdId && !paymentTxId ? { supersedesShipmentId: createdId } : {}),
        shipper, recipient,
        parcels: pkgList,
        packagingType,
        customsInvoice,
        selectedRate,
        shipmentType: isInternational ? 'international' : 'domestic',
        guestEmail: guestFlow ? contactEmail : shipper.email,
        guestPhone: guestFlow ? contactPhone : shipper.phone,
        ...(guestFlow ? { acceptTerms: true, website: trap } : {}),
        pickupDetails: {
          method: pickupMethod,
          location: pickupLocation,
          instructions: pickupInstructions,
          pickupDate,
          readyHour, readyMin, closeHour, closeMin,
        },
        specialServices: {
          saturdayDelivery,
          signatureRequired: signatureType === 'signature_required',
          adultSignature: signatureType === 'adult_signature',
          holdForPickup,
        },
        references: references.filter(r => r.name && r.value).map(r => ({ referenceName: r.name, referenceValue: r.value })),
        notifyRecipient,
      };
      const { data: bookData } = guestFlow ? await shipmentApi.guestBook(bookingBody) : await shipmentApi.book(bookingBody);

      setCreatedId(bookData.shipmentId);
      setCreatedNumber(bookData.shipmentNumber);
      const bookingGuestToken: string | undefined = guestFlow ? (bookData as any).guestToken : undefined;
      if (bookingGuestToken) {
        // Shown by the server once. Kept for this tab so a refresh, or a slow card, cannot lose the booking.
        setGuestToken(bookingGuestToken);
        writeGuestSession({
          shipmentId: bookData.shipmentId, shipmentNumber: bookData.shipmentNumber, token: bookingGuestToken,
          amount: selectedRate.totalCharge, currency: selectedRate.currency, paid: false,
          paymentMethod,
          contact: { name: shipper.name, email: contactEmail, phone: contactPhone },
        });
      }
      if (user?.id) {
        removeLocal(draftKey(user.id));
        if (!savePickupPref) removeLocal(pickupPrefKey(user.id));
        else if (pickupMethod === 'schedule_pickup') {
          writeLocal(pickupPrefKey(user.id), { location: pickupLocation, instructions: pickupInstructions, readyHour, readyMin, closeHour, closeMin } satisfies PickupPreference);
        }
      }
      if (!guestFlow) void saveToAddressBook();
      setSavedMode(false);
      if (!guestFlow && paymentMethod === 'stripe' && savedCard) {
        // Show the saved-card button instead of the card form. The amount shown is the one the server stored for this booking.
        try {
          const { data: stored } = await shipmentApi.getMyShipment(bookData.shipmentId);
          const due = stored?.shipment?.payment;
          if (typeof due?.amount === 'number' && typeof due?.currency === 'string') {
            setClientSecret(''); setPaypalOrderId('');
            setAmountDue({ amount: due.amount, currency: due.currency });
            setSavedMode(true);
            setStep(3);
            return;
          }
        } catch { /* fall back to the normal card form below */ }
      }
      const { data: intentData } = paymentMethod === 'paypal'
        ? await paymentApi.createPayPalOrder(bookData.shipmentId, bookingGuestToken)
        : await paymentApi.createStripeIntent(bookData.shipmentId, bookingGuestToken);
      setClientSecret(intentData.clientSecret || '');
      setPaypalOrderId(intentData.orderId || '');
      setAmountDue({ amount: intentData.amount, currency: intentData.currency });
      setStep(3);
    } catch (err: any) {
      const data = err?.response?.data;
      // The server re-prices every booking. If the price moved (or the service is
      // gone) it sends fresh rates; the rates effect re-selects the same service.
      if (err?.response?.status === 409 && data?.rates?.length) {
        setRates(prepareRates(data.rates));
        if (data.code === 'RATE_UNAVAILABLE') setStep(1);
      }
      const message = data?.message || 'Booking failed. Please try again.';
      if (guestFlow) setGuestError(message);
      toast.error(message);
    } finally {
      setBookLoading(false);
    }
  };

  // "Use a different card": open the normal card form for this same booking.
  const useDifferentCard = async () => {
    try {
      const { data } = await paymentApi.createStripeIntent(createdId);
      setClientSecret(data.clientSecret || '');
      setAmountDue({ amount: data.amount, currency: data.currency });
      setSavedMode(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Could not open the card form. Please try again.');
    }
  };

  const resetPaymentState = () => { setPaymentTxId(''); setConfirmFailed(false); setConfirming(false); setShipmentStatus(''); setPaypalOrderId(''); setAcceptWeightAdjustment(false); };

  const handleConfirmPayment = async (transactionId: string) => {
    setPaymentTxId(transactionId);
    setConfirmFailed(false);
    if (!createdId) { setConfirmFailed(true); return; }
    setConfirming(true);
    try {
      const { data } = paymentMethod === 'paypal'
        ? await paymentApi.capturePayPalOrder(transactionId, createdId, guestToken || undefined)
        : await shipmentApi.confirmPayment(createdId, {
        method: 'stripe',
        transactionId,
      }, guestToken || undefined);
      if (data.shipment?.labelBase64) setLabelBase64(data.shipment.labelBase64);
      if (data.shipment?.trackingNumber) setTrackingNumber(data.shipment.trackingNumber);
      if (guestToken) {
        const saved = readGuestSession();
        if (saved) writeGuestSession({ ...saved, paid: true, trackingNumber: data.shipment?.trackingNumber });
      }
      setShipmentStatus(data.shipment?.status || '');
      setStep(4);
      if (data.shipment?.status === 'label_pending') toast.success('Payment received. We will confirm customs details if needed and email your label shortly.');
      else toast.success(data.shipment?.labelBase64 ? 'Payment successful! Label is ready.' : data.message || 'Payment successful!');
    } catch {
      // The card WAS charged. Keep the person on a calm panel with a retry, never back on a Pay button.
      setConfirmFailed(true);
    } finally {
      setConfirming(false);
    }
  };

  const downloadLabel = () => {
    if (!labelBase64) return;
    const a = document.createElement('a');
    a.href = labelBase64;
    a.download = `label-${trackingNumber || createdNumber}.pdf`;
    a.click();
  };

  const labelPendingNotice = (
    <div role="status" className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-amber-900 space-y-1">
      <p className="font-semibold">Payment received. We will confirm customs details if needed and email your label shortly.</p>
      <p>
        Your booking number is <span className="font-mono font-semibold">{createdNumber}</span>. We are getting the label from the carrier and will email it to you.
          If it has not arrived within a few hours, our support team will contact you. Your booking payment has been received.
      </p>
    </div>
  );

  const totalWeight = quotedPackages().reduce((s, p) => s + (parseFloat(p.weight) || 0), 0);

  // Signed-out visitors wait here while we check whether guest checkout is open, or are sent to sign in.
  if (mounted && !isAuthenticated && guestAllowed !== true) {
    return (
      <div className="min-h-screen bg-[#f5f6f8] flex flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="text-2xl font-bold text-brand-navy">Book Your Shipment Online</h1>
        <Loader2 className="w-8 h-8 animate-spin text-brand-orange" aria-label="Loading" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f6f8]">
      <Navbar />

      <div className="pt-24">
        {/* Single Shipment / Bulk Shipping tabs: hidden for now. To restore, uncomment this and the import above.
        <ShipmentModeTabs mode="single" /> */}
        {appliedSettings?.showSteps !== false && <StepBar current={step} />}

        <div className="max-w-6xl mx-auto px-4 py-6">

          {/* ── STEP 0: SHIPMENT DETAILS ─────────────────────────────────── */}
          {step === 0 && pendingDraft && (
            <div className="mb-4 bg-white border border-gray-200 rounded-lg px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <p className="text-sm text-gray-600">You have a draft saved in this browser on {new Date(pendingDraft.savedAt).toLocaleString()}.</p>
              <div className="flex gap-2">
                <button onClick={() => restoreDraft(pendingDraft)} className="px-4 py-1.5 text-sm font-semibold rounded text-white bg-brand-navy hover:bg-brand-navy/90 transition-all">Restore Draft</button>
                <button onClick={discardDraft} className="px-4 py-1.5 text-sm font-semibold border border-gray-300 rounded text-gray-600 hover:border-gray-400 transition-all bg-white">Discard</button>
              </div>
            </div>
          )}
          {step === 0 && (
            <ShipmentDetailsStep
              router={router}
              shipper={shipper} recipient={recipient}
              updateShipper={updateShipper} updateRecipient={updateRecipient}
              swapAddresses={swapAddresses}
              isInternational={isInternational}
              saveShipperToBook={saveShipperToBook} setSaveShipperToBook={setSaveShipperToBook}
              saveRecipientToBook={saveRecipientToBook} setSaveRecipientToBook={setSaveRecipientToBook}
              notifyRecipient={notifyRecipient} setNotifyRecipient={setNotifyRecipient}
              packages={packages} setPackages={setPackages}
              packagingType={packagingType} setPackagingType={setPackagingType}
              dimUnit={dimUnit} setDimUnit={setDimUnit}
              weightUnit={weightUnit} setWeightUnit={setWeightUnit}
              addPkg={addPkg} sameAsAbove={sameAsAbove} allTheSame={allTheSame} removePkg={removePkg} updatePkg={updatePkg}
              products={products} productErrors={productErrors}
              updateProduct={updateProduct} addProduct={addProduct} removeProduct={removeProduct}
              productTotal={productTotal} invoiceTotal={invoiceTotal}
              taxType={taxType} setTaxType={setTaxType}
              invoiceCurrency={invoiceCurrency} setInvoiceCurrency={setInvoiceCurrency}
              pickupMethod={pickupMethod} setPickupMethod={setPickupMethod}
              pickupDate={pickupDate} setPickupDate={setPickupDate}
              pickupLocation={pickupLocation} setPickupLocation={setPickupLocation}
              pickupInstructions={pickupInstructions} setPickupInstructions={setPickupInstructions}
              readyHour={readyHour} setReadyHour={setReadyHour}
              readyMin={readyMin} setReadyMin={setReadyMin}
              closeHour={closeHour} setCloseHour={setCloseHour}
              closeMin={closeMin} setCloseMin={setCloseMin}
              savePickupPref={savePickupPref} setSavePickupPref={setSavePickupPref}
              signatureType={signatureType} setSignatureType={setSignatureType}
              saturdayDelivery={saturdayDelivery} setSaturdayDelivery={setSaturdayDelivery}
              holdForPickup={holdForPickup} setHoldForPickup={setHoldForPickup}
              references={references} setReferences={setReferences}
              handleSaveDraft={handleSaveDraft}
              handleGetQuote={handleGetQuote}
              quoteLoading={quoteLoading}
            />
          )}

          {/* ── STEP 1: GET QUOTE ────────────────────────────────────────── */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-semibold text-gray-700">Available Rates</h2>
                  <p className="text-sm text-gray-400">
                    {shipper.city || shipper.postalCode} → {recipient.city || recipient.postalCode} · {totalWeight.toFixed(2)} {weightUnit} · {packages.length} pkg
                  </p>
                </div>
                <button onClick={() => setStep(0)} className="text-sm text-brand-navy hover:underline flex items-center gap-1 self-start sm:self-auto">
                  ← Edit Details
                </button>
              </div>

              {rates.length === 0 ? (
                <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
                  <p className="text-gray-400">No rates found for this route. Please adjust your shipment details.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {new Set(rates.map(r => r.currency)).size > 1 && <p className="text-sm text-gray-600">Rates are grouped by currency. Prices and value badges compare services within the same currency; no currency conversion is applied.</p>}
                  {pickupMethod === 'schedule_pickup' && rates.some(r => r.dropOffOnly) && (
                    <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                      FedEx does not offer pickup. If you choose a FedEx service, you will need to drop your parcel off at a FedEx location. The price is the same.
                    </p>
                  )}
                  {rates.map(rate => (
                    <RateCard key={`${rate.carrierId}-${rate.serviceCode}-${rate.currency}`} rate={rate} selected={selectedRate?.serviceCode === rate.serviceCode && selectedRate?.carrierId === rate.carrierId && selectedRate?.currency === rate.currency} onSelect={() => setSelectedRate(rate)} />
                  ))}
                </div>
              )}

              {selectedRate && (
                <div className="bg-white border border-gray-200 rounded-lg px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-sm text-gray-600">
                    Selected: <span className="font-semibold text-brand-navy">{selectedRate.carrierName} — {selectedRate.serviceName}</span>
                    <span className="ml-3 font-bold text-brand-orange">${selectedRate.totalCharge.toFixed(2)} {selectedRate.currency}</span>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button onClick={() => setStep(0)} className="px-5 py-2 text-sm font-semibold border border-gray-300 rounded text-gray-600 hover:border-brand-navy hover:text-brand-navy transition-all bg-white">
                      ← Back
                    </button>
                    <button onClick={() => setStep(2)} className="px-6 py-2 text-sm font-semibold rounded text-white bg-brand-navy hover:bg-brand-navy/90 transition-all flex items-center justify-center gap-2">
                      Review & Payment <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── STEP 2: REVIEW & PAYMENT ─────────────────────────────────── */}
          {step === 2 && selectedRate && (
            <div className="space-y-4 max-w-3xl mx-auto">
              <h2 className="text-lg font-semibold text-gray-700">Review & Payment</h2>

              {/* Rate summary */}
              <div className="bg-white border border-gray-200 rounded-lg p-5">
                <p className="text-xs text-gray-400 mb-1">Selected Service</p>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-brand-navy text-lg">{selectedRate.carrierName} — {selectedRate.serviceName}</p>
                    <p className="text-sm text-gray-500">{formatTransit(selectedRate.transitDays, selectedRate.transitDaysUnit) ?? 'Delivery time not provided'}</p>
                  </div>
                  <p className="font-bold text-2xl text-brand-orange">${selectedRate.totalCharge.toFixed(2)} <span className="text-sm text-gray-400 font-normal">{selectedRate.currency}</span></p>
                </div>
              </div>

              {/* Addresses side by side */}
              <div className="grid md:grid-cols-2 gap-4">
                {[{ label: 'Shipping From', addr: shipper, dot: 'bg-brand-orange' }, { label: 'Shipping To', addr: recipient, dot: 'bg-brand-navy' }].map(({ label, addr, dot }) => (
                  <div key={label} className="bg-white border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <span className={`w-2.5 h-2.5 rounded-full ${dot}`} />
                      <span className="font-semibold text-sm text-gray-700">{label}</span>
                      {addr.isResidential && <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">Residential</span>}
                    </div>
                    <p className="font-semibold text-gray-800 text-sm">{addr.company || addr.name}</p>
                    <p className="text-sm text-gray-600">{addr.street}{addr.street2 ? `, ${addr.street2}` : ''}</p>
                    <p className="text-sm text-gray-600">{addr.city}, {addr.province} {addr.postalCode}</p>
                    <p className="text-sm text-gray-600">{addr.country}</p>
                    <p className="text-sm text-gray-500 mt-1">{addr.phone} · {addr.email}</p>
                  </div>
                ))}
              </div>

              {/* Packages summary */}
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <p className="font-semibold text-sm text-gray-700 mb-3">{packages.length} Package{packages.length > 1 ? 's' : ''} · {totalWeight.toFixed(2)} {weightUnit}</p>
                <div className="divide-y divide-gray-50">
                  {packages.map((p, i) => (
                    <div key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-1.5 text-sm text-gray-600">
                      <span className="text-gray-400 text-xs font-mono">#{i + 1}</span>
                      <span>{p.length}×{p.width}×{p.height} {dimUnit}</span>
                      <span>{p.weight} {weightUnit}</span>
                      {parseFloat(p.insuranceAmount) > 0 && <span className="text-blue-600 text-xs">Insured ${p.insuranceAmount}</span>}
                      {p.specialHandling && <span className="text-orange-500 text-xs">Special Handling</span>}
                      {p.description && <span className="text-gray-400 text-xs truncate">{p.description}</span>}
                    </div>
                  ))}
                </div>
              </div>

              {/* Pickup summary */}
              <div className="bg-white border border-gray-200 rounded-lg p-4 text-sm">
                <p className="font-semibold text-gray-700 mb-2">Shipping Details</p>
                <div className="grid grid-cols-2 gap-2 text-gray-600">
                  <div><span className="text-gray-400">Method:</span> {selectedRate?.dropOffOnly ? 'I will drop off at the carrier (FedEx does not offer pickup)' : pickupMethod === 'schedule_pickup' ? `Pickup from my address on ${pickupDate}` : 'I will drop off at the carrier'}</div>
                  {(selectedRate?.dropOffOnly || pickupMethod === 'drop_off') && selectedRate && <div className="col-span-2"><DropOffLink carrierName={selectedRate.carrierName} serviceName={selectedRate.serviceName} /></div>}
                  {pickupMethod === 'schedule_pickup' && !selectedRate?.dropOffOnly && <div><span className="text-gray-400">Window:</span> {readyHour}:{readyMin} – {closeHour}:{closeMin}</div>}
                  {signatureType !== 'none' && <div><span className="text-gray-400">Signature:</span> {signatureType.replace(/_/g, ' ')}</div>}
                  {saturdayDelivery && <div className="text-brand-orange font-medium">Saturday Delivery</div>}
                  {holdForPickup && <div className="text-brand-orange font-medium">Hold for pickup</div>}
                </div>
              </div>

              {/* Guest contact details: no account needed to pay */}
              {guestFlow && (
                <div className="bg-white border border-gray-200 rounded-lg p-5 space-y-4">
                  <div>
                    <p className="font-semibold text-sm text-gray-700">Your contact details</p>
                    <p className="text-xs text-gray-500 mt-0.5">No account needed to pay. After payment you will set a password to download your label.</p>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="guest-email" className="block text-xs font-medium text-gray-600 mb-1">Email for your receipt</label>
                      <input id="guest-email" type="email" autoComplete="email" value={guestEmail ?? shipper.email ?? ''} onChange={e => setGuestEmail(e.target.value)}
                        className="w-full border border-gray-300 rounded px-3 py-2 text-sm text-gray-800 focus:outline-none focus:border-brand-navy focus:ring-1 focus:ring-brand-navy" />
                    </div>
                    <div>
                      <label htmlFor="guest-phone" className="block text-xs font-medium text-gray-600 mb-1">Phone</label>
                      <input id="guest-phone" type="tel" autoComplete="tel" value={guestPhone ?? shipper.phone ?? ''} onChange={e => setGuestPhone(e.target.value)}
                        className="w-full border border-gray-300 rounded px-3 py-2 text-sm text-gray-800 focus:outline-none focus:border-brand-navy focus:ring-1 focus:ring-brand-navy" />
                    </div>
                  </div>
                  {/* Spam trap: invisible to people, tempting to form-filling bots */}
                  <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, overflow: 'hidden' }}>
                    <label>Leave this field empty<input type="text" name="url_confirm" tabIndex={-1} autoComplete="off" value={trap} onChange={e => setTrap(e.target.value)} /></label>
                  </div>
                  <label className="flex items-start gap-3 cursor-pointer text-sm text-gray-600">
                    <input type="checkbox" checked={acceptTerms} onChange={e => setAcceptTerms(e.target.checked)} className="mt-0.5 accent-brand-orange" />
                    <span>
                      I agree to the{' '}
                      <Link href="/terms" target="_blank" rel="noopener" className="text-brand-orange hover:underline font-medium">Terms of Service</Link>
                      {' '}and{' '}
                      <Link href="/privacy" target="_blank" rel="noopener" className="text-brand-orange hover:underline font-medium">Privacy Policy</Link>.
                    </span>
                  </label>
                  {guestError && <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded px-3 py-2">{guestError}</p>}
                  <p className="text-xs text-gray-400">
                    Already have an account?{' '}
                    <Link href="/auth/login?next=/booking" onClick={() => sessionStorage.setItem('pc_redirect_after_login', '/booking')} className="text-brand-navy font-semibold hover:underline">Sign in</Link>
                  </p>
                </div>
              )}

              {/* Payment action */}
              <div className="bg-white border border-gray-200 rounded-lg p-5 space-y-4">
                <fieldset className="space-y-2">
                  <legend className="font-semibold text-sm text-gray-700 mb-2">Payment method</legend>
                  <label className="flex items-center gap-2 text-sm">
                    <input type="radio" name="paymentMethod" checked={paymentMethod === 'stripe'} onChange={() => setPaymentMethod('stripe')} />
                    Card through Stripe
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input type="radio" name="paymentMethod" checked={paymentMethod === 'paypal'} disabled={!paypalClientId} onChange={() => setPaymentMethod('paypal')} />
                    PayPal{!paypalClientId && ' (temporarily unavailable)'}
                  </label>
                </fieldset>
                <label className="flex items-start gap-2 text-sm text-gray-700">
                  <input type="checkbox" checked={acceptWeightAdjustment} onChange={e => setAcceptWeightAdjustment(e.target.checked)} className="mt-1 accent-brand-orange" />
                  <span>I authorize Pilot Courier to save my payment method securely with the payment provider and charge it later for any carrier weight adjustment, including applicable service charges. I will receive an email with the booked weight, carrier weight and amount charged. PayPal is available when connected and authorized.</span>
                </label>
                <p className="text-xs text-gray-500">By proceeding, you agree to our <Link href="/terms" target="_blank" rel="noopener" className="underline">Terms and refund policy</Link>. A refund is paid only after the carrier confirms the label was never scanned or used.</p>
              </div>
              <div className="bg-white border border-gray-200 rounded-lg px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <button onClick={() => setStep(1)} className="px-5 py-2 text-sm font-semibold border border-gray-300 rounded text-gray-600 hover:border-brand-navy hover:text-brand-navy transition-all bg-white order-2 sm:order-1">
                  ← Back
                </button>
                <button
                  onClick={handleBook}
                  disabled={bookLoading || !acceptWeightAdjustment}
                  className="px-6 py-2.5 text-sm font-semibold rounded text-white bg-brand-orange hover:bg-orange-600 transition-all flex items-center justify-center gap-2 disabled:opacity-60 order-1 sm:order-2"
                >
                  {bookLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing...</> : <>Proceed to Payment <ArrowRight className="w-4 h-4" /></>}
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 3: PAYMENT ── */}
          {step === 3 && (clientSecret || paypalOrderId || (savedMode && savedCard)) && (
            <div className="max-w-xl mx-auto space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <h2 className="text-lg font-semibold text-gray-700">Complete Payment</h2>
                <p className="text-sm text-gray-400">Order: <span className="font-mono font-semibold text-brand-navy">{createdNumber}</span></p>
              </div>
              {paymentTxId ? (
                <div role="status" aria-live="polite" className="bg-white border border-green-200 rounded-lg p-6 text-center space-y-3">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                    {confirming ? <Loader2 className="w-6 h-6 animate-spin text-green-600" /> : <CheckCircle2 className="w-6 h-6 text-green-600" />}
                  </div>
                  <p className="font-semibold text-brand-navy">We are checking your payment and confirming your booking.</p>
                  <p className="text-sm text-gray-500">
                    {confirming
                      ? 'This takes a few seconds. Please keep this page open and do not pay again.'
                      : `We need to check the payment status for booking ${createdNumber}. Do not start another payment. Check again in a moment; if this keeps happening, contact support with your order number.`}
                  </p>
                  {!confirming && confirmFailed && (
                    <button type="button" onClick={() => handleConfirmPayment(paymentTxId)}
                      className="px-6 py-2.5 text-sm font-semibold rounded text-white bg-brand-navy hover:bg-brand-navy/90 transition-all">
                      Check again
                    </button>
                  )}
                </div>
              ) : savedMode && savedCard && paymentMethod === 'stripe' ? (
                <SavedCardPay shipmentId={createdId} card={savedCard} amount={amountDue?.amount ?? 0} currency={amountDue?.currency || ''}
                  onSuccess={handleConfirmPayment} onUseDifferent={useDifferentCard} onBack={() => setStep(2)} />
              ) : paymentMethod === 'paypal' ? (
                paypalClientId ? <PayPalPaymentForm clientId={paypalClientId} amount={amountDue?.amount ?? 0} currency={amountDue?.currency || 'CAD'} orderId={paypalOrderId}
                  onApprove={handleConfirmPayment} onBack={() => setStep(2)}
                  onError={() => toast.error('PayPal could not open checkout. Please try again or contact support.')} />
                  : <p role="status">PayPal is unavailable. Please contact support with your order number.</p>
              ) : (
                <Elements stripe={getStripePromise()} options={{ clientSecret, appearance: { theme: 'stripe' } }}>
                  <StripePaymentForm
                    amount={amountDue?.amount ?? selectedRate?.totalCharge ?? 0}
                    currency={amountDue?.currency || selectedRate?.currency || ''}
                    onSuccess={handleConfirmPayment}
                    onBack={() => setStep(2)}
                  />
                </Elements>
              )}
              {isAuthenticated && !paymentTxId && (
                <div className="text-center text-sm text-gray-500 pt-1">
                  Not ready to pay?{' '}
                  <button type="button" onClick={() => { toast.success('Saved. You have not been charged.'); router.push('/account/shipments'); }}
                    className="text-brand-orange font-medium hover:underline">Save for later</button>
                  <p className="text-xs text-gray-400 mt-1">It stays in History &amp; Tracking as Pending Payment. We check the price again when you pay.</p>
                </div>
              )}
            </div>
          )}

          {/* ── STEP 4: VIEW & PRINT LABEL ───────────────────────────────── */}
          {step === 4 && guestToken && (
            <div className="max-w-2xl mx-auto space-y-4">
              {shipmentStatus === 'label_pending' && labelPendingNotice}
              <GuestClaimPanel
                shipmentId={createdId}
                proof={{ guestToken }}
                shipmentNumber={createdNumber}
                trackingNumber={trackingNumber}
                contact={readGuestSession()?.contact || { name: shipper.name, email: guestEmail ?? shipper.email, phone: guestPhone ?? shipper.phone }}
              />
              {(selectedRate?.dropOffOnly || pickupMethod === 'drop_off') && selectedRate && <p className="text-center text-sm text-gray-600">Drop-off: <DropOffLink carrierName={selectedRate.carrierName} serviceName={selectedRate.serviceName} /></p>}
              <div className="text-center">
                <button
                  onClick={() => {
                    if (!isAuthenticated && !window.confirm('Your label is not unlocked yet. You can still unlock it later from the link in your receipt email. Book another shipment now?')) return;
                    clearGuestSession();
                    setGuestToken(''); setStep(0); setCreatedId(''); setCreatedNumber(''); setTrackingNumber(''); setLabelBase64(''); setClientSecret(''); resetPaymentState();
                    setAmountDue(null); setRates([]); setSelectedRate(null); setPackages([mkPkg()]); setAcceptTerms(false);
                  }}
                  className="text-sm text-brand-orange hover:underline"
                >
                  + Book another shipment
                </button>
              </div>
            </div>
          )}
          {step === 4 && !guestToken && (
            <div className="max-w-2xl mx-auto space-y-4">
              <div className="bg-white border border-gray-200 rounded-lg p-8 text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-9 h-9 text-green-500" />
                </div>
                <h2 className="text-xl font-bold text-brand-navy mb-1">{shipmentStatus === 'label_pending' ? 'Payment received' : 'Shipment Created!'}</h2>
                <p className="text-gray-500 text-sm mb-1">Order: <span className="font-mono font-semibold text-brand-navy">{createdNumber}</span></p>
                {trackingNumber && (
                  <p className="text-gray-500 text-sm mb-4">Tracking: <span className="font-mono font-semibold text-brand-orange">{trackingNumber}</span></p>
                )}

                {shipmentStatus === 'label_pending' && <div className="mt-4 text-left">{labelPendingNotice}</div>}
                {(selectedRate?.dropOffOnly || pickupMethod === 'drop_off') && selectedRate && <p className="mt-3 text-sm text-gray-600">Drop-off: <DropOffLink carrierName={selectedRate.carrierName} serviceName={selectedRate.serviceName} /></p>}

                <div className="flex flex-wrap gap-3 justify-center mt-6">
                  {labelBase64 ? (
                    <button onClick={downloadLabel} className="flex items-center gap-2 px-6 py-2.5 text-sm font-semibold rounded text-white bg-brand-navy hover:bg-brand-navy/90 transition-all">
                      <Download className="w-4 h-4" /> Download Label (PDF)
                    </button>
                  ) : shipmentStatus === 'label_pending' ? null : (
                    <p className="text-sm text-gray-400">Label is being generated…</p>
                  )}
                  {trackingNumber && (
                    <a href={`/track?number=${encodeURIComponent(trackingNumber)}`} className="flex items-center gap-2 px-6 py-2.5 text-sm font-semibold rounded border border-gray-300 text-gray-600 hover:border-brand-navy hover:text-brand-navy transition-all">
                      Track Shipment
                    </a>
                  )}
                </div>

                <div className="mt-6 pt-6 border-t border-gray-100 flex gap-3 justify-center">
                  <button onClick={() => { setStep(0); resetPaymentState(); setCreatedId(''); setCreatedNumber(''); setTrackingNumber(''); setLabelBase64(''); setClientSecret(''); setAmountDue(null); setRates([]); setSelectedRate(null); setPackages([mkPkg()]); }} className="text-sm text-brand-orange hover:underline">
                    + New Shipment
                  </button>
                  <span className="text-gray-300">·</span>
                  <a href="/account/shipments" className="text-sm text-gray-500 hover:underline">View All Shipments</a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}
