// Read-only, paginated: ?tab=actions|logins&page&limit&search&from&to
// plus &category (actions) or &result=success|failed (logins).
import AuditLog from '@/models/AuditLog';
import LoginActivity from '@/models/LoginActivity';
import AdminUser from '@/models/AdminUser';
import { adminRoute, HttpError } from '@/lib/api/adminRoute';
import { redact } from '@/lib/audit';

const PAGE_SIZES = [10, 20, 50];
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const STORE_OFFSET = '+06:00'; // dates are picked in Bangladesh time

// Query values may arrive as arrays; only a single string is ever used.
const param = (value) => (typeof value === 'string' ? value.trim() : '');
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function dateRange(from, to) {
  const parse = (day, time) => {
    const date = DATE.test(day) ? new Date(`${day}T${time}${STORE_OFFSET}`) : null;
    if (!date || Number.isNaN(date.getTime())) throw new HttpError(400, 'Invalid date.');
    return date;
  };
  const range = {};
  if (from) range.$gte = parse(from, '00:00:00.000');
  if (to) range.$lte = parse(to, '23:59:59.999');
  return from || to ? { createdAt: range } : {};
}

async function paginate(Model, match, page, limit, populate) {
  const total = await Model.countDocuments(match);
  const totalPages = Math.max(Math.ceil(total / limit), 1);
  const current = Math.min(page, totalPages);
  let query = Model.find(match).sort({ createdAt: -1, _id: -1 }).skip((current - 1) * limit).limit(limit);
  if (populate) query = query.populate(populate);
  return { docs: await query.lean(), total, totalPages, page: current };
}

async function actionLogs({ search, category, range, page, limit }) {
  const match = { ...range };
  if (category) match.action = new RegExp(`^${escapeRegex(category)}\\.`);
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    const admins = await AdminUser.find({ $or: [{ name: pattern }, { email: pattern }] }).distinct('_id');
    match.$or = [{ action: pattern }, { targetId: pattern }, { targetEntity: pattern }, { adminUser: { $in: admins } }];
  }

  const [result, actions] = await Promise.all([
    paginate(AuditLog, match, page, limit, { path: 'adminUser', model: AdminUser, select: 'name email' }),
    AuditLog.distinct('action'),
  ]);
  const { docs, ...meta } = result;

  return {
    ...meta,
    categories: [...new Set(actions.map((a) => a.split('.')[0]))].sort(),
    items: docs.map((log) => ({
      id: String(log._id),
      adminName: log.adminUser?.name || (log.adminUser === null ? 'System' : 'Deleted account'),
      adminEmail: log.adminUser?.email || '',
      action: log.action,
      targetEntity: log.targetEntity,
      targetId: log.targetId,
      previousValue: redact(log.previousValue),
      newValue: redact(log.newValue),
      createdAt: log.createdAt,
    })),
  };
}

async function loginActivity({ search, result, range, page, limit }) {
  const match = { ...range };
  if (result === 'success' || result === 'failed') match.success = result === 'success';
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    match.$or = [{ email: pattern }, { ipAddress: pattern }];
  }

  const [paged, failedToday] = await Promise.all([
    paginate(LoginActivity, match, page, limit),
    LoginActivity.countDocuments({ success: false, createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } }),
  ]);
  const { docs, ...meta } = paged;

  return {
    ...meta,
    failedToday,
    items: docs.map((l) => ({
      id: String(l._id),
      email: l.email,
      ipAddress: l.ipAddress || 'Unknown',
      browser: l.browser || 'Unknown',
      os: l.os || 'Unknown',
      deviceType: l.deviceType || 'Unknown',
      success: l.success,
      reason: l.reason,
      createdAt: l.createdAt,
    })),
  };
}

export default adminRoute('Audit Logs', {
  async GET(req, res) {
    const filters = {
      search: param(req.query.search).slice(0, 100),
      category: param(req.query.category).slice(0, 40),
      result: param(req.query.result),
      range: dateRange(param(req.query.from), param(req.query.to)),
      page: Math.min(Math.max(parseInt(param(req.query.page), 10) || 1, 1), 100000),
      limit: PAGE_SIZES.includes(Number(req.query.limit)) ? Number(req.query.limit) : 20,
    };
    const load = param(req.query.tab) === 'logins' ? loginActivity : actionLogs;
    return res.status(200).json(await load(filters));
  },
});
