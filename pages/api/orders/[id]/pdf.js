// pages/api/orders/[id]/pdf.js
import dbConnect from '@/lib/mongodb';
import Order from '@/models/Order';
import { getAuthSession, requireAdmin } from '@/lib/auth/rbac';
import puppeteer from 'puppeteer';
import { createInvoiceToken } from '@/lib/auth/invoiceToken';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  const session = await getAuthSession(req, res);
  if (!session) return res.status(401).json({ error: 'Unauthorized' });
  await dbConnect();

  const { id } = req.query;
  const isAdmin = session.user.accountType === 'admin';
  if (isAdmin && !(await requireAdmin(req, res, 'Orders'))) return;
  const query = isAdmin ? { orderId: id } : { orderId: id, user: session.user.id };
  const order = await Order.findOne(query).lean();
  if (!order) return res.status(404).json({ error: 'Order not found.' });

  // The server opens its own page. Never build this address from request
  // headers: a forged Host header would point the headless browser elsewhere.
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || `http://localhost:${req.socket.localPort}`;

  let browser;
  try {
    browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--disable-setuid-sandbox'] });
    const page = await browser.newPage();
    
    // Set viewport to a good print size
    await page.setViewport({ width: 794, height: 1123 });
    
    const targetUrl = `${baseUrl}/invoice/${order.orderId}?token=${createInvoiceToken(order.orderId)}`;
    const response = await page.goto(targetUrl, { waitUntil: 'networkidle0' });
    if (!response?.ok()) throw new Error(`Invoice page returned ${response?.status()}`);
    const pdfBuffer = await page.pdf({ 
      format: 'A4', 
      printBackground: true,
      margin: { top: '0', right: '0', bottom: '0', left: '0' }
    });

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
