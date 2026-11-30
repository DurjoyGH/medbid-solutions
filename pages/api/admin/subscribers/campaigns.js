// Announcements and how far each one got, a page at a time: ?type&page&limit.
// POST sends one to those still waiting.
import { requireSendPermission, subscriberRoute } from '@/lib/api/subscriberRoute';
import { recordAudit } from '@/lib/audit';
import { campaignPage, findCampaign, sendToWaiting } from '@/lib/notifications/campaigns';

export default subscriberRoute({
  async GET(req, res, session) {
    const result = await campaignPage(req.query);
    return res.status(200).json({
      ...result,
      items: result.items.map((item) => ({ ...item, canSend: session.user.permissions.includes(findCampaign(item.type).permission) })),
    });
  },

  async POST(req, res, session) {
    const { type, itemId } = req.body || {};
    const campaign = findCampaign(type);
    requireSendPermission(session, campaign);

    const { recipients } = await sendToWaiting(type, itemId);
    await recordAudit(session, `${campaign.entity.toLowerCase()}.email_sent`, campaign.entity, itemId, null, { recipients });
    return res.status(202).json({ message: `Sending to ${recipients} subscriber${recipients === 1 ? '' : 's'}.`, recipients });
  },
});
