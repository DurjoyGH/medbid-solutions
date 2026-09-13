// pages/api/orders/[id]/pdf.js
import dbConnect from '@/lib/mongodb';
import Order from '@/models/Order';
import { getAuthSession } from '@/lib/auth/rbac';
import puppeteer from 'puppeteer';

function renderInvoiceHtml(order) {
  const addr = order.shippingAddressSnapshot;
  const rows = order.items.map((i) => `
    <tr>
      <td style="padding:10px 0;border-bottom:1px solid #eee;">
        <strong>${i.productNameSnapshot}</strong><br/>
        <span style="font-size:11px;color:#666;">${i.colorSnapshot || ''} ${i.sizeSnapshot ? '· ' + i.sizeSnapshot : ''}</span>
      </td>
      <td style="text-align:center;border-bottom:1px solid #eee;">${i.quantity}</td>
      <td style="text-align:right;border-bottom:1px solid #eee;">৳${Number(i.lineTotal?.toString() || 0).toLocaleString()}</td>
    </tr>`).join('');

  return `
  <html><head><meta charset="utf-8"/><style>
    body{font-family:Arial,sans-serif;color:#0A0A0A;padding:40px;}
    .header{display:flex;justify-content:space-between;border-bottom:3px solid #0A0A0A;padding-bottom:20px;}
    table{width:100%;border-collapse:collapse;margin-top:20px;}
    .total-row td{padding-top:10px;font-weight:bold;font-size:18px;border-top:2px solid #0A0A0A;}
  </style></head><body>
    <div class="header">
      <div><h1 style="margin:0;">NOVAMART</h1></div>
      <div style="text-align:right;">
        <h2 style="margin:0;">INVOICE</h2>
        <p style="font-family:monospace;">#${order.orderId}</p>
        <p>${new Date(order.placedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
      </div>
    </div>
    <div style="margin-top:20px;">
      <strong>Billed To:</strong><br/>
      ${addr.fullName}<br/>${addr.address}<br/>${addr.city}<br/>Phone: ${addr.phone}
    </div>
    <table>
      <thead><tr><th style="text-align:left;">Product</th><th>Qty</th><th style="text-align:right;">Total</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <table>
      <tr><td colspan="2">Subtotal</td><td style="text-align:right;">৳${Number(order.subtotal?.toString() || 0).toLocaleString()}</td></tr>
      ${Number(order.discountTotal?.toString() || 0) > 0 ? `<tr><td colspan="2">Discount ${order.couponCode ? '(' + order.couponCode + ')' : ''}</td><td style="text-align:right;">-৳${Number(order.discountTotal?.toString() || 0).toLocaleString()}</td></tr>` : ''}
      <tr><td colspan="2">Shipping</td><td style="text-align:right;">৳${Number(order.shippingCost?.toString() || 0).toLocaleString()}</td></tr>
      <tr class="total-row"><td colspan="2">Total</td><td style="text-align:right;">৳${Number(order.grandTotal?.toString() || 0).toLocaleString()}</td></tr>
    </table>
    <p style="margin-top:40px;text-align:center;font-size:11px;color:#999;">Thank you for shopping with NovaMart</p>
  </body></html>`;
}

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  const session = await getAuthSession(req, res);
  if (!session) return res.status(401).json({ error: 'Unauthorized' });
  await dbConnect();

  const { id } = req.query;
  const query = session.user.accountType === 'admin' ? { orderId: id } : { orderId: id, user: session.user.id };
  const order = await Order.findOne(query).lean();
  if (!order) return res.status(404).json({ error: 'Order not found.' });

  let browser;
  try {
    browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--disable-setuid-sandbox'] });
    const page = await browser.newPage();
    await page.setContent(renderInvoiceHtml(order), { waitUntil: 'networkidle0' });
    const pdfBuffer = await page.pdf({ format: 'A4', printBackground: true });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Invoice-${order.orderId}.pdf`);
    return res.end(pdfBuffer);
  } catch (err) {
    console.error('PDF generation failed:', err);
    return res.status(500).json({ error: 'Failed to generate invoice PDF.' });
  } finally {
    if (browser) await browser.close();
  }
}
