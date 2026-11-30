// Every address that subscribes, a page at a time: ?search&status&page&limit
import { HttpError } from '@/lib/api/adminRoute';
import { subscriberRoute } from '@/lib/api/subscriberRoute';
import { deliveryStats, listPeople } from '@/lib/notifications/people';
import { pageWindow } from '@/utils/pagination';

const STATUSES = ['subscribed', 'pending', 'unsubscribed', 'failed'];
const NOTHING = { sent: 0, failed: 0, lastSentAt: null };
const param = (value) => (typeof value === 'string' ? value.trim() : '');

export default subscriberRoute({
  async GET(req, res) {
    const status = param(req.query.status);
    if (status && !STATUSES.includes(status)) throw new HttpError(400, 'Unknown status.');
    const search = param(req.query.search).slice(0, 100).toLowerCase();

    const [people, stats] = await Promise.all([listPeople(), deliveryStats()]);
    const rows = people.map((person) => ({ ...person, ...(stats.get(person.email) || NOTHING) }));

    // "failed": an email to them has never got past the mail server.
    const is = (row, wanted) => (wanted === 'failed' ? row.failed > 0 : row.status === wanted);
    const counts = Object.fromEntries(STATUSES.map((s) => [s, rows.filter((row) => is(row, s)).length]));
    const matched = rows.filter(
      (row) => (!status || is(row, status)) && (!search || row.email.includes(search) || row.name.toLowerCase().includes(search))
    );

    const { page, pageSize, totalPages, start } = pageWindow(req.query, matched.length);
    return res.status(200).json({ items: matched.slice(start, start + pageSize), total: matched.length, totalPages, page, pageSize, counts });
  },
});
