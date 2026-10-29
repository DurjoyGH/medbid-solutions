import { useState, useEffect } from 'react';
import { Bell, BellOff } from 'lucide-react';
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
    <section className="border border-[#272930]/25 p-6 md:p-8">
      <h2 className="mb-5 text-[11px] font-bold uppercase tracking-[0.25em] text-[#272930]">Notification Preferences</h2>
      <div className="space-y-4">
        {options.map(({ key, label, desc }) => (
          <div key={key} className="flex items-center justify-between border border-[#272930]/15 px-5 py-4">
            <div>
              <p className="text-sm text-black font-bold">{label}</p>
              <p className="text-[11px] text-black/50">{desc}</p>
            </div>
            <button
              type="button"
              onClick={() => toggleNotification(key, label)}
              disabled={isLoading}
              className={`flex h-8 w-8 flex-shrink-0 items-center justify-center transition ${
                notifications[key] ? 'text-black' : 'text-black/30'
              } ${isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:text-[#B58900]'}`}
              aria-label={`Toggle ${label}`}
            >
              {notifications[key] ? <Bell size={16} strokeWidth={1.75} /> : <BellOff size={16} strokeWidth={1.75} />}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}