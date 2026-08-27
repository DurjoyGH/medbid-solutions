//pages/api/orders/[id]/pdf.js

import puppeteer from 'puppeteer';
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]";
import dbConnect from "@/lib/mongodb";
import Order from "@/models/Order";

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);
  if (!session) return res.status(401).json({ error: "Unauthorized" });

  const { id } = req.query;

  await dbConnect();
  // Ensure the user actually owns this order
  const order = await Order.findOne({ orderId: id, user: session.user.id });
  if (!order) return res.status(404).json({ error: "Order not found" });

  let browser = null;
  try {
    browser = await puppeteer.launch({
      headless: "new",
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const page = await browser.newPage();
    
    // Resolve host
    const protocol = req.headers['x-forwarded-proto'] || 'http';
    const host = req.headers.host || 'localhost:3000';
    const url = `${protocol}://${host}/invoice/${id}?secret=super_secret_invoice_key_123`;

    await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });

    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '0', right: '0', bottom: '0', left: '0' }
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="Invoice-${id}.pdf"`);
    res.end(Buffer.from(pdfBuffer));
  } catch (error) {
    console.error("PDF Generation Error:", error);
    return res.status(500).json({ error: "Failed to generate PDF" });
  } finally {
    if (browser) await browser.close();
  }
}
