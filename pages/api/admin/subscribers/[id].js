// One subscriber: what they were sent, what they have not had, and the actions
// an admin may take. An admin can never switch a subscription on.
import Subscriber from '@/models/Subscriber';
import { HttpError } from '@/lib/api/adminRoute';
import { requireSendPermission, subscriberRoute } from '@/lib/api/subscriberRoute';
import { recordAudit } from '@/lib/audit';
import { findCampaign, sendToOne, unsentFor } from '@/lib/notifications/campaigns';
import { emailHistory, findPerson } from '@/lib/notifications/people';
import { requestSubscription, sendConfirmation, unsubscribe } from '@/lib/notifications/subscribers';
import { allowRequest } from '@/lib/security/rateLimit';

async function load(id) {
  const person = typeof id === 'string' ? await findPerson(id) : null;
  if (!person) throw new HttpError(404, 'This subscriber was not found.');
  return person;
}

async function detail(id, session) {
  const person = await load(id);
  const [history, unsent] = await Promise.all([
    emailHistory(person.email),
    person.status === 'subscribed' ? unsentFor(person) : [],
  ]);
  return {
    person,
    history,
    unsent: unsent.map((item) => ({ ...item, canSend: session.user.permissions.includes(findCampaign(item.type).permission) })),
  };
}

const ACTIONS = {
  async send(req, res, session, person) {
    const { type, itemId } = req.body;
    requireSendPermission(session, findCampaign(type));
    await sendToOne(type, itemId, person.email);
    await recordAudit(session, 'subscriber.email_sent', 'Subscriber', person.id, null, { email: person.email, type, itemId });
    return 'Email sent.';
  },

  async resendConfirmation(req, res, session, person) {
    if (person.status !== 'pending') throw new HttpError(400, 'This address is not waiting for confirmation.');
    if (!(await allowRequest(res, [['confirmResendPerEmail', person.email]]))) return null;
    const subscriber = await requestSubscription(person.email);
    if (!subscriber || !(await sendConfirmation(subscriber))) throw new HttpError(502, 'The email could not be sent. Please try again later.');
    await recordAudit(session, 'subscriber.confirmation_resent', 'Subscriber', person.id, null, { email: person.email });
    return 'Confirmation email sent.';
  },

  async unsubscribe(req, res, session, person) {
    if (person.status === 'unsubscribed') throw new HttpError(400, 'Already unsubscribed.');
    // A request never confirmed is simply removed.
    if (person.status === 'pending') await Subscriber.deleteOne({ email: person.email, confirmedAt: null });
    else await unsubscribe(person.email);
    await recordAudit(session, 'subscriber.unsubscribed', 'Subscriber', person.id, { topics: person.topics }, { email: person.email });
    return person.status === 'pending' ? 'Request removed.' : 'Unsubscribed from all marketing email.';
  },
};

export default subscriberRoute({
  async GET(req, res, session) {
    return res.status(200).json(await detail(req.query.id, session));
  },

  async POST(req, res, session) {
    const action = req.body?.action;
    if (typeof action !== 'string' || !Object.hasOwn(ACTIONS, action)) throw new HttpError(400, 'Unknown action.');

    const person = await load(req.query.id);
    const message = await ACTIONS[action](req, res, session, person);
    if (message === null) return undefined; // already answered
    return res.status(200).json({ message });
  },
});
