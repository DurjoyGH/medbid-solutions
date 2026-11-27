// lib/audit.js — writes the admin action log.
import AuditLog from '@/models/AuditLog';

const SENSITIVE_KEY = /password|token|secret|otp|hash|verificationCode/i;

/** A plain copy with sensitive values removed. */
export function redact(value) {
  if (value === undefined || value === null) return null;
  return JSON.parse(JSON.stringify(value, (key, entry) => (SENSITIVE_KEY.test(key) ? '[hidden]' : entry)));
}

/**
 * Never throws: failing to log must not undo or fail the action itself.
 * @param {object} session The admin's session from requireAdmin / getServerSession.
 */
export async function recordAudit(session, action, targetEntity, targetId, previousValue = null, newValue = null) {
  try {
    await AuditLog.create({
      adminUser: session?.user?.id || null,
      action,
      targetEntity,
      targetId: String(targetId),
      previousValue: redact(previousValue),
      newValue: redact(newValue),
    });
  } catch (err) {
    console.error(`Audit log "${action}" was not written:`, err);
  }
}
