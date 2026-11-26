// pages/_app.js
import Script from 'next/script';
import { Archivo, Inter, JetBrains_Mono } from 'next/font/google';
import { SessionProvider } from 'next-auth/react';
import Toaster from '@/components/ui/Toaster';
import RouteProgress from '@/components/ui/RouteProgress';
import '@/lib/client/checkoutAccess';
import '@/styles/globals.css';

const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' });
const archivo = Archivo({ subsets: ['latin'], display: 'swap', weight: ['600', '700', '800', '900'], variable: '--font-archivo' });
const mono = JetBrains_Mono({ subsets: ['latin'], display: 'swap', weight: ['400', '500', '700'], variable: '--font-jetbrains' });

const GA_ID = 'G-W9ZEH7YM1E';

export default function App({ Component, pageProps: { session, ...pageProps } }) {
  const getLayout = Component.getLayout || ((page) => page);

  return (
    <>
      {/* Font variables live on :root so portals (modals, toasts) inherit them too. */}
      <style jsx global>{`
        :root {
          --font-inter: ${inter.style.fontFamily};
          --font-archivo: ${archivo.style.fontFamily};
          --font-jetbrains: ${mono.style.fontFamily};
        }
      `}</style>

      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="gtag-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}');`}
      </Script>

      <SessionProvider session={session}>
        <RouteProgress />
        {getLayout(<Component {...pageProps} />)}
        <Toaster />
      </SessionProvider>
    </>
  );
}
