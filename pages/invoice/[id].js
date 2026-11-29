// pages/invoice/[id].js — one order's invoice on a clean page, which the
// browser prints or saves as a PDF. Open to the customer who placed the order
// and to staff with the Orders permission.
import Head from 'next/head';
import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { Printer } from 'lucide-react';
import dbConnect from '@/lib/mongodb';
import Order from '@/models/Order';
import InvoiceDocument from '@/components/account/InvoiceDocument';
import { serializeOrder, ORDER_PRODUCT_POPULATE } from '@/lib/services/orderService';
import { getAuthSession, requireAdmin } from '@/lib/auth/rbac';

export default function InvoicePage({ order, generatedAt }) {
  const { query } = useRouter();

  // "?print=1" opens the print window as soon as the page is ready to be printed.
  useEffect(() => {
    if (!query.print) return undefined;
    let cancelled = false;
    Promise.all([document.fonts.ready, ...Array.from(document.images, (image) => image.decode().catch(() => {}))]).then(() => {
      if (!cancelled) window.print();
    });
    return () => {
      cancelled = true;
    };
  }, [query.print]);

  return (
    <>
      <Head>
        {/* Browsers suggest the title as the PDF's file name. */}
        <title>{`Invoice-${order.orderId}`}</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <div className="mx-auto min-h-screen max-w-4xl bg-white p-5 sm:p-8 lg:p-12 print:min-h-0 print:p-0">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-mist px-4 py-3 print:hidden">
          <p className="text-sm text-ink/70">To download, choose “Save as PDF” as the printer.</p>
          <button type="button" onClick={() => window.print()} className="btn btn-primary btn-sm">
            <Printer size={15} aria-hidden="true" /> Save as PDF
          </button>
        </div>
        <InvoiceDocument order={order} generatedAt={generatedAt} />
      </div>
      <style jsx global>{`
        @page {
          size: A4;
          margin: 12mm;
        }
        @media print {
          html,
          body {
            background: #fff;
          }
          * {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        }
      `}</style>
    </>
  );
}

// requireAdmin answers API requests itself; a page only needs its yes or no.
const silently = (res) => ({
  getHeader: (name) => res.getHeader(name),
  setHeader: (name, value) => res.setHeader(name, value),
  status() {
    return this;
  },
  json() {},
});

export async function getServerSideProps({ req, res, params }) {
  res.setHeader('Cache-Control', 'private, no-store');

  const session = await getAuthSession(req, res);
  if (!session) return { redirect: { destination: '/auth/login', permanent: false } };

  const query = { orderId: params.id };
  if (session.user.accountType === 'admin') {
    if (!(await requireAdmin(req, silently(res), 'Orders'))) return { notFound: true };
  } else {
    query.user = session.user.id;
  }

  await dbConnect();
  const order = await Order.findOne(query).populate(ORDER_PRODUCT_POPULATE).lean();
  if (!order) return { notFound: true };

  return {
    props: {
      order: JSON.parse(JSON.stringify(serializeOrder(order))),
      generatedAt: new Date().toISOString(),
    },
  };
}
