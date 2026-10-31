import Head from 'next/head';
import dbConnect from "@/lib/mongodb";
import Order from "@/models/Order";
import Logo from '@/components/ui/Logo';
import { brand } from '@/constants/brand';
import { serializeOrder } from '@/lib/services/orderService';

export default function InvoicePage({ order }) {
  if (!order) return <div>Order not found</div>;

  return (
    <> 
    <Head>
     <meta name="robots" content="noindex, nofollow" />
    </Head>
    <div className="min-h-screen bg-white p-8 font-['Inter'] text-black lg:p-12">
      <div className="flex flex-col items-center justify-between gap-6 border-b border-[#272930]/20 pb-8 sm:flex-row sm:items-start">
        <div className="flex flex-col items-center sm:items-start">
          <Logo />
          <p className="mt-2 max-w-[220px] text-[11px] uppercase tracking-[0.1em] text-black/50">
            {brand.tagline}
          </p>
        </div>
        <div className="text-center sm:text-right">
          <h1 className="font-['Archivo'] font-extrabold uppercase text-3xl">INVOICE</h1>
          <p className="mt-2 text-sm font-bold font-mono">#{order.orderId}</p>
          <p className="text-xs text-black/50">{new Date(order.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2">
        <div>
          <h3 className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-black/50">Billed To</h3>
          <p className="text-base font-bold">{order.shippingAddressSnapshot?.fullName || order.guestName}</p>
          <p className="mt-1 text-sm text-black/70">{order.shippingAddressSnapshot?.address}</p>
          <p className="text-sm text-black/70">{order.shippingAddressSnapshot?.city}</p>
          <p className="mt-2 text-sm text-black/70">Phone: {order.shippingAddressSnapshot?.phone || order.guestPhone}</p>
        </div>
        <div className="sm:text-right">
          <h3 className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-black/50">Payment Method</h3>
          <p className="text-sm font-bold">{order.paymentMethod || 'Cash on Delivery'}</p>
          <h3 className="mb-2 mt-4 text-[11px] font-bold uppercase tracking-[0.2em] text-black/50">Status</h3>
          <p className="text-sm font-bold uppercase tracking-wider">{order.status}</p>
        </div>
      </div>

      <div className="mt-10">
        <div className="grid grid-cols-[3fr_1fr_1fr] border-b border-[#272930]/20 pb-2 text-[11px] font-bold uppercase tracking-[0.1em] text-black/50">
          <div className="text-left">Product</div>
          <div className="text-center">Qty</div>
          <div className="text-right">Price</div>
        </div>
        <div className="mt-4 space-y-4 font-mono">
          {order.items.map(item => (
            <div key={item.id} className="grid grid-cols-[3fr_1fr_1fr] items-center border-b border-black/10 pb-4 text-sm">
              <div>
                <p className="font-bold text-black font-sans">{item.name}</p>
                <p className="text-xs text-black/50">
                  {item.colorLabel ? `${item.colorLabel} · ${item.sizeLabel}` : item.sizeLabel}
                </p>
              </div>
              <div className="text-center">{item.quantity}</div>
              <div className="text-right">৳{((item.salePrice ?? item.price) * item.quantity).toLocaleString()}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8 flex justify-end">
        <div className="w-full max-w-xs space-y-2 border-t border-[#272930]/20 pt-4 text-sm font-mono">
          <div className="flex justify-between">
            <span className="text-black/60 font-sans">Subtotal</span>
            <span>৳{(order.subtotal || order.total).toLocaleString()}</span>
          </div>
          {order.discountTotal > 0 && (
            <div className="flex justify-between text-[#2E6B34]">
              <span className="font-sans">Discount {order.couponCode ? `(${order.couponCode})` : ''}</span>
              <span>-৳{order.discountTotal.toLocaleString()}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-black/60 font-sans">Shipping</span>
            <span>৳{(order.shippingCost || 0).toLocaleString()}</span>
          </div>
          <div className="mt-4 flex justify-between border-t border-[#272930]/20 pt-4">
            <span className="font-['Archivo'] font-bold text-xl font-sans">Total</span>
            <span className="text-xl font-bold">৳{order.total.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div className="mt-16 text-center text-[10px] uppercase tracking-[0.2em] text-black/40">
        <p>Thank you for shopping with MedBid Solutions</p>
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
      order: JSON.parse(JSON.stringify(serializeOrder(order))),
    },
  };
}
