import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import './globals.css';
import JsonLd from '@/components/seo/JsonLd';
import AuthBootstrap from '@/components/AuthBootstrap';
import { OG_IMAGE, SITE_NAME, SITE_URL, organizationSchema, serviceSchema, websiteSchema } from '@/lib/seo';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800'],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: {
    default: SITE_NAME, // fallback for pages without their own title, so none repeats the home title
    template: '%s | Pilot Courier',
  },
  description:
    'Compare shipping rates from UPS, FedEx, DHL, Purolator and more. Book shipments, print labels and track parcels in Canada and worldwide with Pilot Courier.',
  // No site-wide canonical here: a canonical set at the root is inherited by every page that does not
  // set its own, which would tell search engines that all of them are duplicates of the home page.
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  formatDetection: { telephone: false, email: false, address: false },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: 'en_CA',
    url: '/',
    title: SITE_NAME,
    description: 'Compare discounted courier rates from Canada, book online, print your label and track your parcel.',
    images: [OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_NAME,
    description: 'Compare discounted courier rates from Canada, book online, print your label and track your parcel.',
    images: [OG_IMAGE.url],
  },
  icons: {
    icon: [{ url: '/favicon.ico', sizes: '48x48' }, { url: '/images/icon-192.png', sizes: '192x192', type: 'image/png' }],
    apple: '/images/icon-192.png',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0c2461',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
<html lang="en-CA" className={inter.variable}>
        <body className="font-sans antialiased bg-white text-gray-900">
        <JsonLd graph={[organizationSchema(), websiteSchema(), serviceSchema()]} />
        <AuthBootstrap />
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#0c2461',
              color: '#fff',
              borderRadius: '10px',
              fontFamily: 'var(--font-inter)',
              fontSize: '14px',
              fontWeight: '500',
            },
            success: {
              iconTheme: { primary: '#f97316', secondary: '#fff' },
            },
            error: {
              style: { background: '#dc2626' },
            },
          }}
        />
      </body>
    </html>
  );
}
