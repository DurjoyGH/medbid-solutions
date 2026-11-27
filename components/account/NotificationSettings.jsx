import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { NOTIFICATION_OPTIONS, normalizePreferences } from '@/lib/notifications/preferences';

export default function NotificationSettings({ profile }) {
  const [preferences, setPreferences] = useState(() => normalizePreferences());
  const [savingKey, setSavingKey] = useState(null);

  useEffect(() => {
    if (profile) setPreferences(normalizePreferences(profile.notificationPreferences));
  }, [profile]);

  const toggle = async (key, label) => {
    if (savingKey) return;
    const enabled = !preferences[key];

    setSavingKey(key);
    setPreferences((current) => ({ ...current, [key]: enabled }));
    try {
      const { data } = await axios.put('/api/users/profile', { notificationPreferences: { [key]: enabled } });
      // Show what was actually stored, not what we hoped was stored.
      const saved = normalizePreferences(data.notificationPreferences);
      setPreferences(saved);
      if (saved[key] !== enabled) throw new Error('Preference was not saved.');
      toast.success(`${label} emails ${enabled ? 'enabled' : 'disabled'}.`);
    } catch (error) {
      setPreferences((current) => ({ ...current, [key]: !enabled }));
      toast.error(error.response?.data?.error || 'Failed to update preferences.');
    } finally {
      setSavingKey(null);
    }
  };

  return (
    <section aria-labelledby="notif-heading" className="card p-5 sm:p-7">
      <h2 id="notif-heading" className="font-display text-lg font-extrabold tracking-tight">
        Notification Preferences
      </h2>
      <p className="mt-1 text-sm text-ink/55">
        Choose which emails we send you. Order confirmations, cancellations and security codes are always sent.
      </p>
      <ul className="mt-3 divide-y divide-ink/10">
        {NOTIFICATION_OPTIONS.map(({ key, label, description }) => {
          const on = preferences[key];
          return (
            <li key={key} className="flex items-center justify-between gap-4 py-4">
              <div className="min-w-0">
                <p id={`notif-${key}`} className="text-[15px] font-semibold text-ink">
                  {label}
                </p>
                <p id={`notif-${key}-desc`} className="text-[13px] text-ink/55">
                  {description}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={on}
                aria-labelledby={`notif-${key}`}
                aria-describedby={`notif-${key}-desc`}
                aria-busy={savingKey === key || undefined}
                onClick={() => toggle(key, label)}
                disabled={!profile || savingKey !== null}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors disabled:opacity-60 ${on ? 'bg-ink' : 'bg-ink/15'}`}
              >
                <span className={`inline-block h-5 w-5 rounded-full shadow transition-transform ${on ? 'translate-x-6 bg-signal' : 'translate-x-1 bg-white'}`} />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
