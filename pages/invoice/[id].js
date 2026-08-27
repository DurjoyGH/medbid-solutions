import Head from 'next/head';
import dbConnect from "@/lib/mongodb";
import Order from "@/models/Order";
import Image from "next/image";

export default function InvoicePage({ order }) {
  if (!order) return <div>Order not found</div>;

  return (
    <> 
    <Head>
     <meta name="robots" content="noindex, nofollow" />
    </Head>
    <div className="min-h-screen bg-[#ECE5DB] p-8 font-['Abhaya_Libre'] text-[#4A1D11] lg:p-12">
      {/* Header */}
      <div className="flex flex-col items-center justify-between gap-6 border-b border-[#4A1D11]/15 pb-8 sm:flex-row sm:items-start">
        <div className="flex flex-col items-center sm:items-start">
          <div className="relative h-12 w-32">
            <Image src="/logo.png" alt="64/4 Ateliers" fill className="object-contain object-left" priority />
          </div>
          <p className="mt-2 text-[11px] uppercase tracking-[0.15em] text-[#4A1D11]/60">
            The Essence of Purposeful Design
          </p>
        </div>
        <div className="text-center sm:text-right">
          <h1 className="font-['PP_New_Editorial'] text-3xl">INVOICE</h1>
          <p className="mt-2 text-sm font-medium">#{order.orderId}</p>
          <p className="text-xs text-[#4A1D11]/60">{new Date(order.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
        </div>
      </div>

      {/* Details */}
      <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2">
        <div>
          <h3 className="mb-2 text-[11px] uppercase tracking-[0.2em] text-[#4A1D11]/60">Billed To</h3>
          <p className="text-base font-medium">{order.shippingAddress?.fullName}</p>
          <p className="mt-1 text-sm text-[#4A1D11]/80">{order.shippingAddress?.address}</p>
          <p className="text-sm text-[#4A1D11]/80">{order.shippingAddress?.city}</p>
          <p className="mt-2 text-sm text-[#4A1D11]/80">Phone: {order.shippingAddress?.phone}</p>
        </div>
        <div className="sm:text-right">
          <h3 className="mb-2 text-[11px] uppercase tracking-[0.2em] text-[#4A1D11]/60">Payment Method</h3>
          <p className="text-sm font-medium">{order.paymentMethod || 'Cash on Delivery'}</p>
          <h3 className="mb-2 mt-4 text-[11px] uppercase tracking-[0.2em] text-[#4A1D11]/60">Status</h3>
          <p className="text-sm font-medium uppercase tracking-wider">{order.status}</p>
        </div>
      </div>

      {/* Items Table */}
      <div className="mt-10">
        <div className="grid grid-cols-[3fr_1fr_1fr] border-b border-[#4A1D11]/30 pb-2 text-[11px] uppercase tracking-[0.15em] text-[#4A1D11]/60">
          <div className="text-left">Product</div>
          <div className="text-center">Qty</div>
          <div className="text-right">Price</div>
        </div>
        <div className="mt-4 space-y-4">
          {order.items.map(item => (
            <div key={item._id} className="grid grid-cols-[3fr_1fr_1fr] items-center border-b border-[#4A1D11]/10 pb-4 text-sm">
              <div>
                <p className="font-medium text-[#4A1D11]">{item.name}</p>
                <p className="text-xs text-[#4A1D11]/60">
                  {item.color ? `${item.color} · ${item.size}` : item.size}
                </p>
              </div>
              <div className="text-center">{item.quantity}</div>
              <div className="text-right">৳{((item.salePrice ?? item.price) * item.quantity).toLocaleString()}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Summary Totals */}
      <div className="mt-8 flex justify-end">
        <div className="w-full max-w-xs space-y-2 border-t border-[#4A1D11]/30 pt-4 text-sm">
          <div className="flex justify-between">
            <span className="text-[#4A1D11]/70">Subtotal</span>
            <span>৳{(order.subtotal || order.total).toLocaleString()}</span>
          </div>
          {order.discountAmount > 0 && (
            <div className="flex justify-between text-green-800">
              <span>Discount {order.couponCode ? `(${order.couponCode})` : ''}</span>
              <span>-৳{order.discountAmount.toLocaleString()}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-[#4A1D11]/70">Shipping</span>
            <span>৳{(order.shippingFee || 0).toLocaleString()}</span>
          </div>
          <div className="mt-4 flex justify-between border-t border-[#4A1D11]/15 pt-4">
            <span className="font-['PP_New_Editorial'] text-xl">Total</span>
            <span className="font-['PP_New_Editorial'] text-xl font-medium">৳{order.total.toLocaleString()}</span>
          </div>
        </div>
      </div>
      
      <div className="mt-16 text-center text-[10px] uppercase tracking-[0.2em] text-[#4A1D11]/40">
        <p>Thank you for shopping with 64/4 Ateliers</p>
      </div>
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
      order: JSON.parse(JSON.stringify(order)),
    },
  };
}
