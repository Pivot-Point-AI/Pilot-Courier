// Single source of truth for Pilot Courier contact details. Change them here, nowhere else.
export const COMPANY = {
  name: 'Pilot Courier Ltd.',
  email: 'support@pilotcourier.com',
  phones: [
    { display: '647-701-7778', tel: '6477017778' },
    { display: '1-888-200-1845', tel: '18882001845' },
  ],
  // WhatsApp shares the main office number (647-701-7778). `wa.me` wants the country code and digits only.
  whatsapp: { display: '647-701-7778', url: 'https://wa.me/16477017778' },
  address: {
    street: '30 Eglinton Ave W, Unit 401',
    city: 'Mississauga',
    region: 'ON',
    postal: 'L5R 3E7',
    country: 'Canada',
  },
  officeHours: ['Monday to Friday, 9:00 AM – 7:00 PM', 'Saturday, 10:00 AM – 6:00 PM'],
  supportHours: 'Monday to Saturday, 9:00 AM – 6:00 PM',
} as const;

/** The one pickup sentence, word for word the same on every page. */
export const PICKUP_NOTE = 'Some carriers charge extra for pickup. Please check the final price in your quote before you book.';

export const COMPANY_ADDRESS_LINE1 = COMPANY.address.street;
export const COMPANY_ADDRESS_LINE2 = `${COMPANY.address.city}, ${COMPANY.address.region} ${COMPANY.address.postal}, ${COMPANY.address.country}`;
export const COMPANY_MAILTO = `mailto:${COMPANY.email}`;
