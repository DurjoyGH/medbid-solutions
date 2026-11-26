import Head from 'next/head';
import dbConnect from "@/lib/mongodb";
import Order from "@/models/Order";
import InvoiceDocument from '@/components/account/InvoiceDocument';
import { serializeOrder, ORDER_PRODUCT_POPULATE } from '@/lib/services/orderService';
import { verifyInvoiceToken } from '@/lib/auth/invoiceToken';

export default function InvoicePage({ order, generatedAt }) {
  if (!order) return <div>Order not found</div>;

  return (
    <>
      <Head>
        <title>{`Invoice ${order.orderId} | MedBid Solutions`}</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <div className="mx-auto min-h-screen max-w-4xl bg-white p-8 lg:p-12">
        <InvoiceDocument order={order} generatedAt={generatedAt} />
      </div>
    </>
  );
}

export async function getServerSideProps(context) {
  const { id } = context.params;
  
  // Only the PDF endpoint, after checking who is asking, can issue this token.
  if (!verifyInvoiceToken(id, context.query.token)) {
    return { notFound: true };
  }
  context.res.setHeader('Cache-Control', 'private, no-store');

  await dbConnect();
  const order = await Order.findOne({ orderId: id }).populate(ORDER_PRODUCT_POPULATE).lean();
  
  if (!order) return { notFound: true };

  return {
    props: {
      order: JSON.parse(JSON.stringify(serializeOrder(order))),
      generatedAt: new Date().toISOString(),
    },
  };
}
