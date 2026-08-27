//pages/_app.js
import { SessionProvider } from "next-auth/react";
import Toaster from "@/components/ui/Toaster";
import "@/styles/globals.css";
import "@/styles/products/product-page.css";
import "@/styles/products/product-card.css";
import "@/styles/products/filters.css";

export default function App({ Component, pageProps: { session, ...pageProps } }) {
  const getLayout = Component.getLayout || ((page) => page);

  return (
    <SessionProvider session={session}>
      {getLayout(<Component {...pageProps} />)}
      <Toaster />
    </SessionProvider>
  );
}