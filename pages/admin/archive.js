import { useState, useEffect } from "react";
import { AdminPageHeader, AdminCard, AdminBtn, AdminSearch,
  AdminTable, Td, SectionTitle, AdminField,
  AdminInput, AdminTextarea, EmptyState, AdminLoading } from "@/components/admin/AdminShared";
import { FiPlus, FiEdit2, FiTrash2, FiX, FiImage, FiUpload } from "react-icons/fi";
import { toast } from "sonner";
import useConfirm from "@/hooks/useConfirm";

const emptyForm = {
  collectionRef: "", name: "", slug: "", season: "", launchedAt: "", archivedAt: "",
  tagline: "", description: "", coverImage: "", gridImages: []
};

export default function ArchiveAdminPage() {
  const { confirmDelete, ConfirmModal } = useConfirm();
  const [isLoading, setIsLoading] = useState(true);
  const [archives, setArchives] = useState([]);
  const [dbCollections, setDbCollections] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [coverUploading, setCoverUploading] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/archive").then(r => r.json()).then(setArchives),
      fetch("/api/admin/collections").then(r => r.json()).then(setDbCollections)
    ]).finally(() => setIsLoading(false));
  }, []);

  const filtered = archives.filter(a =>
    a.name?.toLowerCase().includes(search.toLowerCase()) ||
    a.season?.toLowerCase().includes(search.toLowerCase())
  );

  const openNew = () => { setForm(emptyForm); setEditingId(null); setShowForm(true); };
  const openEdit = (a) => { setForm({ ...a }); setEditingId(a._id); setShowForm(true); };
  
  const handleDelete = (id) => {
    confirmDelete(async () => {
      try {
        await fetch(`/api/admin/archive/${id}`, { method: "DELETE" });
        setArchives(prev => prev.filter(a => a._id !== id));
        toast.success("Archive deleted.");
      } catch (err) {
        toast.error("Failed to delete.");
      }
    });
  };

  const handleSave = async () => {
    if (!form.collectionRef) return toast.error("Please select a collection.");

    const method = editingId ? "PUT" : "POST";
    const url = editingId ? `/api/admin/archive/${editingId}` : "/api/admin/archive";
    
    const toastId = toast.loading("Saving archive...");
    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save");

      if (editingId) {
        setArchives(prev => prev.map(a => a._id === editingId ? data : a));
      } else {
        setArchives(prev => [data, ...prev]);
      }
      toast.success("Archive collection saved.", { id: toastId });
      setShowForm(false);
    } catch (err) {
      toast.error(err.message, { id: toastId });
    }
  };

  // Exact same XHR pattern as products.js handleImageUpload
  const handleCoverUpload = async (e) => {
    if (!e.target.files || !e.target.files[0]) return;
    const file = e.target.files[0];
    // Reject HEIC/HEIF — Cloudinary upload_stream cannot process them natively
    if (
      file.type === "image/heic" || file.type === "image/heif" ||
      file.name.toLowerCase().endsWith(".heic") || file.name.toLowerCase().endsWith(".heif")
    ) {
      return toast.error("HEIC/HEIF images are not supported. Please convert to JPEG or PNG first.");
    }

    const fd = new FormData();
    fd.append("images", file);
    setCoverUploading(true);
    const toastId = toast.loading("Uploading cover...");

    try {
      const data = await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", "/api/admin/upload");

        xhr.upload.onprogress = (event) => {
          // progress available but not shown for single cover — XHR still needed for Safari
        };

        xhr.onload = () => {
          try {
            const res = JSON.parse(xhr.responseText);
            if (xhr.status >= 200 && xhr.status < 300) resolve(res);
            else reject(new Error(res.error || "Upload failed."));
          } catch {
            reject(new Error("Upload failed."));
          }
        };

        xhr.onerror = () => reject(new Error("Upload failed."));
        xhr.send(fd);
      });

      setForm((prev) => ({ ...prev, coverImage: data.urls[0] }));
      toast.success("Cover uploaded.", { id: toastId });
    } catch (err) {
      toast.error(err.message, { id: toastId });
    } finally {
      setCoverUploading(false);
      e.target.value = "";
    }
  };

  // Exact same XHR pattern as products.js handleImageUpload — with onprogress
  const handleGridUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    if ((form.gridImages?.length || 0) + files.length > 6) {
      toast.error("Max 6 grid images allowed.");
      return;
    }
    // Reject HEIC/HEIF — Cloudinary upload_stream cannot process them natively
    const hasHeic = files.some(
      (f) => f.type === "image/heic" || f.type === "image/heif" ||
             f.name.toLowerCase().endsWith(".heic") || f.name.toLowerCase().endsWith(".heif")
    );
    if (hasHeic) return toast.error("HEIC/HEIF images are not supported. Please convert to JPEG or PNG first.");

    const fd = new FormData();
    files.forEach((file) => fd.append("images", file));

    setUploading(true);
    setUploadProgress(0);

    try {
      const data = await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", "/api/admin/upload");

        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            setUploadProgress(Math.round((event.loaded / event.total) * 100));
          }
        };

        xhr.onload = () => {
          try {
            const res = JSON.parse(xhr.responseText);
            if (xhr.status >= 200 && xhr.status < 300) resolve(res);
            else reject(new Error(res.error || "Upload failed."));
          } catch {
            reject(new Error("Upload failed."));
          }
        };

        xhr.onerror = () => reject(new Error("Upload failed."));
        xhr.send(fd);
      });

      setForm((prev) => ({ ...prev, gridImages: [...(prev.gridImages || []), ...data.urls] }));
      toast.success(`${data.urls.length} image${data.urls.length > 1 ? "s" : ""} uploaded.`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
      setUploadProgress(0);
      e.target.value = "";
    }
  };

  const removeGridImage = (idxToRemove) => {
    setForm(prev => ({ ...prev, gridImages: prev.gridImages.filter((_, i) => i !== idxToRemove) }));
  };

  if (isLoading) return <AdminLoading />;

  return (
    
        <div className="mx-auto max-w-6xl space-y-6">
          <AdminPageHeader
            title="Archive Collections"
            subtitle="Manage past collections and seasonal archives"
            action={<AdminBtn onClick={openNew}><FiPlus size={13} /> Add Archive</AdminBtn>}
          />

          <AdminCard className="py-3">
            <AdminSearch value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search archives…" />
          </AdminCard>

          <AdminCard className="p-0">
            {filtered.length === 0 ? (
              <EmptyState message="No archives found." />
            ) : (
              <AdminTable headers={["Collection", "Season", "Launched", "Archived", "Products", ""]}>
                {filtered.map((a) => (
                  <tr key={a._id} className="hover:bg-[#4A1D11]/2">
                    <Td>
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 shrink-0 bg-[#ECE5DB]">
                          {a.coverImage ? (
                            <img src={a.coverImage} alt={a.name} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full items-center justify-center"><FiImage size={14} className="text-[#4A1D11]/30" /></div>
                          )}
                        </div>
                        <div>
                          <span className="block font-medium text-[#4A1D11]">{a.name}</span>
                          <span className="block text-[10px] font-mono text-[#4A1D11]/50">/{a.slug}</span>
                        </div>
                      </div>
                    </Td>
                    <Td><span className="text-[#4A1D11]/80">{a.season}</span></Td>
                    <Td><span className="text-[#4A1D11]/70 text-[12px]">{a.launchedAt || "-"}</span></Td>
                    <Td><span className="text-[#4A1D11]/70 text-[12px]">{a.archivedAt || "-"}</span></Td>
                    <Td>—</Td>
                    <Td>
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(a)} className="text-[#4A1D11]/50 hover:text-[#4A1D11]"><FiEdit2 size={14} /></button>
                        <button onClick={() => handleDelete(a._id)} className="text-[#4A1D11]/50 hover:text-red-600"><FiTrash2 size={14} /></button>
                      </div>
                    </Td>
                  </tr>
                ))}
              </AdminTable>
            )}
          </AdminCard>

          {/* Form Modal */}
          {showForm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#4A1D11]/30 backdrop-blur-sm p-4">
              <div className="flex w-full max-w-4xl max-h-[90vh] flex-col bg-white">
                <div className="shrink-0 flex items-center justify-between border-b border-[#4A1D11]/15 px-6 py-4">
                  <h3 className="text-[10px] uppercase tracking-[0.22em] text-[#4A1D11] font-bold">
                    {editingId ? "Edit Archive Collection" : "New Archive Collection"}
                  </h3>
                  <button onClick={() => setShowForm(false)} className="text-[#4A1D11]/50 hover:text-[#4A1D11]"><FiX size={18} /></button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-8 theme-scrollbar">
                  <div>
                    <SectionTitle>Details</SectionTitle>
                    <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
                      <AdminField label="Select Collection" required>
                        <select
                          value={form.collectionRef}
                          onChange={(e) => {
                            const c = dbCollections.find(col => col._id === e.target.value);
                            setForm({ 
                              ...form, 
                              collectionRef: c?._id || "", 
                              name: c?.name || "", 
                              slug: c?.slug || "", 
                              season: c?.season || "" 
                            });
                          }}
                          disabled={!!editingId} // Cannot change collection after creation
                          className="w-full border border-[#4A1D11]/20 bg-white px-3 py-2 text-[13px] text-[#4A1D11] focus:outline-none disabled:opacity-50"
                        >
                          <option value="">-- Choose an existing collection --</option>
                          {dbCollections.map(c => (
                            <option key={c._id} value={c._id}>{c.name}</option>
                          ))}
                        </select>
                      </AdminField>
                      <AdminField label="Archive Name" required>
                        <AdminInput 
                          value={form.name} 
                          onChange={(e) => {
                            setForm({ ...form, name: e.target.value });
                          }} 
                          placeholder="e.g. Linen Edit" 
                        />
                      </AdminField>
                      <AdminField label="Auto-generated Slug">
                        <div className="bg-[#ECE5DB]/30 border border-[#4A1D11]/10 px-3 py-2 text-[13px] text-[#4A1D11]/60 font-mono">
                          {form.slug || "auto-generated-slug"}
                        </div>
                      </AdminField>
                      <AdminField label="Season" required>
                        <AdminInput value={form.season} onChange={(e) => setForm({ ...form, season: e.target.value })} placeholder="e.g. Summer 2024" />
                      </AdminField>
                      <AdminField label="Launch Date">
                        <AdminInput type="date" value={form.launchedAt} onChange={(e) => setForm({ ...form, launchedAt: e.target.value })} />
                      </AdminField>
                      <AdminField label="Archive Date">
                        <AdminInput type="date" value={form.archivedAt} onChange={(e) => setForm({ ...form, archivedAt: e.target.value })} />
                      </AdminField>
                    </div>

                    <div className="mt-5 space-y-4">
                      <AdminField label="Tagline">
                        <AdminInput value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} placeholder="e.g. Breathe in the slow season." />
                      </AdminField>
                      <AdminField label="Full Description">
                        <AdminTextarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={5} placeholder="Story behind the collection..." />
                      </AdminField>
                    </div>
                  </div>

                  <div>
                    <SectionTitle>Media</SectionTitle>
                    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div>
                        <p className="mb-2 text-[11px] font-medium text-[#4A1D11]">Cover Image (Hero)</p>
                        <div className="relative aspect-[4/5] bg-[#ECE5DB] border border-[#4A1D11]/15 group">
                          {form.coverImage ? (
                            <>
                              <img src={form.coverImage} className="w-full h-full object-cover" alt="Cover" />
                              <div className="absolute inset-0 bg-[#4A1D11]/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <label className="cursor-pointer bg-white text-[#4A1D11] px-4 py-2 text-[11px] uppercase tracking-wider font-bold">
                                  Change Image
                                  <input type="file" accept="image/jpeg,image/jpg,image/png,image/webp,image/gif" className="hidden" onChange={handleCoverUpload} />
                                </label>
                              </div>
                            </>
                          ) : (
                            <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer text-[#4A1D11]/50 hover:text-[#4A1D11] transition">
                              <FiUpload size={24} className="mb-2" />
                              <span className="text-[10px] uppercase tracking-wide">Upload Cover</span>
                              <input type="file" accept="image/jpeg,image/jpg,image/png,image/webp,image/gif" className="hidden" onChange={handleCoverUpload} />
                            </label>
                          )}
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <p className="text-[11px] font-medium text-[#4A1D11]">Grid Images</p>
                          <span className="text-[10px] text-[#4A1D11]/50">{form.gridImages?.length || 0} / 6</span>
                        </div>
                        <div className="grid grid-cols-3 gap-3">
                          {form.gridImages?.map((img, idx) => (
                            <div key={idx} className="relative aspect-square bg-[#ECE5DB] border border-[#4A1D11]/15 group">
                              <img src={img} className="w-full h-full object-cover" alt={`Grid ${idx}`} />
                              <button
                                type="button"
                                onClick={() => removeGridImage(idx)}
                                className="absolute top-2 right-2 bg-white text-red-600 p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition shadow-sm hover:bg-red-50"
                              >
                                <FiTrash2 size={14} />
                              </button>
                            </div>
                          ))}

                           {(!form.gridImages || form.gridImages.length < 6) && (
                            <label className={`relative aspect-square bg-[#ECE5DB]/50 border border-dashed border-[#4A1D11]/30 hover:border-[#4A1D11] transition cursor-pointer flex flex-col items-center justify-center text-[#4A1D11]/50 hover:text-[#4A1D11] ${uploading ? "opacity-70 pointer-events-none" : ""}`}>
                              {uploading ? (
                                <>
                                  <span className="text-[10px] uppercase font-medium tracking-wide">{uploadProgress}%</span>
                                  <div className="w-3/4 h-1 bg-[#4A1D11]/15 overflow-hidden mt-1">
                                    <div className="h-full bg-[#4A1D11] transition-all duration-150" style={{ width: `${uploadProgress}%` }} />
                                  </div>
                                </>
                              ) : (
                                <>
                                  <FiUpload size={20} className="mb-2" />
                                  <span className="text-[9px] uppercase tracking-wide">Add Image</span>
                                </>
                              )}
                              <input type="file" multiple accept="image/jpeg,image/jpg,image/png,image/webp,image/gif" className="hidden" onChange={handleGridUpload} disabled={uploading} />
                            </label>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="shrink-0 border-t border-[#4A1D11]/15 bg-white px-6 py-4 flex justify-end gap-3">
                  <AdminBtn variant="ghost" onClick={() => setShowForm(false)}>Cancel</AdminBtn>
                  <AdminBtn onClick={handleSave}>{editingId ? "Save Changes" : "Create Archive"}</AdminBtn>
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

ArchiveAdminPage.getLayout = function getLayout(page) {
  return (
    <RequireAdmin>
      <AdminLayout>{page}</AdminLayout>
    </RequireAdmin>
  );
};
