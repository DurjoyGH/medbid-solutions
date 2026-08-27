import { useState, useEffect } from "react";
import { AdminPageHeader, AdminCard, AdminBtn, AdminField,
  AdminInput, AdminTextarea, SectionTitle, EmptyState, AdminLoading } from "@/components/admin/AdminShared";
import { FiPlus, FiEdit2, FiTrash2, FiX, FiChevronDown, FiSave } from "react-icons/fi";
import { toast } from "sonner";
import useConfirm from "@/hooks/useConfirm";

const PREDEFINED_POLICIES = [
  { title: "Shipping & Delivery", slug: "shipping-delivery" },
  { title: "Returns & Exchanges", slug: "returns-exchanges" },
  { title: "Privacy Policy", slug: "privacy-policy" },
  { title: "Terms of Service", slug: "terms-of-service" },
];

const emptyPolicy = { title: "", slug: "", content: "" };
const emptyFaq = { question: "", answer: "" };

export default function PoliciesPage() {
  const { confirmDelete, ConfirmModal } = useConfirm();
  const [activeTab, setActiveTab] = useState("policies");
  const [policies, setPolicies] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [aboutContent, setAboutContent] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [policiesRes, faqsRes, aboutRes] = await Promise.all([
        fetch("/api/admin/policies"),
        fetch("/api/admin/faqs"),
        fetch("/api/admin/about")
      ]);
      const policiesData = await policiesRes.json();
      const faqsData = await faqsRes.json();
      const aboutData = await aboutRes.json();
      setPolicies(policiesData);
      setFaqs(faqsData);
      if (aboutData && aboutData.content) {
        setAboutContent(aboutData.content);
      }
    } catch (error) {
      toast.error("Failed to load data.");
    } finally {
      setIsLoading(false);
    }
  };

  const [showPolicyForm, setShowPolicyForm] = useState(false);
  const [editingPolicyId, setEditingPolicyId] = useState(null);
  const [policyForm, setPolicyForm] = useState(emptyPolicy);

  const [showFaqForm, setShowFaqForm] = useState(false);
  const [editingFaqId, setEditingFaqId] = useState(null);
  const [faqForm, setFaqForm] = useState(emptyFaq);

  const [expandedFaq, setExpandedFaq] = useState(null);

  // Policy handlers
  const openNewPolicy = () => { setPolicyForm(emptyPolicy); setEditingPolicyId(null); setShowPolicyForm(true); };
  const openEditPolicy = (p) => { setPolicyForm({ ...p }); setEditingPolicyId(p._id); setShowPolicyForm(true); };
  const deletePolicy = (id) => { 
    confirmDelete(async () => {
      try {
        const res = await fetch(`/api/admin/policies/${id}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Failed to delete");
        setPolicies((prev) => prev.filter((p) => p._id !== id));
        toast.success("Policy deleted.");
      } catch (error) {
        toast.error(error.message);
      }
    });
  };
  const savePolicy = async () => {
    if (!policyForm.title || !policyForm.slug || !policyForm.content) return toast.error("Title, slug, and content are required.");
    try {
      const method = editingPolicyId ? "PUT" : "POST";
      const url = editingPolicyId ? `/api/admin/policies/${editingPolicyId}` : "/api/admin/policies";
      
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(policyForm),
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to save policy");
      }
      
      const savedPolicy = await res.json();
      if (editingPolicyId) {
        setPolicies((prev) => prev.map((p) => p._id === editingPolicyId ? savedPolicy : p));
      } else {
        setPolicies((prev) => [savedPolicy, ...prev]);
      }
      setShowPolicyForm(false);
      toast.success("Policy saved.");
    } catch (error) {
      toast.error(error.message);
    }
  };

  // FAQ handlers
  const openNewFaq = () => { setFaqForm(emptyFaq); setEditingFaqId(null); setShowFaqForm(true); };
  const openEditFaq = (f) => { setFaqForm({ ...f }); setEditingFaqId(f._id); setShowFaqForm(true); };
  const deleteFaq = (id) => { 
    confirmDelete(async () => {
      try {
        const res = await fetch(`/api/admin/faqs/${id}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Failed to delete");
        setFaqs((prev) => prev.filter((f) => f._id !== id));
        toast.success("FAQ deleted.");
      } catch (error) {
        toast.error(error.message);
      }
    });
  };
  const saveFaq = async () => {
    if (!faqForm.question || !faqForm.answer) return toast.error("Question and answer are required.");
    try {
      const method = editingFaqId ? "PUT" : "POST";
      const url = editingFaqId ? `/api/admin/faqs/${editingFaqId}` : "/api/admin/faqs";
      
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(faqForm),
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to save FAQ");
      }
      
      const savedFaq = await res.json();
      if (editingFaqId) {
        setFaqs((prev) => prev.map((f) => f._id === editingFaqId ? savedFaq : f));
      } else {
        setFaqs((prev) => [savedFaq, ...prev]);
      }
      setShowFaqForm(false);
      toast.success("FAQ saved.");
    } catch (error) {
      toast.error(error.message);
    }
  };

  // About handlers
  const saveAbout = async () => {
    if (!aboutContent) return toast.error("About content cannot be empty.");
    try {
      const res = await fetch("/api/admin/about", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: aboutContent }),
      });
      if (!res.ok) throw new Error("Failed to save About text");
      toast.success("About Us content saved.");
    } catch (error) {
      toast.error(error.message);
    }
  };

  if (isLoading) return <AdminLoading />;

  return (
    
        <div className="mx-auto max-w-4xl space-y-6">
          <AdminPageHeader
            title="Policies & FAQs"
            subtitle="Manage all policy pages and FAQ content"
            action={
              activeTab === "policies"
                ? <AdminBtn onClick={openNewPolicy}><FiPlus size={13} /> Add Policy</AdminBtn>
                : activeTab === "faqs" 
                ? <AdminBtn onClick={openNewFaq}><FiPlus size={13} /> Add FAQ</AdminBtn>
                : <AdminBtn onClick={saveAbout}><FiSave size={13} /> Save About</AdminBtn>
            }
          />

          {/* Tab switcher */}
          <div className="flex border-b border-[#4A1D11]/15">
            {["policies", "faqs", "about"].map((t) => (
              <button
                key={t}
                onClick={() => setActiveTab(t)}
                className={`px-5 py-2.5 text-[11px] uppercase tracking-[0.18em] transition capitalize ${
                  activeTab === t
                    ? "border-b-2 border-[#4A1D11] text-[#4A1D11] font-semibold"
                    : "text-[#4A1D11]/50 hover:text-[#4A1D11]"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Policies */}
          {activeTab === "policies" && (
            <div className="space-y-4">
              {isLoading ? (
                <div className="py-10 text-center text-[#4A1D11]/50 text-sm">Loading policies...</div>
              ) : policies.length === 0 ? (
                <EmptyState message="No policies yet." />
              ) : (
                policies.map((p) => (
                  <AdminCard key={p._id}>
                    <div className="mb-3 flex items-center justify-between">
                      <div>
                        <h3 className="font-medium text-[#4A1D11]">{p.title}</h3>
                        <p className="text-[10px] font-mono text-[#4A1D11]/40">Updated {new Date(p.updatedAt).toLocaleDateString()}</p>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => openEditPolicy(p)} className="text-[#4A1D11]/50 hover:text-[#4A1D11]"><FiEdit2 size={14} /></button>
                        <button onClick={() => deletePolicy(p._id)} className="text-[#4A1D11]/50 hover:text-red-600"><FiTrash2 size={14} /></button>
                      </div>
                    </div>
                    <p className="text-[12px] leading-relaxed text-[#4A1D11]/70 line-clamp-3">{p.content}</p>
                  </AdminCard>
                ))
              )}
            </div>
          )}

          {/* FAQs */}
          {activeTab === "faqs" && (
            <div className="space-y-2">
              {isLoading ? (
                <div className="py-10 text-center text-[#4A1D11]/50 text-sm">Loading FAQs...</div>
              ) : faqs.length === 0 ? (
                <EmptyState message="No FAQs yet." />
              ) : (
                faqs.map((f) => (
                  <AdminCard key={f._id} className="p-0 overflow-hidden">
                    <div className="flex items-center justify-between px-5 py-4">
                      <button
                        onClick={() => setExpandedFaq(expandedFaq === f._id ? null : f._id)}
                        className="flex flex-1 items-center justify-between text-left"
                      >
                        <span className="font-medium text-[#4A1D11]">{f.question}</span>
                        <FiChevronDown
                          size={16}
                          className={`ml-3 shrink-0 text-[#4A1D11]/50 transition-transform ${expandedFaq === f._id ? "rotate-180" : ""}`}
                        />
                      </button>
                      <div className="ml-4 flex gap-2">
                        <button onClick={() => openEditFaq(f)} className="text-[#4A1D11]/50 hover:text-[#4A1D11]"><FiEdit2 size={13} /></button>
                        <button onClick={() => deleteFaq(f._id)} className="text-[#4A1D11]/50 hover:text-red-600"><FiTrash2 size={13} /></button>
                      </div>
                    </div>
                    {expandedFaq === f._id && (
                      <div className="border-t border-[#4A1D11]/10 px-5 py-4">
                        <p className="text-[13px] leading-relaxed text-[#4A1D11]/70 whitespace-pre-line">{f.answer}</p>
                      </div>
                    )}
                  </AdminCard>
                ))
              )}
            </div>
          )}

          {/* About Us */}
          {activeTab === "about" && (
            <AdminCard className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#4A1D11]/15 pb-4">
                <SectionTitle>About Us Content</SectionTitle>
              </div>
              <AdminField label="Story / About Text">
                <AdminTextarea 
                  value={aboutContent} 
                  onChange={(e) => setAboutContent(e.target.value)} 
                  rows={15} 
                  placeholder="Write your brand's story and about us content here..." 
                />
              </AdminField>
            </AdminCard>
          )}

          {/* Policy Form Modal */}
          {showPolicyForm && (
            <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#4A1D11]/30 backdrop-blur-sm p-4 pt-10">
              <div className="w-full max-w-2xl bg-white">
                <div className="flex items-center justify-between border-b border-[#4A1D11]/15 px-6 py-4">
                  <h3 className="text-[10px] uppercase tracking-[0.22em] text-[#4A1D11]">{editingPolicyId ? "Edit Policy" : "New Policy"}</h3>
                  <button onClick={() => setShowPolicyForm(false)} className="text-[#4A1D11]/50 hover:text-[#4A1D11]"><FiX size={18} /></button>
                </div>
                <div className="space-y-4 p-6">
                  <AdminField label="Select Policy" required>
                    <select 
                      className="w-full border border-[#4A1D11]/20 bg-white px-3 py-2 text-[13px] text-[#4A1D11] focus:outline-none"
                      value={policyForm.slug}
                      disabled={!!editingPolicyId}
                      onChange={(e) => {
                        const selected = PREDEFINED_POLICIES.find(p => p.slug === e.target.value);
                        if (selected) {
                          setPolicyForm({ ...policyForm, title: selected.title, slug: selected.slug });
                        }
                      }}
                    >
                      <option value="" disabled>Select a policy...</option>
                      {PREDEFINED_POLICIES.map(p => (
                        <option key={p.slug} value={p.slug}>{p.title}</option>
                      ))}
                    </select>
                  </AdminField>
                  <AdminField label="Policy Content" required>
                    <AdminTextarea value={policyForm.content} onChange={(e) => setPolicyForm({ ...policyForm, content: e.target.value })} rows={10} placeholder="Write your policy here…" />
                  </AdminField>
                  <div className="flex justify-end gap-3 border-t border-[#4A1D11]/12 pt-4">
                    <AdminBtn variant="ghost" onClick={() => setShowPolicyForm(false)}>Cancel</AdminBtn>
                    <AdminBtn onClick={savePolicy}>{editingPolicyId ? "Save Changes" : "Create Policy"}</AdminBtn>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* FAQ Form Modal */}
          {showFaqForm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#4A1D11]/30 backdrop-blur-sm p-4">
              <div className="w-full max-w-md bg-white">
                <div className="flex items-center justify-between border-b border-[#4A1D11]/15 px-6 py-4">
                  <h3 className="text-[10px] uppercase tracking-[0.22em] text-[#4A1D11]">{editingFaqId ? "Edit FAQ" : "New FAQ"}</h3>
                  <button onClick={() => setShowFaqForm(false)} className="text-[#4A1D11]/50 hover:text-[#4A1D11]"><FiX size={18} /></button>
                </div>
                <div className="space-y-4 p-6">
                  <AdminField label="Question" required>
                    <AdminInput value={faqForm.question} onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })} placeholder="e.g. What sizes do you carry?" />
                  </AdminField>
                  <AdminField label="Answer" required>
                    <AdminTextarea value={faqForm.answer} onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })} rows={5} placeholder="Write your answer here…" />
                  </AdminField>
                  <div className="flex justify-end gap-3 border-t border-[#4A1D11]/12 pt-4">
                    <AdminBtn variant="ghost" onClick={() => setShowFaqForm(false)}>Cancel</AdminBtn>
                    <AdminBtn onClick={saveFaq}>{editingFaqId ? "Save Changes" : "Add FAQ"}</AdminBtn>
                  </div>
                </div>
              </div>
            </div>
          )}
          <ConfirmModal />
        </div>
      
  );
}


import AdminLayout from "@/components/admin/AdminLayout";
import RequireAdmin from "@/components/admin/RequireAdmin";

PoliciesPage.getLayout = function getLayout(page) {
  return (
    <RequireAdmin>
      <AdminLayout>{page}</AdminLayout>
    </RequireAdmin>
  );
};
