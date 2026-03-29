import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import Providers from './providers';
import TopNavBar from '@/src/shared/ui/organisms/TopNavBar';

import BackgroundAnimation from '@/src/shared/ui/atoms/BackgroundAnimation';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '700', '800'],
  variable: '--font-display',
  display: 'optional',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://dhart1111.com'),
  title: {
    default: 'Dhart 11:11 - Arte que Vistes. Estilo que Inspiras.',
    template: '%s | Dhart 11:11',
  },
  description: 'Explora las ultimas creaciones de Dhart 11:11. Moda, arte y estilo que inspira.',
  openGraph: {
    siteName: 'Dhart 11:11',
    locale: 'es_ES',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
  },
  robots: {
    index: true,
    follow: true,
  },
};

const ga4Id = process.env.NEXT_PUBLIC_GA4_ID;
const clarityId = process.env.NEXT_PUBLIC_CLARITY_ID;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined"
          rel="stylesheet"
        />
      </head>
      <body
        className={`${plusJakarta.variable} bg-background-light dark:bg-background-dark font-display text-gray-900 dark:text-gray-100`}
      >
        {/* Google Analytics 4 */}
        {ga4Id && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`
                window.dataLayer=window.dataLayer||[];
                function gtag(){dataLayer.push(arguments);}
                gtag('js',new Date());
                gtag('config','${ga4Id}');
              `}
            </Script>
          </>
        )}

        {/* Microsoft Clarity */}
        {clarityId && (
          <Script id="clarity-init" strategy="afterInteractive">
            {`
              (function(c,l,a,r,i,t,y){
                c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
              })(window,document,"clarity","script","${clarityId}");
            `}
          </Script>
        )}

        <Providers>
          <BackgroundAnimation />
          <TopNavBar />
          {children}
        </Providers>
      </body>
    </html>
  );
}
