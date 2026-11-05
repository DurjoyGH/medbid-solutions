// pages/admin/policies.js
import { useState, useEffect } from 'react';
import Head from 'next/head';
import { toast } from 'sonner';
import {
  AdminPageHeader,
  AdminCard,
  AdminBtn,
  AdminSearch,
  AdminField,
  AdminInput,
  AdminTextarea,
  SectionTitle,
  EmptyState,
  AdminLoading
} from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import { Save, Plus, Pencil, Trash2, X, ArrowUp, ArrowDown, ExternalLink } from 'lucide-react';
import axios from 'axios';
import { FAQ_CATEGORIES } from '@/data/admin/policiesData';
import useConfirm from '@/hooks/useConfirm';

const TABS = ['policies', 'faqs', 'about'];
const emptyFaq = { question: '', answer: '', category: FAQ_CATEGORIES[0], isActive: true };

// NOTE (MVP Step 1 — Frontend): Local state only, seeded with mock content
// — nothing persists across a refresh. Real persistence (matching the DB
// Design doc's faq_entries table for FAQs, plus a Policy/About content
// model) is Step 2 (Database) / Step 3 (Backend).
export default function PoliciesAdminPage() {
  const { confirmDelete, ConfirmModal } = useConfirm();
  const [activeTab, setActiveTab] = useState('policies');
  const [isLoading, setIsLoading] = useState(true);

  const [policies, setPolicies] = useState([]);
  const [activePolicyId, setActivePolicyId] = useState(null);

  const [faqs, setFaqs] = useState([]);
  const [faqSearch, setFaqSearch] = useState('');
  const [faqCategoryFilter, setFaqCategoryFilter] = useState('all');
  const [showFaqForm, setShowFaqForm] = useState(false);
  const [editingFaqId, setEditingFaqId] = useState(null);
  const [faqForm, setFaqForm] = useState(emptyFaq);

  const [about, setAbout] = useState({ title: '', subtitle: '', body: '', missionStatement: '' });

  const activePolicy = policies.find((p) => p.id === activePolicyId) || null;

  const fetchContent = async () => {
    try {
      setIsLoading(true);
      const res = await axios.get('/api/admin/policies');
      setPolicies(res.data.policies || []);
      if (res.data.policies?.length > 0 && !activePolicyId) {
        setActivePolicyId(res.data.policies[0].id);
      }
      setFaqs(res.data.faqs || []);
      if (res.data.about) setAbout(res.data.about);
    } catch (err) {
      toast.error('Failed to load content.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchContent();
  }, []);

  const updateActivePolicy = (field, value) => {
    setPolicies((prev) => prev.map((p) => (p.id === activePolicyId ? { ...p, [field]: value } : p)));
  };

  const handleSavePolicy = async () => {
    if (!activePolicy) return;
    const toastId = toast.loading('Saving policy...');
    try {
      await axios.put('/api/admin/policies', { type: 'policy', data: activePolicy });
      setPolicies((prev) => prev.map((p) => (p.id === activePolicyId ? { ...p, lastUpdated: new Date().toISOString().slice(0, 10) } : p)));
      toast.success('Policy saved successfully.', { id: toastId });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save policy.', { id: toastId });
    }
  };

  const filteredFaqs = faqs
    .filter((f) => {
      const s = faqSearch.toLowerCase();
      const matchSearch = f.question.toLowerCase().includes(s) || f.answer.toLowerCase().includes(s);
      const matchCategory = faqCategoryFilter === 'all' || f.category === faqCategoryFilter;
      return matchSearch && matchCategory;
    })
    .sort((a, b) => a.order - b.order);

  const openNewFaq = () => { setFaqForm(emptyFaq); setEditingFaqId(null); setShowFaqForm(true); };
  const openEditFaq = (f) => { setFaqForm({ question: f.question, answer: f.answer, category: f.category, isActive: f.isActive }); setEditingFaqId(f.id); setShowFaqForm(true); };

  const handleDeleteFaq = async (id) => {
    confirmDelete(async () => {
      const toastId = toast.loading('Deleting FAQ...');
      try {
        await axios.delete(`/api/admin/faqs/${id}`);
        setFaqs((prev) => prev.filter((f) => f.id !== id));
        toast.success('FAQ deleted.', { id: toastId });
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to delete FAQ.', { id: toastId });
      }
    });
  };

  const handleSaveFaq = async () => {
    if (!faqForm.question.trim() || !faqForm.answer.trim()) return toast.error('Question and answer are required.');

    const toastId = toast.loading('Saving FAQ...');
    try {
      if (editingFaqId) {
        const res = await axios.put(`/api/admin/faqs/${editingFaqId}`, faqForm);
        setFaqs((prev) => prev.map((f) => (f.id === editingFaqId ? res.data : f)));
      } else {
        const payload = { ...faqForm, order: faqs.length };
        const res = await axios.post('/api/admin/faqs', payload);
        setFaqs((prev) => [...prev, res.data]);
      }
      setShowFaqForm(false);
      toast.success(`FAQ ${editingFaqId ? 'updated' : 'created'} successfully.`, { id: toastId });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save FAQ.', { id: toastId });
    }
  };

  const toggleFaqActive = async (id) => {
    const faq = faqs.find((f) => f.id === id);
    if (!faq) return;
    
    const toastId = toast.loading('Updating FAQ status...');
    try {
      const res = await axios.put(`/api/admin/faqs/${id}`, { ...faq, isActive: !faq.isActive });
      setFaqs((prev) => prev.map((f) => (f.id === id ? res.data : f)));
      toast.success(`FAQ ${!faq.isActive ? 'activated' : 'deactivated'}.`, { id: toastId });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update FAQ status.', { id: toastId });
    }
  };

  const moveFaq = async (id, direction) => {
    const sorted = [...faqs].sort((a, b) => a.order - b.order);
    const idx = sorted.findIndex((f) => f.id === id);
    const swapWith = direction === 'up' ? idx - 1 : idx + 1;
    if (swapWith < 0 || swapWith >= sorted.length) return;
    
    [sorted[idx].order, sorted[swapWith].order] = [sorted[swapWith].order, sorted[idx].order];
    const newFaqs = sorted.map((f) => ({ ...f }));
    setFaqs(newFaqs); // optimistic update

    try {
      await axios.put('/api/admin/faqs', { orderedIds: newFaqs.sort((a,b) => a.order - b.order).map(f => f.id) });
    } catch (err) {
      toast.error('Failed to save new order.');
      fetchContent();
    }
  };

  const handleSaveAbout = async () => {
    const toastId = toast.loading('Saving About page...');
    try {
      await axios.put('/api/admin/policies', { type: 'about', data: about });
      toast.success('About page saved successfully.', { id: toastId });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save About page.', { id: toastId });
    }
  };

  if (isLoading) return <AdminLoading />;

  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>

      <div className="mx-auto max-w-4xl space-y-6">
        <AdminPageHeader title="Policies & FAQs" subtitle="Legal content, FAQ entries, and the About page" />

        <div className="flex gap-0 overflow-x-auto border-b border-[#272930]/20">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              className={`whitespace-nowrap px-5 py-3 text-[11px] font-bold uppercase tracking-[0.18em] transition ${
                activeTab === t ? 'border-b border-[#272930]/20 bg-black text-white' : 'text-black/50 hover:bg-black/5 hover:text-black'
              }`}
              style={activeTab === t ? { marginBottom: '-2px' } : {}}
            >
              {t}
            </button>
          ))}
        </div>

        {/* ---------------- Policies ---------------- */}
        {activeTab === 'policies' && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-[200px_1fr]">
            <div className="space-y-1">
              {policies.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setActivePolicyId(p.id)}
                  className={`flex w-full items-center justify-between border-2 px-3 py-2.5 text-left text-[12px] font-bold transition ${
                    activePolicyId === p.id ? 'border-black bg-black text-white' : 'border-black/15 text-black hover:border-[#272930]'
                  }`}
                >
                  {p.title}
                </button>
              ))}
            </div>

            {activePolicy && (
              <AdminCard className="space-y-5">
                <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <SectionTitle>{activePolicy.title}</SectionTitle>
                  <div className="mb-4">
                    <a href={activePolicy.route} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.1em] text-black/50 hover:text-black">
                      View Live <ExternalLink size={11} strokeWidth={1.75} />
                    </a>
                  </div>
                </div>
                <p className="text-[11px] text-black/40">Last updated: {activePolicy.lastUpdated}</p>
                <AdminField label="Content">
                  <AdminTextarea value={activePolicy.content} onChange={(e) => updateActivePolicy('content', e.target.value)} rows={12} />
                </AdminField>
                <div className="flex justify-end border-t border-[#272930]/20/10 pt-4">
                  <AdminBtn onClick={handleSavePolicy}><Save size={13} strokeWidth={1.75} /> Save Policy</AdminBtn>
                </div>
              </AdminCard>
            )}
          </div>
        )}

        {/* ---------------- FAQs ---------------- */}
        {activeTab === 'faqs' && (
          <div className="space-y-5">
            <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[12px] text-black/50">{faqs.filter((f) => f.isActive).length} of {faqs.length} active</p>
              <AdminBtn onClick={openNewFaq}><Plus size={13} strokeWidth={2} /> Add FAQ</AdminBtn>
            </div>

            <AdminCard className="flex flex-col gap-3 sm:flex-row sm:items-center py-3">
              <div className="flex-1"><AdminSearch value={faqSearch} onChange={(e) => setFaqSearch(e.target.value)} placeholder="Search FAQs…" /></div>
              <select value={faqCategoryFilter} onChange={(e) => setFaqCategoryFilter(e.target.value)} className="border border-[#272930]/20 bg-white px-3 py-2.5 text-[12px] focus:outline-none sm:w-52">
                <option value="all">All Categories</option>
                {FAQ_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </AdminCard>

            {filteredFaqs.length === 0 ? (
              <EmptyState message="No FAQ entries found." />
            ) : (
              <div className="space-y-3">
                {filteredFaqs.map((f, i) => (
                  <AdminCard key={f.id} className={`flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between ${!f.isActive ? 'opacity-50' : ''}`}>
                    <div className="flex-1 min-w-0">
                      <div className="mb-1.5 flex flex-wrap items-center gap-2">
                        <span className="border border-black/20 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-black/50">{f.category}</span>
                        {!f.isActive && <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-black/30">Inactive</span>}
                      </div>
                      <p className="font-bold text-black">{f.question}</p>
                      <p className="mt-1 text-[12px] text-black/60">{f.answer}</p>
                    </div>
                    <div className="flex flex-wrap flex-shrink-0 items-center gap-3 sm:gap-2.5">
                      <button onClick={() => moveFaq(f.id, 'up')} disabled={i === 0} className="text-black/30 hover:text-black disabled:opacity-20"><ArrowUp size={13} /></button>
                      <button onClick={() => moveFaq(f.id, 'down')} disabled={i === filteredFaqs.length - 1} className="text-black/30 hover:text-black disabled:opacity-20"><ArrowDown size={13} /></button>
                      <button onClick={() => toggleFaqActive(f.id)} className="text-[10px] font-bold uppercase tracking-[0.1em] text-black/50 underline hover:text-black">
                        {f.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      <button onClick={() => openEditFaq(f)} className="text-black/40 hover:text-black"><Pencil size={13} strokeWidth={1.75} /></button>
                      <button onClick={() => handleDeleteFaq(f.id)} className="text-black/40 hover:text-[#B3261E]"><Trash2 size={13} strokeWidth={1.75} /></button>
                    </div>
                  </AdminCard>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ---------------- About ---------------- */}
        {activeTab === 'about' && (
          <AdminCard className="space-y-5">
            <SectionTitle>About Page Content</SectionTitle>
            <AdminField label="Title"><AdminInput value={about.title} onChange={(e) => setAbout({ ...about, title: e.target.value })} /></AdminField>
            <AdminField label="Subtitle"><AdminInput value={about.subtitle} onChange={(e) => setAbout({ ...about, subtitle: e.target.value })} /></AdminField>
            <AdminField label="Body"><AdminTextarea value={about.body} onChange={(e) => setAbout({ ...about, body: e.target.value })} rows={4} /></AdminField>
            <AdminField label="Mission Statement"><AdminTextarea value={about.missionStatement} onChange={(e) => setAbout({ ...about, missionStatement: e.target.value })} rows={2} /></AdminField>
            <div className="flex justify-end border-t border-[#272930]/20/10 pt-4">
              <AdminBtn onClick={handleSaveAbout}><Save size={13} strokeWidth={1.75} /> Save About Page</AdminBtn>
            </div>
          </AdminCard>
        )}

        {/* FAQ Form Modal */}
        {showFaqForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md bg-white border border-[#272930]/20">
              <div className="flex items-center justify-between border-b border-[#272930]/20 px-6 py-4">
                <h3 className="text-[11px] font-bold uppercase tracking-[0.22em] text-black">{editingFaqId ? 'Edit FAQ' : 'New FAQ'}</h3>
                <button onClick={() => setShowFaqForm(false)} className="text-black/50 hover:text-black"><X size={18} /></button>
              </div>
              <div className="space-y-4 p-6">
                <AdminField label="Question" required>
                  <AdminInput value={faqForm.question} onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })} placeholder="e.g. How long does delivery take?" />
                </AdminField>
                <AdminField label="Answer" required>
                  <AdminTextarea value={faqForm.answer} onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })} rows={4} />
                </AdminField>
                <AdminField label="Category">
                  <select value={faqForm.category} onChange={(e) => setFaqForm({ ...faqForm, category: e.target.value })} className="w-full border border-[#272930]/20 bg-white px-3 py-2.5 text-[13px] focus:outline-none">
                    {FAQ_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </AdminField>
                <label className="flex cursor-pointer items-center gap-2">
                  <input type="checkbox" checked={faqForm.isActive} onChange={(e) => setFaqForm({ ...faqForm, isActive: e.target.checked })} className="accent-black" />
                  <span className="text-[11px] uppercase tracking-[0.1em] text-black">Active (visible on FAQ page)</span>
                </label>
                <div className="flex justify-end gap-3 border-t border-[#272930]/20/10 pt-4">
                  <AdminBtn variant="ghost" onClick={() => setShowFaqForm(false)}>Cancel</AdminBtn>
                  <AdminBtn onClick={handleSaveFaq}>{editingFaqId ? 'Save Changes' : 'Create FAQ'}</AdminBtn>
                </div>
              </div>
            </div>
          </div>
        )}
        <ConfirmModal />
      </div>
    </>
  );
}

PoliciesAdminPage.getLayout = function getLayout(page) {
  return (
    <RequireAdmin>
      <AdminLayout>{page}</AdminLayout>
    </RequireAdmin>
  );
};
