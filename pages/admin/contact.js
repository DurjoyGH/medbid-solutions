// pages/admin/contact.js — messages from the contact form, the people who
// subscribe to email, and the announcements sent to them.
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import { AdminLoading, AdminPageHeader } from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import AnnouncementsPanel from '@/components/admin/contact/AnnouncementsPanel';
import MessagesPanel from '@/components/admin/contact/MessagesPanel';
import SubscribersPanel from '@/components/admin/contact/SubscribersPanel';

const TABS = [
  { id: 'messages', label: 'Messages', Panel: MessagesPanel },
  // Subscriber lists hold customer contact details.
  { id: 'subscribers', label: 'Subscribers', Panel: SubscribersPanel, needs: 'Customers' },
  { id: 'announcements', label: 'Announcements', Panel: AnnouncementsPanel, needs: 'Customers' },
];

export default function ContactAdminPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const tabs = TABS.filter((tab) => !tab.needs || session?.user?.permissions?.includes(tab.needs));
  const active = tabs.find((tab) => tab.id === router.query.tab) || tabs[0];

  const open = (id) => router.replace({ pathname: router.pathname, query: id === 'messages' ? {} : { tab: id } }, undefined, { shallow: true });

  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>
      <div className="mx-auto max-w-6xl space-y-5">
        <AdminPageHeader title="Contact & Subscribers" subtitle="Reply to messages and follow the emails your subscribers receive." />

        {tabs.length > 1 && (
          <div role="tablist" aria-label="Contact sections" className="no-scrollbar flex gap-1 overflow-x-auto border-b border-ink/10">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={active.id === tab.id}
                aria-controls="contact-panel"
                onClick={() => open(tab.id)}
                className={`relative h-11 shrink-0 px-2.5 text-[13px] font-semibold transition-colors sm:px-4 sm:text-sm ${active.id === tab.id ? 'text-ink after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:rounded-t after:bg-signal' : 'text-ink/55 hover:text-ink'}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        <div id="contact-panel" role={tabs.length > 1 ? 'tabpanel' : undefined} aria-labelledby={tabs.length > 1 ? `tab-${active.id}` : undefined}>
          {session && router.isReady ? <active.Panel /> : <AdminLoading variant="rows" />}
        </div>
      </div>
    </>
  );
}

ContactAdminPage.getLayout = (page) => <RequireAdmin><AdminLayout>{page}</AdminLayout></RequireAdmin>;

export { getAdminProps as getServerSideProps } from '@/lib/auth/adminPage';
