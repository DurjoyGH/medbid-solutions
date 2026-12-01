// Sends an order to Pathao for delivery. (The button is switched off for now.)
import Order from '@/models/Order';
import { adminRoute, HttpError } from '@/lib/api/adminRoute';
import { recordAudit } from '@/lib/audit';
import { createPathaoParcel } from '@/lib/services/pathaoService';

export default adminRoute('Orders', {
  async POST(req, res, session) {
    const { id } = req.query;
    const order = typeof id === 'string' && id.length <= 40 ? await Order.findOne({ orderId: id }) : null;
    if (!order) throw new HttpError(404, 'Order not found.');
    if (order.pathao?.consignmentId) throw new HttpError(400, 'This order already has a Pathao consignment.');
    if (['cancelled', 'returned', 'delivered'].includes(order.status)) throw new HttpError(400, `This order is ${order.status}, so it cannot be sent.`);

    let parcel;
    try {
      parcel = await createPathaoParcel(order);
    } catch (err) {
      console.error('Pathao parcel creation failed:', err);
      throw new HttpError(502, 'Failed to create Pathao consignment.');
    }

    const entry = { status: order.status, changedBy: `Admin (${session.user.name})`, note: 'Sent to Pathao', at: new Date() };
    // Only if no one else sent it in the meantime.
    const saved = await Order.updateOne(
      { _id: order._id, 'pathao.consignmentId': null },
      { $set: { pathao: { consignmentId: parcel.consignmentId, orderStatus: parcel.orderStatus } }, $push: { statusHistory: entry } }
    );
    if (!saved.modifiedCount) console.error(`Pathao consignment ${parcel.consignmentId} was created for ${order.orderId}, but the order already had one.`);

    await recordAudit(session, 'order.sent_to_pathao', 'Order', order.orderId, null, { consignmentId: parcel.consignmentId });
    return res.status(200).json({ consignment_id: parcel.consignmentId, order_status: parcel.orderStatus });
  },
});
