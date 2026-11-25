import Head from 'next/head';
import dbConnect from "@/lib/mongodb";
import Order from "@/models/Order";
import InvoiceDocument from '@/components/account/InvoiceDocument';
import { serializeOrder } from '@/lib/services/orderService';

export default function InvoicePage({ order }) {
  if (!order) return <div>Order not found</div>;

  return (
    <>
      <Head>
        <title>{`Invoice ${order.orderId} | MedBid Solutions`}</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <div className="mx-auto min-h-screen max-w-4xl bg-white p-8 lg:p-12">
        <InvoiceDocument order={order} />
      </div>
    </>
  );
}

export async function getServerSideProps(context) {
  const { id } = context.params;
  
  if (context.query.secret !== 'super_secret_invoice_key_123') {
    return { notFound: true };
  }

  await dbConnect();
  const order = await Order.findOne({ orderId: id }).lean();
  
  if (!order) return { notFound: true };

  return {
    props: {
      order: JSON.parse(JSON.stringify(serializeOrder(order))),
    },
  };
}
