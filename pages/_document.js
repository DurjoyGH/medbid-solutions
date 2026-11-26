// pages/_document.js
// Fonts are self-hosted through next/font and analytics loads via next/script
// in _app.js. The only blocking script is the tiny checkout redirect.
import { Html, Head, Main, NextScript } from 'next/document';
import { CHECKOUT_GUARD_SCRIPT } from '@/lib/client/checkoutAccess';

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <script dangerouslySetInnerHTML={{ __html: CHECKOUT_GUARD_SCRIPT }} />
        <link rel="icon" href="/favicon.png?v=2" type="image/png" />
        <link rel="shortcut icon" href="/favicon.png?v=2" type="image/png" />
        <link rel="apple-touch-icon" href="/favicon.png?v=2" />
        <meta name="theme-color" content="#272930" />
        <link rel="preconnect" href="https://res.cloudinary.com" />
        <link rel="dns-prefetch" href="https://res.cloudinary.com" />
      </Head>
      <body className="antialiased">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
