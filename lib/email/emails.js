import { transporter } from './mailer';
import { generateEmailTemplate } from './template';
import User from '@/models/User';

const generateOrderTable = (order) => {
  const itemsHtml = order.items.map(item => {
    const productName = item.name;
    const category = item.product?.category?.name || 'N/A';
    const collection = item.product?.collection?.name || 'N/A';
    const count = item.quantity;
    const amount = item.price;
    return `
      <tr>
        <td style="padding: 12px; border-bottom: 1px solid rgba(0, 0, 0, 0.1);">${productName}</td>
        <td style="padding: 12px; border-bottom: 1px solid rgba(0, 0, 0, 0.1);">${category}</td>
        <td style="padding: 12px; border-bottom: 1px solid rgba(0, 0, 0, 0.1);">${collection}</td>
        <td style="padding: 12px; border-bottom: 1px solid rgba(0, 0, 0, 0.1); text-align: center;">${count}</td>
        <td style="padding: 12px; border-bottom: 1px solid rgba(0, 0, 0, 0.1); text-align: right;">${amount} BDT</td>
      </tr>
    `;
  }).join('');

  return `
    <div class="table-wrapper" style="margin: 30px 0; border: 1px solid rgba(0, 0, 0, 0.2); border-radius: 4px; overflow-x: auto; max-width: 100%;">
      <table class="responsive-table" style="width: 100%; min-width: 480px; border-collapse: collapse; text-align: left; font-size: 14px; color: #272930;">
        <thead style="background-color: rgba(0, 0, 0, 0.05); text-transform: uppercase; font-size: 11px; letter-spacing: 0.1em;">
          <tr>
            <th style="padding: 12px; border-bottom: 1px solid rgba(0, 0, 0, 0.2);">Product</th>
            <th style="padding: 12px; border-bottom: 1px solid rgba(0, 0, 0, 0.2);">Category</th>
            <th style="padding: 12px; border-bottom: 1px solid rgba(0, 0, 0, 0.2);">Collection</th>
            <th style="padding: 12px; border-bottom: 1px solid rgba(0, 0, 0, 0.2); text-align: center;">Qty</th>
            <th style="padding: 12px; border-bottom: 1px solid rgba(0, 0, 0, 0.2); text-align: right;">Amount</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
        <tfoot style="font-weight: 600; background-color: rgba(0, 0, 0, 0.02);">
          <tr>
            <td colspan="4" style="padding: 12px; text-align: right; border-top: 1px solid rgba(0, 0, 0, 0.2);">Subtotal</td>
            <td style="padding: 12px; text-align: right; border-top: 1px solid rgba(0, 0, 0, 0.2);">${order.subtotal} BDT</td>
          </tr>
          <tr>
            <td colspan="4" style="padding: 12px; text-align: right;">Discount</td>
            <td style="padding: 12px; text-align: right;">-${order.discountAmount || 0} BDT</td>
          </tr>
          <tr>
            <td colspan="4" style="padding: 12px; text-align: right;">Shipping Fee</td>
            <td style="padding: 12px; text-align: right;">${order.shippingFee || 0} BDT</td>
          </tr>
          <tr>
            <td colspan="4" style="padding: 12px; text-align: right; border-top: 1px solid rgba(0, 0, 0, 0.2);"><strong>Total</strong></td>
            <td style="padding: 12px; text-align: right; border-top: 1px solid rgba(0, 0, 0, 0.2);"><strong>${order.total} BDT</strong></td>
          </tr>
        </tfoot>
      </table>
    </div>
    <div style="background-color: rgba(0, 0, 0, 0.05); padding: 15px; border-radius: 4px; font-size: 13px;">
      <strong style="font-size: 14px;">Order Summary:</strong><br/>
      <div style="margin-top: 8px;">
        <span style="opacity: 0.8;">Order ID:</span> <strong>#${order.orderId}</strong><br/>
        <span style="opacity: 0.8;">Status:</span> <strong>${order.status}</strong><br/>
        <span style="opacity: 0.8;">Date:</span> ${new Date(order.createdAt || Date.now()).toLocaleString('en-US', { timeZone: 'Asia/Dhaka', dateStyle: 'medium', timeStyle: 'short' })}
      </div>
    </div>
  `;
};

export const sendOrderConfirmationEmail = async (to, order) => {
  const content = `
    <h2 style="font-size: 24px; font-weight: 500; margin-top: 0; color: #272930;">Order Confirmed</h2>
    <p style="color: #272930; opacity: 0.8;">
      Thank you for shopping at MedBid Solutions. Your order <strong>#${order.orderId}</strong> has been successfully placed.
    </p>
    ${generateOrderTable(order)}
    <p style="color: #272930; opacity: 0.8; margin-top: 20px;">
      We will notify you once your order is shipped.
    </p>
  `;
  const html = generateEmailTemplate(content, 'Order Confirmation');
  const mailOptions = {
    from: `"MedBid Solutions" <${process.env.EMAIL_USER}>`,
    to,
    subject: `Order Confirmation - #${order.orderId}`,
    html,
  };
  return await transporter.sendMail(mailOptions);
};

export const sendOrderCancellationEmail = async (to, order) => {
  const content = `
    <h2 style="font-size: 24px; font-weight: 500; margin-top: 0; color: #272930;">Order Cancelled</h2>
    <p style="color: #272930; opacity: 0.8;">
      Your order <strong>#${order.orderId}</strong> has been successfully cancelled as per your request.
    </p>
    ${generateOrderTable(order)}
    <p style="color: #272930; opacity: 0.8; margin-top: 20px;">
      If you made a payment, the refund process will be initiated shortly. If you have any questions, please contact our support team.
    </p>
  `;
  const html = generateEmailTemplate(content, 'Order Cancellation');
  const mailOptions = {
    from: `"MedBid Solutions" <${process.env.EMAIL_USER}>`,
    to,
    subject: `Order Cancelled - #${order.orderId}`,
    html,
  };
  return await transporter.sendMail(mailOptions);
};

export const sendOrderStatusUpdateEmail = async (to, order) => {
  const content = `
    <h2 style="font-size: 24px; font-weight: 500; margin-top: 0; color: #272930;">Order Update</h2>
    <p style="color: #272930; opacity: 0.8;">
      Your order <strong>#${order.orderId}</strong> status has been updated to <strong>${order.status}</strong>.
    </p>
    ${generateOrderTable(order)}
    <p style="color: #272930; opacity: 0.8; margin-top: 20px;">
      If you have any questions, please contact our support team.
    </p>
  `;
  const html = generateEmailTemplate(content, 'Order Status Update');
  const mailOptions = {
    from: `"MedBid Solutions" <${process.env.EMAIL_USER}>`,
    to,
    subject: `Order Status Updated: ${order.status} - #${order.orderId}`,
    html,
  };
  return await transporter.sendMail(mailOptions);
};

export const sendPromotionEmail = async (to, coupon) => {
  const discountText = coupon.type === 'Percentage' ? `${coupon.value}% OFF` : `${coupon.value} BDT OFF`;
  const minOrderText = coupon.minOrder > 0 ? ` on orders over ${coupon.minOrder} BDT` : '';
  const expiryText = coupon.expiry ? `Valid until ${new Date(coupon.expiry).toLocaleDateString('en-US', { timeZone: 'Asia/Dhaka' })}` : 'No expiration date';

  const content = `
    <h2 style="font-size: 24px; font-weight: 500; margin-top: 0; color: #272930;">Special Offer Just For You</h2>
    <p style="color: #272930; opacity: 0.8;">
      We're excited to offer you a special discount on your next purchase at MedBid Solutions!
    </p>
    <div style="background-color: rgba(0, 0, 0, 0.05); padding: 30px; border: 1px dashed rgba(0, 0, 0, 0.3); border-radius: 4px; text-align: center; margin: 30px 0;">
      <p style="font-size: 14px; text-transform: uppercase; letter-spacing: 0.2em; margin-top: 0; color: rgba(0, 0, 0, 0.6);">Use Code at Checkout</p>
      <h3 style="font-size: 36px; margin: 10px 0; color: #272930; letter-spacing: 0.1em;">${coupon.code}</h3>
      <p style="font-size: 16px; font-weight: 600; color: #272930; margin-bottom: 0;">Enjoy ${discountText}${minOrderText}</p>
      <p style="font-size: 12px; color: rgba(0, 0, 0, 0.6); margin-bottom: 0; margin-top: 10px;">${expiryText}</p>
    </div>
    <div style="text-align: center;">
      <a href="${process.env.NEXT_PUBLIC_SITE_URL || 'https://medbidsolutions.com'}/shop" class="button">Shop Now</a>
    </div>
  `;
  const html = generateEmailTemplate(content, 'Special Offer from MedBid Solutions');
  const mailOptions = {
    from: `"MedBid Solutions" <${process.env.EMAIL_USER}>`,
    to,
    subject: `Special Offer: ${discountText} Your Next Order!`,
    html,
  };
  return await transporter.sendMail(mailOptions);
};

export const sendNewArrivalEmail = async (to, product) => {
  const collectionName = product.collection?.name || 'our latest collection';
  const imageUrl = product.images?.[0] || 'https://res.cloudinary.com/des0whrgl/image/upload/v1783250269/logo_fulgcn.png';
  const shopUrl = `${process.env.NEXT_PUBLIC_SITE_URL || 'https://medbidsolutions.com'}/products/${product.slug}`;

  const content = `
    <h2 style="font-size: 24px; font-weight: 500; margin-top: 0; color: #272930;">New Arrival Just Landed!</h2>
    <p style="color: #272930; opacity: 0.8; margin-bottom: 25px;">
      Be the first to discover our latest masterpiece from <strong>${collectionName}</strong>. 
      Impeccable craftsmanship meets purposeful design in the all-new <strong>${product.name}</strong>.
    </p>
    
    <div style="text-align: center; margin: 30px 0;">
      <a href="${shopUrl}">
        <img src="${imageUrl}" alt="${product.name}" style="max-width: 100%; height: auto; border-radius: 4px; border: 1px solid rgba(0, 0, 0, 0.15);" />
      </a>
    </div>
    
    <div style="text-align: center; margin-top: 30px;">
      <h3 style="font-size: 20px; font-weight: 500; margin: 0 0 15px 0; color: #272930;">${product.name}</h3>
      <a href="${shopUrl}" class="button" style="display: inline-block; padding: 14px 35px; background-color: #272930; color: #FFFFFF; text-decoration: none; font-size: 11px; text-transform: uppercase; letter-spacing: 0.2em; border-radius: 2px;">Shop Now</a>
    </div>
  `;
  const html = generateEmailTemplate(content, 'New Arrival from MedBid Solutions');
  const mailOptions = {
    from: `"MedBid Solutions" <${process.env.EMAIL_USER}>`,
    to,
    subject: `New Arrival: ${product.name} is here!`,
    html,
  };
  return await transporter.sendMail(mailOptions);
};

/**
 * Sends a 4-digit verification code to the specified email address.
 * 
 * @param {string} to - The recipient's email address
 * @param {string} code - The 4-digit verification code
 */
export const sendVerificationEmail = async (to, code) => {
  const content = `
    <h2 style="font-size: 24px; font-weight: 500; margin-top: 0; color: #272930;">Verify Your Email</h2>
    <p style="color: #272930; opacity: 0.8;">
      Thank you for joining MedBid Solutions. Please use the 4-digit verification code below to complete your process:
    </p>
    <div class="code-box">
      ${code}
    </div>
    <p style="color: #272930; opacity: 0.8; font-size: 13px; text-align: center; margin-top: -15px; margin-bottom: 30px;">
      This code will expire in 5 minutes.
    </p>
    <p style="color: #272930; opacity: 0.8;">
      If you did not request this code, please securely ignore this email.
    </p>
  `;

  const html = generateEmailTemplate(content, 'Email Verification Code');

  const mailOptions = {
    from: `"MedBid Solutions" <${process.env.EMAIL_USER}>`,
    to,
    subject: 'Your MedBid Solutions Verification Code',
    html,
  };

  return await transporter.sendMail(mailOptions);
};

export const sendAdminInvitationEmail = async (to, password, role, name) => {
  const content = `
    <h2 style="font-size: 24px; font-weight: 500; margin-top: 0; color: #272930;">Welcome to the Team, ${name}</h2>
    <p style="color: #272930; opacity: 0.8;">
      An administrator account has been created for you at MedBid Solutions with the role of <strong style="text-transform: capitalize;">${role.replace('_', ' ')}</strong>.
    </p>
    <p style="color: #272930; opacity: 0.8;">
      Here are your temporary login credentials:
    </p>
    <div style="background-color: rgba(0, 0, 0, 0.05); padding: 15px; border-radius: 4px; margin: 20px 0;">
      <p style="margin: 0;"><strong>Email:</strong> ${to}</p>
      <p style="margin: 8px 0 0 0;"><strong>Password:</strong> <span style="font-family: monospace; letter-spacing: 2px;">${password}</span></p>
    </div>
    <p style="color: #272930; opacity: 0.8;">
      Please log in and change your password immediately for security purposes.
    </p>
    <div style="text-align: center;">
      <a href="${process.env.NEXT_PUBLIC_SITE_URL || 'https://medbidsolutions.com'}/auth/login" class="button">Log In Now</a>
    </div>
  `;
  const html = generateEmailTemplate(content, 'Admin Account Created');
  const mailOptions = {
    from: `"MedBid Solutions" <${process.env.EMAIL_USER}>`,
    to,
    subject: 'Your Admin Account Credentials',
    html,
  };
  return await transporter.sendMail(mailOptions);
};

export const sendContactReplyEmail = async (to, name, subject, originalMessage, replyMessage) => {
  const content = `
    <h2 style="font-size: 24px; font-weight: 500; margin-top: 0; color: #272930;">Reply to your message</h2>
    <p style="color: #272930; opacity: 0.8;">
      Hi ${name},
    </p>
    <p style="color: #272930; opacity: 0.8; white-space: pre-wrap;">${replyMessage}</p>
    <div style="background-color: rgba(0, 0, 0, 0.05); padding: 15px; border-left: 3px solid #272930; margin: 20px 0;">
      <p style="margin: 0; font-size: 12px; opacity: 0.7;">On ${new Date().toLocaleDateString('en-US', { timeZone: 'Asia/Dhaka' })}, you wrote:</p>
      <p style="margin: 8px 0 0 0; opacity: 0.8; font-style: italic;">"${originalMessage}"</p>
    </div>
  `;
  const html = generateEmailTemplate(content, 'Reply from MedBid Solutions');
  const mailOptions = {
    from: `"MedBid Solutions Support" <${process.env.EMAIL_USER}>`,
    to,
    subject: `Re: ${subject}`,
    html,
  };
  return await transporter.sendMail(mailOptions);
};

export const notifyAdmins = async (alertType, subject, generateContent) => {
  try {
    const admins = await User.find({ role: 'admin' });
    if (!admins || !admins.length) return;

    const emailPromises = admins.map(async (admin) => {
      // Default to true if not explicitly set to false
      if (admin.adminNotifications?.[alertType] !== false) {
        try {
          const html = generateEmailTemplate(generateContent(admin), subject);
          const mailOptions = {
            from: `"MedBid Solutions" <${process.env.EMAIL_USER}>`,
            to: admin.email,
            subject,
            html,
          };
          await transporter.sendMail(mailOptions);
        } catch (emailError) {
          console.error(`Failed to send to ${admin.email}:`, emailError);
        }
      }
    });

    await Promise.allSettled(emailPromises);
  } catch (err) {
    console.error(`Failed to send admin notification [${alertType}]:`, err);
  }
};

export const sendAdminNewOrderAlert = async (order) => {
  const customerName = order.shippingAddress?.fullName || order.user?.name || 'A customer';
  await notifyAdmins('newOrderAlert', `New Order Received - #${order.orderId}`, (admin) => `
    <h2 style="font-size: 24px; font-weight: 500; margin-top: 0; color: #272930;">New Order Alert</h2>
    <p style="color: #272930; opacity: 0.8;">
      Hi ${admin.name},<br/><br/>
      A new order (<strong>#${order.orderId}</strong>) has been placed by <strong>${customerName}</strong>.
    </p>
    <p style="color: #272930; font-weight: bold;">Order Total: ${order.total} BDT</p>
    <div style="text-align: center; margin-top: 20px;">
      <a href="${process.env.NEXT_PUBLIC_SITE_URL || 'https://medbidsolutions.com'}/admin/orders" style="display: inline-block; padding: 12px 24px; background-color: #272930; color: #FFFFFF; text-decoration: none; font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; border-radius: 2px;">View Orders</a>
    </div>
  `);
};

export const sendAdminNewCustomerAlert = async (customer) => {
  await notifyAdmins('newCustomerAlert', `New Customer Registration`, (admin) => `
    <h2 style="font-size: 24px; font-weight: 500; margin-top: 0; color: #272930;">New Customer Alert</h2>
    <p style="color: #272930; opacity: 0.8;">
      Hi ${admin.name},<br/><br/>
      A new customer has registered on the store.
    </p>
    <ul style="color: #272930; opacity: 0.8;">
      <li><strong>Name:</strong> ${customer.name}</li>
      <li><strong>Email:</strong> ${customer.email}</li>
    </ul>
  `);
};

export const sendAdminRefundAlert = async (order) => {
  await notifyAdmins('refundAlert', `Order Cancelled - #${order.orderId}`, (admin) => `
    <h2 style="font-size: 24px; font-weight: 500; margin-top: 0; color: #272930;">Order Cancellation Alert</h2>
    <p style="color: #272930; opacity: 0.8;">
      Hi ${admin.name},<br/><br/>
      Order <strong>#${order.orderId}</strong> has been cancelled.
    </p>
    <p style="color: #272930; font-weight: bold;">Order Total: ${order.total} BDT</p>
    <div style="text-align: center; margin-top: 20px;">
      <a href="${process.env.NEXT_PUBLIC_SITE_URL || 'https://medbidsolutions.com'}/admin/orders" style="display: inline-block; padding: 12px 24px; background-color: #272930; color: #FFFFFF; text-decoration: none; font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; border-radius: 2px;">View Orders</a>
    </div>
  `);
};

/**
 * Sends a 4-digit password reset code to the specified email address.
 * NOTE (FR-002): Modeled directly on sendVerificationEmail below, but
 * correctly branded "MedBid Solutions" — sendVerificationEmail and the other
 * transactional emails in this file still say "MedBid Solutions" (pre-existing
 * leftover branding); a full email-template rebrand is a separate task from
 * today's auth-pages scope.
 *
 * @param {string} to - The recipient's email address
 * @param {string} code - The 4-digit password reset code
 */
export const sendPasswordResetEmail = async (to, code) => {
  const content = `
    <h2 style="font-size: 24px; font-weight: 500; margin-top: 0; color: #272930;">Reset Your Password</h2>
    <p style="color: #272930; opacity: 0.8;">
      We received a request to reset your MedBid Solutions password. Use the 4-digit code below to continue:
    </p>
    <div class="code-box">
      ${code}
    </div>
    <p style="color: #272930; opacity: 0.8; font-size: 13px; text-align: center; margin-top: -15px; margin-bottom: 30px;">
      This code will expire in 5 minutes.
    </p>
    <p style="color: #272930; opacity: 0.8;">
      If you did not request a password reset, you can safely ignore this email — your password will not be changed.
    </p>
  `;

  const html = generateEmailTemplate(content, 'Password Reset Code');

  const mailOptions = {
    from: `"MedBid Solutions" <${process.env.EMAIL_USER}>`,
    to,
    subject: 'Your MedBid Solutions Password Reset Code',
    html,
  };

  return await transporter.sendMail(mailOptions);
};
