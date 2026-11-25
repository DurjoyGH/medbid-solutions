import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';

export default function NotificationSettings({ profile }) {
  const [notifications, setNotifications] = useState({
    orderUpdates: true,
    promotions: false,
    newArrivals: true,
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (profile?.notifications) {
      setNotifications(profile.notifications);
    }
  }, [profile]);

  const toggleNotification = async (key, label) => {
    if (isLoading) return;
    setIsLoading(true);
    
    const newNotifications = { ...notifications, [key]: !notifications[key] };
    
    setNotifications(newNotifications);
    
    try {
      await axios.put('/api/users/profile', { notifications: newNotifications });
      toast.success(`${label} notifications ${newNotifications[key] ? 'enabled' : 'disabled'}.`);
    } catch (error) {
      setNotifications(notifications);
      toast.error(error.response?.data?.error || 'Failed to update preferences.');
    } finally {
      setIsLoading(false);
    }
  };

  const options = [
    { key: 'orderUpdates', label: 'Order Updates', desc: 'Status updates on your orders' },
    { key: 'promotions', label: 'Promotions & Offers', desc: 'Sales, discounts and special offers' },
    { key: 'newArrivals', label: 'New Arrivals', desc: 'Be the first to know about new stock' },
  ];

  return (
    <section aria-labelledby="notif-heading" className="card p-5 sm:p-7">
      <h2 id="notif-heading" className="mb-4 font-display text-lg font-extrabold tracking-tight">
        Notification Preferences
      </h2>
      <ul className="divide-y divide-ink/10">
        {options.map(({ key, label, desc }) => {
          const on = Boolean(notifications[key]);
          return (
            <li key={key} className="flex items-center justify-between gap-4 py-4">
              <div>
                <p id={`notif-${key}`} className="text-[15px] font-semibold text-ink">
                  {label}
                </p>
                <p className="text-[13px] text-ink/55">{desc}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={on}
                aria-labelledby={`notif-${key}`}
                onClick={() => toggleNotification(key, label)}
                disabled={isLoading}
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
