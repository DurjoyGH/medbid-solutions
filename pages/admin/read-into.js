import { useState, useEffect } from "react";
import { toast } from "sonner";
import AdminLayout from "@/components/admin/AdminLayout";
import RequireAdmin from "@/components/admin/RequireAdmin";
import { AdminPageHeader, AdminCard, AdminBtn, AdminField, AdminInput, AdminTextarea, AdminLoading } from "@/components/admin/AdminShared";
import { FiSave, FiPlus, FiTrash2, FiImage, FiUpload } from "react-icons/fi";

export default function AdminReadInto() {
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [activeSlug, setActiveSlug] = useState("philosophy");
  const [formData, setFormData] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await fetch("/api/admin/read-into");
      const data = await res.json();
      setItems(data);
      if (data.length > 0) {
        setFormData(data.find(i => i.slug === activeSlug) || data[0]);
      }
    } catch (err) {
      toast.error("Failed to load data");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (items.length > 0) {
      setFormData(items.find(i => i.slug === activeSlug) || items[0]);
    }
  }, [activeSlug, items]);

  const handleSave = async () => {
    if (!formData) return;
    setIsSaving(true);
    try {
      const res = await fetch("/api/admin/read-into", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error("Failed to save");
      const updated = await res.json();
      setItems(items.map(i => i.slug === updated.slug ? updated : i));
      toast.success("Saved successfully");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const addSection = () => {
    setFormData(prev => ({
      ...prev,
      sections: [...prev.sections, { image: "", title: "", content: "" }]
    }));
  };

  const removeSection = (index) => {
    setFormData(prev => ({
      ...prev,
      sections: prev.sections.filter((_, i) => i !== index)
    }));
  };

  const updateSection = (index, field, value) => {
    setFormData(prev => {
      const newSections = [...prev.sections];
      newSections[index][field] = value;
      return { ...prev, sections: newSections };
    });
  };

  const handleFileUpload = async (e, callback) => {
    if(e.target.files && e.target.files[0]){
      const file = e.target.files[0];
      const fd = new FormData();
      fd.append("images", file);
      const toastId = toast.loading("Uploading image...");
      try {
        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: fd,
        });
        const data = await res.json();
        if (res.ok && data.urls && data.urls.length > 0) {
          callback(data.urls[0]);
          toast.success("Image uploaded successfully.", { id: toastId });
        } else {
          throw new Error(data.error || "Upload failed");
        }
      } catch (err) {
        toast.error(err.message, { id: toastId });
      }
    }
  };

  const ImageUploader = ({ label, value, onChange }) => (
    <AdminField label={label}>
      <div className="relative aspect-square max-w-[200px] bg-[#ECE5DB] border border-[#4A1D11]/15 group mt-2 overflow-hidden flex items-center justify-center">
        {value ? (
          <>
            <img src={value} alt="Preview" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-[#4A1D11]/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <label className="cursor-pointer bg-white text-[#4A1D11] px-4 py-2 text-[10px] uppercase tracking-wider font-bold shadow-sm">
                Change
                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, onChange)} />
              </label>
            </div>
          </>
        ) : (
          <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer text-[#4A1D11]/50 hover:text-[#4A1D11] transition py-8">
            <FiUpload size={24} className="mb-2" />
            <span className="text-[10px] uppercase tracking-wide">Upload Image</span>
            <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, onChange)} />
          </label>
        )}
      </div>
    </AdminField>
  );

  if (isLoading) return <AdminLoading />;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <AdminPageHeader
        title="Manage Read Into 64/4"
        subtitle="Edit the Philosophy and Craftsmanship pages"
        action={
          <AdminBtn onClick={handleSave} disabled={isSaving}>
            <FiSave size={14} /> {isSaving ? "Saving..." : "Save Changes"}
          </AdminBtn>
        }
      />

      <div className="flex border-b border-[#4A1D11]/15 mb-6">
        {["philosophy", "craftsmanship"].map((slug) => (
          <button
            key={slug}
            onClick={() => setActiveSlug(slug)}
            className={`px-5 py-2.5 text-[11px] uppercase tracking-[0.18em] transition ${
              activeSlug === slug
                ? "border-b-2 border-[#4A1D11] text-[#4A1D11] font-semibold"
                : "text-[#4A1D11]/50 hover:text-[#4A1D11]"
            }`}
          >
            {slug === "philosophy" ? "Our Philosophy" : "Craftsmanship"}
          </button>
        ))}
      </div>

      {formData && (
        <div className="space-y-6">
          <AdminCard title={`Index Page Content (${formData.title})`}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1.5 flex flex-col h-full">
                <label className="block text-[10px] uppercase tracking-[0.18em] text-[#4A1D11]/70">
                  Summary (for index page)
                </label>
                <AdminTextarea
                  value={formData.summary}
                  onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                  placeholder="Short summary for the index page..."
                  className="flex-1 min-h-[150px]"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <ImageUploader 
                  label="Cover Image 1 (Left/Top)" 
                  value={formData.coverImage1} 
                  onChange={(url) => setFormData({ ...formData, coverImage1: url })}
                />
                <ImageUploader 
                  label="Cover Image 2 (Right/Bottom)" 
                  value={formData.coverImage2} 
                  onChange={(url) => setFormData({ ...formData, coverImage2: url })}
                />
              </div>
            </div>
          </AdminCard>

          <AdminCard title="Inner Page Sections">
            {formData.sections?.map((section, idx) => (
              <div key={idx} className="relative mb-6 border border-[#4A1D11]/10 p-5 bg-[#4A1D11]/[0.02]">
                <button
                  onClick={() => removeSection(idx)}
                  className="absolute top-3 right-3 text-red-500 hover:text-red-700 p-2 rounded hover:bg-red-50 transition"
                  title="Remove Section"
                >
                  <FiTrash2 size={14} />
                </button>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-2">
                  <div className="space-y-4">
                    <AdminField label={`Section ${idx + 1} Title`}>
                      <AdminInput
                        value={section.title}
                        onChange={(e) => updateSection(idx, "title", e.target.value)}
                        placeholder="e.g. Intentional Simplicity"
                      />
                    </AdminField>
                    <AdminField label="Section Content">
                      <AdminTextarea
                        value={section.content}
                        onChange={(e) => updateSection(idx, "content", e.target.value)}
                        placeholder="Paragraphs of text..."
                        rows={6}
                      />
                    </AdminField>
                  </div>
                  <div>
                    <ImageUploader 
                      label="Section Image" 
                      value={section.image} 
                      onChange={(url) => updateSection(idx, "image", url)}
                    />
                  </div>
                </div>
              </div>
            ))}
            {(!formData.sections || formData.sections.length === 0) && (
              <p className="text-[#4A1D11]/50 text-sm text-center py-4 mb-4">No sections added yet.</p>
            )}
            
            <div className="flex justify-center border-t border-[#4A1D11]/15 pt-6 mt-2">
              <AdminBtn onClick={addSection} variant="outline" className="text-[12px] px-8 py-3 w-full max-w-sm flex items-center justify-center gap-2">
                <FiPlus size={14} /> Add New Section
              </AdminBtn>
            </div>
          </AdminCard>

          <AdminCard title="Final Closing Text">
            <AdminField label="Closing Statement (Italic text at bottom)">
              <AdminTextarea
                value={formData.finalText}
                onChange={(e) => setFormData({ ...formData, finalText: e.target.value })}
                placeholder='"We do not design for a season..."'
                rows={3}
              />
            </AdminField>
          </AdminCard>
        </div>
      )}
    </div>
  );
}

AdminReadInto.getLayout = function getLayout(page) {
  return (
    <RequireAdmin>
      <AdminLayout>{page}</AdminLayout>
    </RequireAdmin>
  );
};
