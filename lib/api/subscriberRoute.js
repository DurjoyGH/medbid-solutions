// lib/api/subscriberRoute.js — who may use the subscriber endpoints. The list is
// customer contact data, so the "Customers" permission is needed as well, and
// sending an announcement also needs the permission of what is announced.
import { adminRoute, HttpError } from './adminRoute';

function need(session, permission) {
  if (!session.user.permissions.includes(permission)) throw new HttpError(403, `Forbidden — missing permission: ${permission}`);
}

export const subscriberRoute = (handlers) =>
  adminRoute(
    'Contact Inquiries',
    Object.fromEntries(
      Object.entries(handlers).map(([method, handle]) => [
        method,
        async (req, res, session) => {
          need(session, 'Customers');
          return handle(req, res, session);
        },
      ])
    )
  );

export const requireSendPermission = (session, campaign) => need(session, campaign.permission);
