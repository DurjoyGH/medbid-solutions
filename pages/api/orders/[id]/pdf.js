// pages/api/orders/[id]/pdf.js
import dbConnect from '@/lib/mongodb';
import Order from '@/models/Order';
import { getAuthSession } from '@/lib/auth/rbac';
import puppeteer from 'puppeteer';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  const session = await getAuthSession(req, res);
  if (!session) return res.status(401).json({ error: 'Unauthorized' });
  await dbConnect();

  const { id } = req.query;
  const query = session.user.accountType === 'admin' ? { orderId: id } : { orderId: id, user: session.user.id };
  const order = await Order.findOne(query).lean();
  if (!order) return res.status(404).json({ error: 'Order not found.' });

  const protocol = req.headers['x-forwarded-proto'] || 'http';
  const host = req.headers.host || 'localhost:3000';
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || `${protocol}://${host}`;
  const targetUrl = `${baseUrl}/invoice/${order.orderId}?secret=super_secret_invoice_key_123`;

  let browser;
  try {
    browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--disable-setuid-sandbox'] });
    const page = await browser.newPage();
    
    // Set viewport to a good print size
    await page.setViewport({ width: 794, height: 1123 });
    
    await page.goto(targetUrl, { waitUntil: 'networkidle0' });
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
