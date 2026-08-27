import { useState, useEffect } from 'react';
import {
  AdminPageHeader, AdminCard, AdminBtn, AdminField,
  AdminInput, AdminTextarea, SectionTitle, AdminLoading
} from "@/components/admin/AdminShared";
import { FiSave, FiGlobe, FiMail, FiTruck, FiBell, FiLock, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { toast } from "sonner";
import { useSession } from "next-auth/react";

const TABS = [
  { key: "general", label: "General", icon: FiGlobe },
  { key: "messages", label: "Contact Messages", icon: FiMail },
  { key: "shipping", label: "Shipping", icon: FiTruck },
  { key: "notifications", label: "Notifications", icon: FiBell },
  { key: "security", label: "Security", icon: FiLock },
];

export default function SettingsPage() {
  const { data: session } = useSession();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings", { cache: "no-store" })
      .then(res => res.json())
      .then(data => {
        if (data && data.general) {
          setGeneral(data.general);
        }
        if (data && data.shipping) {
          setShippingSettings(data.shipping);
        }
      })
      .catch(console.error)
      .finally(() => setIsLoading(false));

    fetch("/api/users/profile", { cache: "no-store" })
      .then(res => res.json())
      .then(data => {
        if (data && data.adminNotifications) {
          setNotifSettings(data.adminNotifications);
        }
      })
      .catch(console.error);
  }, []);
  const [activeTab, setActiveTab] = useState("general");

  /* General */
  const [general, setGeneral] = useState({
    siteName: "",
    tagline: "",
    supportEmail: "",
    phone: "",
    address: "",
    currency: "BDT",
    timezone: "Asia/Dhaka",
    maintenanceMode: false,
  });

  /* Contact Messages */
  const [messages, setMessages] = useState([]);
  const [msgPage, setMsgPage] = useState(1);
  const [msgTotalPages, setMsgTotalPages] = useState(1);
  const [msgFilter, setMsgFilter] = useState("all");
  const [msgSearch, setMsgSearch] = useState("");
  const [replyText, setReplyText] = useState("");
  const [replyingTo, setReplyingTo] = useState(null);
  const [isReplying, setIsReplying] = useState(false);

  useEffect(() => {
    if (activeTab === "messages") {
      fetchMessages();
    }
  }, [activeTab, msgPage, msgFilter, msgSearch]);

  const fetchMessages = async () => {
    try {
      const res = await fetch(`/api/admin/messages?page=${msgPage}&limit=5&status=${msgFilter}&search=${encodeURIComponent(msgSearch)}`);
      const data = await res.json();
      if (res.ok) {
        setMessages(data.messages);
        setMsgTotalPages(data.pages || 1);
      }
    } catch (err) { console.error(err); }
  };

  const handleReply = async (id) => {
    if (!replyText.trim()) return toast.error("Reply message cannot be empty");
    setIsReplying(true);
    const toastId = toast.loading("Sending reply...");
    try {
      const res = await fetch(`/api/admin/messages/${id}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ replyMessage: replyText, adminEmail: session?.user?.email })
      });
      if (!res.ok) throw new Error("Failed to send reply");
      toast.success("Reply sent successfully", { id: toastId });
      setReplyText("");
      setReplyingTo(null);
      fetchMessages();
    } catch (err) {
      toast.error(err.message, { id: toastId });
    } finally {
      setIsReplying(false);
    }
  };

  /* Shipping */
  const [shippingSettings, setShippingSettings] = useState({
    standardDays: "3–5 business days",
    insideDhakaCityCost: 0,
    outsideDhakaCityCost: 0,
    outsideDhakaDivisionCost: 0,
  });

  /* Notifications */
  const [notifSettings, setNotifSettings] = useState({
    newOrderAlert: true,
    newCustomerAlert: true,
    refundAlert: true,
  });

  /* Security */
  const [passwords, setPasswords] = useState({ current: "", new: "", confirm: "" });
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [activities, setActivities] = useState([]);
  const [activityDate, setActivityDate] = useState("");
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);

  useEffect(() => {
    if (activeTab === "security") {
      let url = "/api/admin/activity";
      if (activityDate) url += `?startDate=${activityDate}&endDate=${activityDate}`;
      fetch(url)
        .then(res => res.json())
        .then(data => Array.isArray(data) ? setActivities(data) : null)
        .catch(console.error);
    }
  }, [activeTab, activityDate]);

  const handleUpdatePassword = async () => {
    if (!passwords.current || !passwords.new || !passwords.confirm) return toast.error("Please fill all password fields.");
    if (passwords.new !== passwords.confirm) return toast.error("New passwords do not match.");

    setIsUpdatingPassword(true);
    const toastId = toast.loading("Updating password...");
    try {
      const res = await fetch("/api/users/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: passwords.current, newPassword: passwords.new })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update password.");

      toast.success(data.message, { id: toastId });
      setPasswords({ current: "", new: "", confirm: "" });
    } catch (err) {
      toast.error(err.message, { id: toastId });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleSave = async () => {
    if (activeTab === "security") return;

    if (activeTab === "notifications") {
      setIsSaving(true);
      const toastId = toast.loading("Saving admin notifications...");
      try {
        const res = await fetch("/api/users/profile", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ adminNotifications: notifSettings }),
        });
        if (!res.ok) throw new Error("Failed to save notifications");
        toast.success("Notifications saved successfully.", { id: toastId });
      } catch (err) {
        toast.error(err.message, { id: toastId });
      } finally {
        setIsSaving(false);
      }
      return;
    }

    setIsSaving(true);
    const toastId = toast.loading("Saving settings...");
    try {
      const payload = {};
      if (activeTab === "general") payload.general = general;
      if (activeTab === "shipping") payload.shipping = shippingSettings;

      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to save settings");
      toast.success("Settings saved successfully.", { id: toastId });
    } catch (err) {
      toast.error(err.message, { id: toastId });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <AdminLoading />;

  return (

    <div className="mx-auto max-w-5xl space-y-6">
      <AdminPageHeader title="Settings" subtitle="Configure your store" />

      <div className="flex gap-0 overflow-x-auto border-b border-[#4A1D11]/15">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`flex items-center gap-1.5 whitespace-nowrap px-5 py-3 text-[11px] uppercase tracking-[0.15em] transition ${activeTab === t.key
                  ? "border-b-2 border-[#4A1D11] text-[#4A1D11] font-semibold"
                  : "text-[#4A1D11]/50 hover:text-[#4A1D11]"
                }`}
            >
              <Icon size={13} />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* General Tab */}
      {activeTab === "general" && (
        <AdminCard className="space-y-5">
          <SectionTitle>Store Information</SectionTitle>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <AdminField label="Store Name">
              <AdminInput value={general.siteName} onChange={(e) => setGeneral({ ...general, siteName: e.target.value })} />
            </AdminField>
            <AdminField label="Tagline">
              <AdminInput value={general.tagline} onChange={(e) => setGeneral({ ...general, tagline: e.target.value })} />
            </AdminField>
            <AdminField label="Support Email">
              <AdminInput type="email" value={general.supportEmail} onChange={(e) => setGeneral({ ...general, supportEmail: e.target.value })} />
            </AdminField>
            <AdminField label="Phone Number">
              <AdminInput type="tel" value={general.phone} onChange={(e) => setGeneral({ ...general, phone: e.target.value })} />
            </AdminField>
            <AdminField label="Currency">
              <select value={general.currency} onChange={(e) => setGeneral({ ...general, currency: e.target.value })} className="w-full border border-[#4A1D11]/20 bg-white px-3 py-2 text-[13px] text-[#4A1D11] focus:outline-none">
                <option value="BDT">BDT (৳) — Bangladeshi Taka</option>
                <option value="USD">USD ($) — US Dollar</option>
                <option value="EUR">EUR (€) — Euro</option>
              </select>
            </AdminField>
            <AdminField label="Timezone">
              <select value={general.timezone} onChange={(e) => setGeneral({ ...general, timezone: e.target.value })} className="w-full border border-[#4A1D11]/20 bg-white px-3 py-2 text-[13px] text-[#4A1D11] focus:outline-none">
                <option value="Asia/Dhaka">Asia/Dhaka (GMT+6)</option>
                <option value="UTC">UTC</option>
                <option value="America/New_York">America/New_York</option>
              </select>
            </AdminField>
          </div>
          <AdminField label="Store Address">
            <AdminTextarea value={general.address} onChange={(e) => setGeneral({ ...general, address: e.target.value })} rows={2} />
          </AdminField>

          <div className="flex items-center justify-between border border-red-200 bg-red-50 p-4">
            <div>
              <p className="text-[12px] font-medium text-red-700">Maintenance Mode</p>
              <p className="text-[11px] text-red-500">When enabled, the storefront will display a maintenance message to visitors.</p>
            </div>
            <label className="relative inline-flex cursor-pointer items-center">
              <input
                type="checkbox"
                className="sr-only"
                checked={general.maintenanceMode}
                onChange={(e) => setGeneral({ ...general, maintenanceMode: e.target.checked })}
              />
              <div className={`h-6 w-11 rounded-full transition-colors ${general.maintenanceMode ? "bg-red-500" : "bg-gray-200"}`} />
              <div className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${general.maintenanceMode ? "translate-x-5" : ""}`} />
            </label>
          </div>

          <div className="flex justify-end border-t border-[#4A1D11]/12 pt-4">
            <AdminBtn onClick={handleSave} disabled={isSaving}>
              <FiSave size={13} /> {isSaving ? "Saving..." : "Save Settings"}
            </AdminBtn>
          </div>
        </AdminCard>
      )}

      {/* Messages Tab */}
      {activeTab === "messages" && (
        <AdminCard className="space-y-5">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <SectionTitle>Contact Messages</SectionTitle>
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <AdminInput
                type="text"
                placeholder="Search by name or email..."
                value={msgSearch}
                onChange={(e) => { setMsgSearch(e.target.value); setMsgPage(1); }}
                className="w-full sm:w-64"
              />
              <select
                value={msgFilter}
                onChange={(e) => { setMsgFilter(e.target.value); setMsgPage(1); }}
                className="border border-[#4A1D11]/20 bg-white px-3 py-1.5 text-[12px] text-[#4A1D11] focus:outline-none"
              >
                <option value="all">All</option>
                <option value="unread">Unread</option>
                <option value="replied">Replied</option>
              </select>
            </div>
          </div>

          <div className="space-y-4">
            {messages.length === 0 ? (
              <p className="text-[13px] text-[#4A1D11]/50 italic">No messages found.</p>
            ) : (
              messages.map(msg => (
                <div key={msg._id} className="border border-[#4A1D11]/10 p-4 relative bg-white">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-semibold text-[14px] text-[#4A1D11]">Subject: {msg.subject}</h4>
                      <p className="text-[12px] text-[#4A1D11]/70">Name: {msg.name}</p>
                      <p className="text-[12px] text-[#4A1D11]/70">Email: {msg.email}</p>
                      <p className="text-[11px] text-[#4A1D11]/50">{new Date(msg.createdAt).toLocaleString()}</p>
                    </div>
                    <span className={`px-2 py-1 text-[10px] uppercase tracking-wider ${msg.status === 'unread' ? 'bg-red-100 text-red-800' : msg.status === 'replied' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                      {msg.status}
                    </span>
                  </div>
                  <div className="mt-3 bg-gray-50 p-3 border border-gray-100">
                    <p className="text-[12px] font-semibold text-[#4A1D11] mb-1">User Message:</p>
                    <p className="text-[13px] text-[#4A1D11] whitespace-pre-wrap">{msg.message}</p>
                  </div>

                  {msg.status === 'replied' && msg.adminReply && (
                    <div className="mt-3 bg-[#4A1D11]/5 p-3 border border-[#4A1D11]/10 border-l-2 border-l-[#4A1D11]">
                      <div className="flex justify-between items-center mb-1">
                        <p className="text-[12px] font-semibold text-[#4A1D11]">Admin Reply:</p>
                        <p className="text-[10px] text-[#4A1D11]/60">Replied by: {msg.repliedBy}</p>
                      </div>
                      <p className="text-[13px] text-[#4A1D11] whitespace-pre-wrap">{msg.adminReply}</p>
                    </div>
                  )}

                  {msg.status !== 'replied' && (
                    <div className="mt-4 pt-4 border-t border-[#4A1D11]/10">
                      {replyingTo === msg._id ? (
                        <div className="space-y-3">
                          <AdminTextarea
                            placeholder="Type your reply here..."
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            rows={3}
                          />
                          <div className="flex gap-2 justify-end">
                            <AdminBtn variant="ghost" onClick={() => setReplyingTo(null)}>Cancel</AdminBtn>
                            <AdminBtn onClick={() => handleReply(msg._id)} disabled={isReplying}>
                              {isReplying ? "Sending..." : "Send Reply"}
                            </AdminBtn>
                          </div>
                        </div>
                      ) : (
                        <button onClick={() => setReplyingTo(msg._id)} className="text-[12px] font-medium text-[#4A1D11] underline hover:text-[#4A1D11]/70 transition-colors">
                          Reply to message
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          {msgTotalPages > 1 && (
            <div className="flex items-center justify-center gap-4 border-t border-[#4A1D11]/10 pt-4">
              <button
                disabled={msgPage === 1}
                onClick={() => setMsgPage(p => p - 1)}
                className="p-1 text-[#4A1D11] disabled:opacity-30"
              >
                <FiChevronLeft size={16} />
              </button>
              <span className="text-[12px] text-[#4A1D11]/70">Page {msgPage} of {msgTotalPages}</span>
              <button
                disabled={msgPage === msgTotalPages}
                onClick={() => setMsgPage(p => p + 1)}
                className="p-1 text-[#4A1D11] disabled:opacity-30"
              >
                <FiChevronRight size={16} />
              </button>
            </div>
          )}
        </AdminCard>
      )}

      {/* Shipping Tab */}
      {activeTab === "shipping" && (
        <AdminCard className="space-y-5">
          <SectionTitle>Shipping Rates</SectionTitle>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <AdminField label="Standard Delivery Time">
              <AdminInput value={shippingSettings.standardDays} onChange={(e) => setShippingSettings({ ...shippingSettings, standardDays: e.target.value })} placeholder="e.g. 3–5 business days" />
            </AdminField>
            <AdminField label="Inside Dhaka City Shipping Cost (৳)">
              <AdminInput type="number" value={shippingSettings.insideDhakaCityCost} onChange={(e) => setShippingSettings({ ...shippingSettings, insideDhakaCityCost: Number(e.target.value) })} />
              <p className="text-[11px] text-[#4A1D11]/50 mt-1">Pathao charge 60৳ + Admin added {shippingSettings.insideDhakaCityCost}৳ = {60 + Number(shippingSettings.insideDhakaCityCost)}৳</p>
            </AdminField>
            <AdminField label="Outside Dhaka City Shipping Cost (৳)">
              <AdminInput type="number" value={shippingSettings.outsideDhakaCityCost} onChange={(e) => setShippingSettings({ ...shippingSettings, outsideDhakaCityCost: Number(e.target.value) })} />
              <p className="text-[11px] text-[#4A1D11]/50 mt-1">Pathao charge 80৳ + Admin added {shippingSettings.outsideDhakaCityCost}৳ = {80 + Number(shippingSettings.outsideDhakaCityCost)}৳</p>
            </AdminField>
            <AdminField label="Outside Dhaka Division Shipping Cost (৳)">
              <AdminInput type="number" value={shippingSettings.outsideDhakaDivisionCost} onChange={(e) => setShippingSettings({ ...shippingSettings, outsideDhakaDivisionCost: Number(e.target.value) })} />
              <p className="text-[11px] text-[#4A1D11]/50 mt-1">Pathao charge 110৳ + Admin added {shippingSettings.outsideDhakaDivisionCost}৳ = {110 + Number(shippingSettings.outsideDhakaDivisionCost)}৳</p>
            </AdminField>
          </div>

          <div className="flex justify-end border-t border-[#4A1D11]/12 pt-4">
            <AdminBtn onClick={handleSave} disabled={isSaving}>
              <FiSave size={13} /> {isSaving ? "Saving..." : "Save Settings"}
            </AdminBtn>
          </div>
        </AdminCard>
      )}

      {/* Notifications Tab */}
      {activeTab === "notifications" && (
        <AdminCard className="space-y-5">
          <SectionTitle>Admin Alert Preferences</SectionTitle>
          {[
            { key: "newOrderAlert", label: "New Order Alert", desc: "Notify when a new order is placed" },
            { key: "newCustomerAlert", label: "New Customer Alert", desc: "Notify when a new customer registers" },
            { key: "refundAlert", label: "Refund/Cancellation", desc: "Notify on order cancellations" },
          ].map(({ key, label, desc }) => (
            <div key={key} className="flex items-center justify-between border border-[#4A1D11]/10 p-4">
              <div>
                <p className="text-[12px] font-medium text-[#4A1D11]">{label}</p>
                <p className="text-[11px] text-[#4A1D11]/50">{desc}</p>
              </div>
              <label className="relative inline-flex cursor-pointer items-center">
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={notifSettings[key]}
                  onChange={(e) => setNotifSettings({ ...notifSettings, [key]: e.target.checked })}
                />
                <div className={`h-5 w-10 rounded-full transition-colors ${notifSettings[key] ? "bg-[#4A1D11]" : "bg-gray-200"}`} />
                <div className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${notifSettings[key] ? "translate-x-5" : ""}`} />
              </label>
            </div>
          ))}

          <div className="flex justify-end border-t border-[#4A1D11]/12 pt-4">
            <AdminBtn onClick={handleSave} disabled={isSaving}>
              <FiSave size={13} /> {isSaving ? "Saving..." : "Save Settings"}
            </AdminBtn>
          </div>
        </AdminCard>
      )}

      {/* Security Tab */}
      {activeTab === "security" && (
        <div className="space-y-6">
          <AdminCard className="space-y-5">
            <SectionTitle>Change Password</SectionTitle>
            <AdminField label="Current Password">
              <AdminInput type="password" value={passwords.current} onChange={(e) => setPasswords({ ...passwords, current: e.target.value })} placeholder="Enter current password" />
            </AdminField>
            <AdminField label="New Password">
              <AdminInput type="password" value={passwords.new} onChange={(e) => setPasswords({ ...passwords, new: e.target.value })} placeholder="Min. 8 characters" />
            </AdminField>
            <AdminField label="Confirm New Password">
              <AdminInput type="password" value={passwords.confirm} onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })} placeholder="Repeat new password" />
            </AdminField>

            <div className="flex justify-end gap-3 border-t border-[#4A1D11]/12 pt-4">
              <AdminBtn variant="ghost" onClick={() => setPasswords({ current: "", new: "", confirm: "" })}>Cancel</AdminBtn>
              <AdminBtn onClick={handleUpdatePassword} disabled={isUpdatingPassword}>
                {isUpdatingPassword ? "Updating..." : <><FiSave size={13} /> Update Password</>}
              </AdminBtn>
            </div>
          </AdminCard>

          <AdminCard className="space-y-5">
            <SectionTitle>Security Options</SectionTitle>
            <div className="flex items-center justify-between border border-[#4A1D11]/10 p-4">
              <div>
                <p className="text-[12px] font-medium text-[#4A1D11]">Two-Factor Authentication</p>
                <p className="text-[11px] text-[#4A1D11]/50">Require 2FA for all admin logins</p>
              </div>
              <label className="relative inline-flex cursor-pointer items-center">
                <input type="checkbox" className="sr-only" checked={twoFactorEnabled} onChange={(e) => {
                  setTwoFactorEnabled(e.target.checked);
                  if (e.target.checked) toast.info("Two-Factor Authentication is currently under development.");
                }} />
                <div className={`h-5 w-10 rounded-full transition-colors ${twoFactorEnabled ? "bg-[#4A1D11]" : "bg-gray-200"}`} />
                <div className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${twoFactorEnabled ? "translate-x-5" : ""}`} />
              </label>
            </div>
          </AdminCard>

          <AdminCard className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#4A1D11]/12 pb-3 mb-4">
              <h3 className="text-[10px] uppercase tracking-[0.22em] text-[#4A1D11]/60">Login Activity Log</h3>
              <input
                type="date"
                value={activityDate}
                onChange={(e) => setActivityDate(e.target.value)}
                className="mt-2 sm:mt-0 border border-[#4A1D11]/20 bg-white px-3 py-1 text-[11px] text-[#4A1D11] focus:border-[#4A1D11]/60 focus:outline-none"
              />
            </div>
            <div className="overflow-x-auto border border-[#4A1D11]/10">
              <table className="w-full text-left text-[11px] text-[#4A1D11]">
                <thead className="bg-[#4A1D11]/5 uppercase tracking-wider text-[#4A1D11]/70">
                  <tr>
                    <th className="px-4 py-3 font-medium">Date & Time</th>
                    <th className="px-4 py-3 font-medium">IP Address</th>
                    <th className="px-4 py-3 font-medium">Device / OS</th>
                    <th className="px-4 py-3 font-medium">Browser</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#4A1D11]/10">
                  {activities.length === 0 ? (
                    <tr><td colSpan="5" className="p-4 text-center text-[#4A1D11]/50">No recent activity</td></tr>
                  ) : (
                    activities.map((act) => (
                      <tr key={act._id} className="hover:bg-[#4A1D11]/2 transition-colors">
                        <td className="px-4 py-3">{new Date(act.createdAt).toLocaleString()}</td>
                        <td className="px-4 py-3 font-mono text-[10px]">{act.ipAddress}</td>
                        <td className="px-4 py-3">{act.deviceType} · {act.os}</td>
                        <td className="px-4 py-3">{act.browser}</td>
                        <td className="px-4 py-3">
                          {act.success ? (
                            <span className="text-green-600 bg-green-50 px-2 py-0.5 rounded">Success</span>
                          ) : (
                            <span className="text-red-600 bg-red-50 px-2 py-0.5 rounded" title={act.reason}>Failed</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </AdminCard>
        </div>
      )}
    </div>

  );
}


import AdminLayout from "@/components/admin/AdminLayout";
import RequireAdmin from "@/components/admin/RequireAdmin";

SettingsPage.getLayout = function getLayout(page) {
  return (
    <RequireAdmin>
      <AdminLayout>{page}</AdminLayout>
    </RequireAdmin>
  );
};
