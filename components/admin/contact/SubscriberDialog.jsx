// components/admin/contact/SubscriberDialog.jsx — one subscriber: what they get,
// what they have not had, and every subscription email sent to them.
import { useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { CheckCircle2, Send, XCircle } from 'lucide-react';
import { AdminBtn } from '@/components/admin/AdminShared';
import Modal from '@/components/ui/Modal';
import useConfirm from '@/hooks/useConfirm';
import { formatDate, formatDateTime } from '@/utils/format';
import { ListState, Pager, usePaged } from '@/components/admin/lists/ListParts';
import { PERSON_STATUS, TYPE_LABELS, source } from './labels';
import useApi from '@/components/admin/lists/useApi';

const PER_PAGE = 5;

const waitingNote = (item) => {
  if (item.failed) return 'Sending failed';
  return item.announcedAt ? `Announced ${formatDate(item.announcedAt)}, not received` : 'Not announced yet';
};

export default function SubscriberDialog({ id, onClose, onChanged }) {
  const url = `/api/admin/subscribers/${id}`;
  const { data, error, isLoading, reload } = useApi(url);
  const { confirmAction, ConfirmModal } = useConfirm();
  const [busy, setBusy] = useState('');

  const act = async (key, body) => {
    setBusy(key);
    try {
      const res = await axios.post(url, body);
      toast.success(res.data.message);
      // A removed request no longer exists to be shown.
      if (body.action === 'unsubscribe' && data.person.status === 'pending') onClose();
      else reload();
      onChanged();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong. Please try again.');
      reload();
    } finally {
      setBusy('');
    }
  };

  const person = data?.person;
  const unsent = data?.unsent || [];
  const waiting = usePaged(unsent, PER_PAGE);
  const history = usePaged(data?.history || [], PER_PAGE);

  return (
    <Modal open onClose={onClose} size="lg" title={person?.email || 'Subscriber'} description={person ? [person.name, source(person)].filter(Boolean).join(' · ') : ''}>
      <ListState data={data} error={error} isLoading={isLoading} onRetry={reload}>
        {person && (
          <div className="space-y-6">
            <dl className="grid gap-4 rounded-xl bg-mist p-4 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-xs text-ink/55">Status</dt>
                <dd className="font-semibold text-ink">{PERSON_STATUS[person.status].label}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink/55">{person.status === 'pending' ? 'Asked for' : 'Gets'}</dt>
                <dd className="font-semibold text-ink">
                  {[...person.topics.map((t) => TYPE_LABELS[t]), person.orderUpdates && TYPE_LABELS.orderUpdates].filter(Boolean).join(', ') || 'Nothing'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink/55">Since</dt>
                <dd className="font-semibold text-ink">{formatDate(person.since)}</dd>
              </div>
            </dl>

            {person.status === 'pending' && (
              <p className="text-sm text-ink/65">Nothing is sent until they click the link in the confirmation email.</p>
            )}

            {person.status === 'subscribed' && (
              <section aria-labelledby="unsent-heading">
                <h3 id="unsent-heading" className="font-display text-base font-extrabold text-ink">Not sent to them yet</h3>
                {unsent.length === 0 ? (
                  <p className="mt-1 text-sm text-ink/60">They have everything that can be sent now.</p>
                ) : (
                  <ul className="mt-2 divide-y divide-ink/[0.07] rounded-xl border border-ink/10">
                    {waiting.items.map((item) => {
                      const key = `${item.type}:${item.id}`;
                      return (
                        <li key={key} className="flex items-center justify-between gap-3 px-3 py-2.5">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-ink">{item.title}</p>
                            <p className={`text-xs ${item.failed ? 'font-semibold text-danger' : 'text-ink/55'}`}>{TYPE_LABELS[item.type]} · {waitingNote(item)}</p>
                          </div>
                          <AdminBtn
                            variant="ghost"
                            className="shrink-0"
                            loading={busy === key}
                            disabled={Boolean(busy) || !item.canSend}
                            title={item.canSend ? undefined : 'Your role cannot send this kind of email.'}
                            aria-label={`Send ${item.title}`}
                            onClick={() => act(key, { action: 'send', type: item.type, itemId: item.id })}
                          >
                            {busy !== key && <Send size={13} aria-hidden="true" />} {busy === key ? 'Sending…' : 'Send'}
                          </AdminBtn>
                        </li>
                      );
                    })}
                  </ul>
                )}
                <div className="mt-3 empty:hidden">
                  <Pager label="Pages of emails not sent" page={waiting.page} totalPages={waiting.totalPages} onChange={waiting.setPage} />
                </div>
              </section>
            )}

            <section aria-labelledby="history-heading">
              <h3 id="history-heading" className="font-display text-base font-extrabold text-ink">Emails sent</h3>
              {data.history.length === 0 ? (
                <p className="mt-1 text-sm text-ink/60">No subscription email has been sent to this address.</p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {history.items.map((log) => (
                    <li key={log.id} className="flex items-start gap-2.5 text-sm">
                      {log.status === 'sent' ? (
                        <CheckCircle2 size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-success" />
                      ) : (
                        <XCircle size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-danger" />
                      )}
                      <div className="min-w-0">
                        <p className="break-words text-ink">
                          {TYPE_LABELS[log.type]}{log.title ? ` — ${log.title}` : ''}
                        </p>
                        <p className="text-xs text-ink/50">{log.status === 'sent' ? 'Sent' : 'Failed'} · {formatDateTime(log.at)}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-3 empty:hidden">
                <Pager label="Pages of emails sent" page={history.page} totalPages={history.totalPages} onChange={history.setPage} />
              </div>
            </section>

            <div className="flex flex-wrap gap-2 border-t border-ink/10 pt-4">
              {person.status === 'pending' && (
                <AdminBtn loading={busy === 'resend'} disabled={Boolean(busy)} onClick={() => act('resend', { action: 'resendConfirmation' })}>
                  {busy !== 'resend' && <Send size={13} aria-hidden="true" />} {busy === 'resend' ? 'Sending…' : 'Send confirmation again'}
                </AdminBtn>
              )}
              {person.status !== 'unsubscribed' && (
                <AdminBtn
                  variant="danger"
                  disabled={Boolean(busy)}
                  onClick={() =>
                    confirmAction({
                      title: person.status === 'pending' ? 'Remove this request?' : 'Unsubscribe them?',
                      message:
                        person.status === 'pending'
                          ? `${person.email} will be removed from the list.`
                          : `${person.email} will stop getting all marketing email. Only they can subscribe again.`,
                      confirmText: person.status === 'pending' ? 'Remove' : 'Unsubscribe',
                      onConfirm: () => act('unsubscribe', { action: 'unsubscribe' }),
                    })
                  }
                >
                  {person.status === 'pending' ? 'Remove request' : 'Unsubscribe'}
                </AdminBtn>
              )}
            </div>
          </div>
        )}
      </ListState>
      <ConfirmModal />
    </Modal>
  );
}
