import '../styles/globals.css';
import type { AppProps } from 'next/app';
import Head from 'next/head';
import { Toaster } from 'sonner';
import { RestaurantProvider } from '../contexts/RestaurantContext';
import { TenantProvider } from '../contexts/TenantContext';

export default function App({ Component, pageProps }: AppProps) {
  return (
    <TenantProvider>
      <RestaurantProvider>
        <Head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
          <meta name="theme-color" content="#D4AF37" />
          <meta name="apple-mobile-web-app-capable" content="yes" />
          <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
          <meta name="apple-mobile-web-app-title" content="Menu Digital" />
          <meta name="mobile-web-app-capable" content="yes" />
          <meta name="format-detection" content="telephone=no" />
          <link rel="manifest" href="/manifest.json" />
          <link rel="apple-touch-icon" href="/icon-192.png" />
        </Head>
        <Component {...pageProps} />
        <Toaster 
          position="top-center"
          offset={80}
          toastOptions={{
            style: {
              background: '#15803d',
              color: '#fff',
              border: 'none',
              borderRadius: '50px',
              padding: '12px 24px',
              fontSize: '0.9rem',
              fontWeight: '600',
              boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
            },
          }}
        />
      </RestaurantProvider>
    </TenantProvider>
  );
}
