import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://pilot-courier-ackend.vercel.app/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('pc_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined' && localStorage.getItem('pc_token')) {
      // The saved login is no longer valid. Forget it and tell the app (AuthBootstrap), so the page stops
      // showing signed-in screens whose every call would fail.
      localStorage.removeItem('pc_token');
      localStorage.removeItem('pc_user');
      window.dispatchEvent(new Event('pc:unauthorized'));
    }
    return Promise.reject(error);
  }
);

// ── Public forms ──────────────────────────────────────────────────────────────
// `website` is a hidden spam trap: real visitors leave it empty.
export const formsApi = {
  contact: (data: { name: string; email: string; subject: string; message: string; website: string }) => api.post('/contact', data),
  subscribe: (data: { email: string; website: string }) => api.post('/newsletter/subscribe', data),
};

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  register: (data: { firstName: string; lastName: string; email: string; phone: string; password: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) => api.post('/auth/login', data),
  forgotPassword: (email: string) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token: string, password: string) => api.post('/auth/reset-password', { token, password }),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data: any) => api.patch('/auth/profile', data),
  getSettings: () => api.get('/auth/settings'),
  updateSettings: (data: any) => api.put('/auth/settings', data),
  updateFullProfile: (data: any) => api.patch('/auth/profile/full', data),
  // Addresses
  addAddress: (data: any) => api.post('/auth/addresses', data),
  deleteAddress: (addressId: string) => api.delete(`/auth/addresses/${addressId}`),
  updateAddress: (addressId: string, data: any) => api.put(`/auth/addresses/${addressId}`, data),
  importAddresses: (csv: string, erase: boolean) => api.post('/auth/addresses/import', { csv, erase }),
  // Packages
  getPackages: () => api.get('/auth/packages'),
  addPackage: (data: any) => api.post('/auth/packages', data),
  deletePackage: (packageId: string) => api.delete(`/auth/packages/${packageId}`),
  updatePackage: (packageId: string, data: any) => api.put(`/auth/packages/${packageId}`, data),
  // Products
  getProducts: () => api.get('/auth/products'),
  addProduct: (data: any) => api.post('/auth/products', data),
  deleteProduct: (productId: string) => api.delete(`/auth/products/${productId}`),
  updateProduct: (productId: string, data: any) => api.put(`/auth/products/${productId}`, data),
  importProducts: (csv: string, erase: boolean) => api.post('/auth/products/import', { csv, erase }),
  // Tickets
  getTickets: (params?: { dateFrom?: string; dateTo?: string; ticketNumber?: string; orderNumber?: string; type?: string; status?: string; tzOffset?: number }) =>
    api.get('/auth/tickets', { params }),
  createTicket: (data: any) => api.post('/auth/tickets', data),
  // Ticket documents: JSON with the file as base64 (PDF/PNG/JPG, max 2 MB); downloads come back as a blob.
  uploadTicketAttachment: (ticketId: string, body: { originalName: string; fileName: string; data: string }) =>
    api.post(`/auth/tickets/${ticketId}/attachments`, body),
  downloadTicketAttachment: (id: string) => api.get(`/auth/tickets/attachments/${id}`, { responseType: 'blob' }),
  // Stores (connection requests)
  getStores: () => api.get('/auth/stores'),
  addStore: (data: { platform: string; storeName: string; storeUrl: string }) => api.post('/auth/stores', data),
  deleteStore: (storeId: string) => api.delete(`/auth/stores/${storeId}`),
  // Saved Quotes
  getSavedQuotes: (params?: { page?: number; limit?: number }) => api.get('/auth/quotes', { params }),
  deleteSavedQuote: (quoteId: string) => api.delete(`/auth/quotes/${quoteId}`),
};

// ── Public config ─────────────────────────────────────────────────────────────
export const configApi = {
  getPublic: () => api.get<{ success: boolean; guestCheckout: 'off' | 'testers' | 'on'; paypalClientId: string | null }>('/config/public'),
};

// A guest's booking token proves they hold that one booking: it can pay for it and claim it, nothing else.
// It travels in a header, never in a URL.
const guestHeaders = (guestToken?: string) => (guestToken ? { headers: { 'x-guest-token': guestToken } } : undefined);
export interface ClaimProof { guestToken?: string; recoveryToken?: string }

// ── Shipments ─────────────────────────────────────────────────────────────────
export const shipmentApi = {
  getRates: (data: QuoteFormData) => api.post('/shipments/rates', data),
  book: (data: any) => api.post('/shipments/book', data),
  guestBook: (data: any) => api.post<{ success: boolean; shipmentId: string; shipmentNumber: string; guestToken: string }>('/shipments/guest/book', data),
  confirmPayment: (id: string, data: { method: string; transactionId: string }, guestToken?: string) =>
    api.post(`/shipments/${id}/confirm-payment`, data, guestHeaders(guestToken)),
  claim: (id: string, proof: ClaimProof) => api.post(`/shipments/${id}/claim`, {}, {
    headers: {
      ...(proof.guestToken ? { 'x-guest-token': proof.guestToken } : {}),
      ...(proof.recoveryToken ? { 'x-recovery-token': proof.recoveryToken } : {}),
    },
  }),
  downloadDocuments: (id: string) => api.get<{ success: boolean; documents: { name: string; document: string }[] }>(`/shipments/${id}/documents`),
  track: (trackingNumber: string) => api.get(`/shipments/track/${encodeURIComponent(trackingNumber)}`),
  cancel: (id: string, reason: string) => api.post(`/shipments/${id}/cancel`, { reason }),
  getMyShipments: (params?: { page?: number; limit?: number; status?: string; excludeStatus?: string; sortBy?: string; sortDir?: 'asc' | 'desc'; search?: string; tracking?: string; reference?: string; shipFromTo?: string; carrier?: string; service?: string; orderFrom?: string; orderTo?: string; dateFrom?: string; dateTo?: string }) =>
    api.get('/shipments/my', { params }),
  getMyShipment: (id: string) => api.get(`/shipments/${id}`),
  // Pay now on a saved, unpaid booking: the server re-quotes it and returns a new booking (or 409 RATE_CHANGED with fresh rates).
  resume: (id: string, data: { acceptWeightAdjustment: boolean; expectedTotal?: number }) =>
    api.post<{ success: boolean; shipmentId: string; shipmentNumber: string }>(`/shipments/${id}/resume`, data),
  downloadInvoice: (id: string) => api.get(`/shipments/${id}/invoice`),
  downloadLabel: (id: string) => api.get(`/shipments/${id}/label`),
};

// ── Invoices ──────────────────────────────────────────────────────────────────
export const invoiceApi = {
  list: (params?: { dateFrom?: string; dateTo?: string; invoiceNumber?: string; status?: string; page?: number; limit?: number; tzOffset?: number }) =>
    api.get('/invoices', { params }),
  get: (id: string) => api.get(`/invoices/${id}`),
};

// ── Payments ──────────────────────────────────────────────────────────────────
export const paymentApi = {
  history: (params?: Record<string, any>) => api.get('/payments/history', { params }),
  createStripeIntent: (shipmentId: string, guestToken?: string) => api.post('/payments/stripe/intent', { shipmentId }, guestHeaders(guestToken)),
  createPayPalOrder: (shipmentId: string, guestToken?: string) => api.post('/payments/paypal/order', { shipmentId }, guestHeaders(guestToken)),
  capturePayPalOrder: (orderId: string, shipmentId: string, guestToken?: string) =>
    api.post('/payments/paypal/capture', { orderId, shipmentId }, guestHeaders(guestToken)),
  // Saved cards. Every call except cardsConfig answers 404 until the server turns the feature on.
  cardsConfig: () => api.get<{ success: boolean; enabled: boolean }>('/payments/cards/config'),
  listCards: () => api.get<{ success: boolean; cards: SavedCard[] }>('/payments/cards'),
  cardSetup: () => api.post<{ success: boolean; clientSecret: string }>('/payments/cards/setup'),
  setDefaultCard: (paymentMethodId: string) => api.post(`/payments/cards/${encodeURIComponent(paymentMethodId)}/default`),
  paySaved: (shipmentId: string, paymentMethodId?: string) =>
    api.post<{ success: boolean; status?: string; requiresAction?: boolean; clientSecret?: string; intentId: string }>('/payments/stripe/pay-saved', { shipmentId, ...(paymentMethodId ? { paymentMethodId } : {}) }),
};

/** A card saved with Stripe: brand, last 4 and expiry only. */
export interface SavedCard { id: string; brand: string; last4: string; expMonth: number; expYear: number; isDefault: boolean }

// ── Admin ─────────────────────────────────────────────────────────────────────
export const adminApi = {
  adjustments: (id: string) => api.get(`/admin/shipments/${id}/adjustments`),
  chargeAdjustment: (id: string, body: { invoiceReference: string; carrierAmount: number; carrierWeight: string }) => api.post(`/admin/shipments/${id}/charge-adjustment`, body),
  approveCustoms: (id: string, codes: string[]) => api.post(`/admin/shipments/${id}/approve-customs`, { codes }),
  getDashboard: () => api.get('/admin/dashboard'),
  getShipments: (params?: any) => api.get('/admin/shipments', { params }),
  updateStatus: (id: string, status: string, note?: string) =>
    api.patch(`/admin/shipments/${id}/status`, { status, note }),
  overridePrice: (id: string, price: number, note?: string) =>
    api.patch(`/admin/shipments/${id}/price`, { price, note }),
  getUsers: (params?: any) => api.get('/admin/users', { params }),
  getAudit: (params?: any) => api.get('/admin/audit', { params }),
  cancelShipment: (id: string, reason: string) => api.post(`/shipments/${id}/cancel`, { reason }),
  retryLabel: (id: string, confirmNotBooked = false) => api.post(`/admin/shipments/${id}/retry-label`, confirmNotBooked ? { confirmNotBooked: true } : {}),
  releaseLabel: (id: string) => api.post(`/admin/shipments/${id}/release-label`),
  refund: (id: string, amount?: number) => api.post(`/admin/shipments/${id}/refund`, amount === undefined ? {} : { amount }),
};

// ── Types ─────────────────────────────────────────────────────────────────────
export interface QuoteFormData {
  originPostal: string;
  destinationPostal: string;
  originCity?: string;
  destinationCity?: string;
  originProvince?: string;
  destinationProvince?: string;
  originCountry?: string;
  shipperType?: 'consumer' | 'business';
  consigneeType?: 'consumer' | 'business';
  destinationCountry?: string;
  originResidential?: boolean;
  destinationResidential?: boolean;
  originName?: string;
  originCompany?: string;
  originStreet?: string;
  originStreet2?: string;
  originPhone?: string;
  originEmail?: string;
  destinationName?: string;
  destinationCompany?: string;
  destinationStreet?: string;
  destinationStreet2?: string;
  destinationPhone?: string;
  destinationEmail?: string;
  weight: number;
  weightUnit?: 'kg' | 'lbs';
  length: number;
  width: number;
  height: number;
  dimensionUnit?: 'cm' | 'in';
  shipmentType?: 'domestic' | 'international';
  description?: string;
  insuranceAmount?: number;
  specialHandling?: boolean;
  quoteType?: 'quick' | 'detailed';
  pickupMethod?: 'schedule_pickup' | 'drop_off';
  pickupLocation?: string;
  pickupInstructions?: string;
  readyHour?: string;
  readyMin?: string;
  closeHour?: string;
  closeMin?: string;
  specialServices?: {
    signatureRequired?: boolean;
    adultSignature?: boolean;
    saturdayDelivery?: boolean;
    holdForPickup?: boolean;
  };
  packages?: Array<{
    length: number;
    width: number;
    height: number;
    weight: number;
    insuranceAmount?: number;
    description?: string;
    specialHandling?: boolean;
    freightClass?: string;
  }>;
}

export interface Rate {
  carrierId: string;
  carrierName: string;
  serviceCode: string;
  serviceName: string;
  totalCharge: number;
  tariffPrice?: number;
  currency: string;
  transitDays: number | null; // null = the carrier gave no transit time
  transitDaysUnit?: 'business' | 'calendar'; // calendar = counted from the carrier's delivery date
  estimatedDelivery?: string;
  mode?: number;
  dropOffOnly?: boolean; // FedEx: a carrier pickup cannot be arranged, the parcel must be dropped off
  isCheapest?: boolean;
  isFastest?: boolean;
  isBestValue?: boolean;
}

export interface Address {
  name: string;
  company?: string;
  street: string;
  street2?: string;
  city: string;
  province: string;
  postalCode: string;
  country: string;
  phone: string;
  email?: string;
  isResidential?: boolean;
  addressType?: 'consumer' | 'business';
}
