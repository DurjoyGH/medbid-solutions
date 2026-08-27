import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { AdminPageHeader, AdminCard, AdminBtn, AdminField, SectionTitle, AdminLoading } from "@/components/admin/AdminShared";
import { FiUpload, FiDownload, FiCheckCircle, FiXCircle } from "react-icons/fi";

export default function Bulk() {
  const [isLoading, setIsLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [collections, setCollections] = useState([]);
  const [categoryId, setCategoryId] = useState("");
  const [collectionId, setCollectionId] = useState("");
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [result, setResult] = useState(null);
  const resultRef = useRef(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/categories").then((r) => r.json()).then(setCategories),
      fetch("/api/admin/collections").then((r) => r.json()).then(setCollections)
    ]).finally(() => setIsLoading(false));
  }, []);

  const filteredCollections = collections.filter((c) => c.category?._id === categoryId);

  const downloadTemplate = () => {
    const headers = "name,sku,type,price,salePrice,description,shortDescription,materials,colors,sizes,care,specifications\n";
    const example = "Essential Half Sleeve Tee,64-4-P02,Half Sleeve T-shirt,2200,1800,Combed cotton tee,Combed cotton tee,100% cotton,natural|black|navy,Small|Medium|Large,Machine wash cold|Do not bleach,Regular fit|Pre-shrunk\n";
    const blob = new Blob([headers + example], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "product-bulk-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

 const handleUpload = async () => {
    if (!categoryId) return toast.error("Please select a category first.");
    if (!file) return toast.error("Please choose a CSV file.");

    const fd = new FormData();
    fd.append("category", categoryId);
    if (collectionId) fd.append("collection", collectionId);
    fd.append("file", file);

    setUploading(true);
    setUploadProgress(0);
    setResult(null);

    try {
      const data = await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", "/api/admin/products/bulk-upload");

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

      setResult(data);
      if (data.failCount > 0) {
        toast.error(`${data.successCount} added, ${data.failCount} failed.`);
      } else {
        toast.success(`${data.successCount} products added successfully.`);
      }
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  if (isLoading) return <AdminLoading />;

  return (
    
        <div className="mx-auto max-w-3xl space-y-6">
          <AdminPageHeader title="Bulk Upload" subtitle="Add multiple products at once via CSV" />

          <AdminCard>
            <SectionTitle>1. Select Where Products Will Go</SectionTitle>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <AdminField label="Category" required>
                <select
                  value={categoryId}
                  onChange={(e) => { setCategoryId(e.target.value); setCollectionId(""); }}
                  className="w-full border border-[#4A1D11]/20 bg-white px-3 py-2 text-[13px] text-[#4A1D11] focus:outline-none"
                >
                  <option value="">Select category</option>
                  {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </AdminField>
              <AdminField label="Collection (optional)">
                <select
                  value={collectionId}
                  onChange={(e) => setCollectionId(e.target.value)}
                  disabled={!categoryId}
                  className="w-full border border-[#4A1D11]/20 bg-white px-3 py-2 text-[13px] text-[#4A1D11] focus:outline-none disabled:opacity-50"
                >
                  <option value="">No collection</option>
                  {filteredCollections.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </AdminField>
            </div>
            {categoryId && (
              <p className="mt-3 bg-emerald-50 border border-emerald-200 px-3 py-2 text-[12px] text-emerald-700">
                Products will be added to: <strong>{categories.find((c) => c._id === categoryId)?.name}</strong>
                {collectionId && <> → <strong>{filteredCollections.find((c) => c._id === collectionId)?.name}</strong></>}
              </p>
            )}
          </AdminCard>

          <AdminCard>
            <SectionTitle>2. Download CSV Template</SectionTitle>
            <p className="text-[12px] text-[#4A1D11]/60 mb-3">
              Columns: name, sku, type, price, salePrice, description, shortDescription, materials, colors, sizes, care, specifications.
              For colors, sizes, care and specifications, separate multiple values with a pipe ( | ).
            </p>
            <AdminBtn variant="ghost" onClick={downloadTemplate}><FiDownload size={13} /> Download Template</AdminBtn>
          </AdminCard>

          <AdminCard>
            <SectionTitle>3. Upload CSV File</SectionTitle>
            <label className="flex flex-col items-center justify-center gap-2 border border-dashed border-[#4A1D11]/30 hover:border-[#4A1D11] py-10 cursor-pointer text-[#4A1D11]/60 hover:text-[#4A1D11] transition">
              <FiUpload size={22} />
              <span className="text-[11px] uppercase tracking-[0.15em]">{file ? file.name : "Click to select CSV file"}</span>
              <input type="file" accept=".csv" className="hidden" onChange={(e) => setFile(e.target.files[0])} />
            </label>
            <div className="mt-5">
              {uploading && (
                <div className="mb-4">
                  <div className="flex justify-between text-[11px] text-[#4A1D11]/60 mb-1.5">
                    <span>Uploading CSV…</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#4A1D11]/10 overflow-hidden">
                    <div
                      className="h-full bg-[#4A1D11] transition-all duration-150"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}
              <div className="flex justify-end">
                <AdminBtn onClick={handleUpload} disabled={uploading}>{uploading ? "Uploading…" : "Start Upload"}</AdminBtn>
              </div>
            </div>
          </AdminCard>

          {result && (
             <div ref={resultRef}>
            <AdminCard>
              <SectionTitle>Result</SectionTitle>
              <div className="flex gap-6 mb-4">
                <p className="flex items-center gap-2 text-emerald-600 text-[13px]"><FiCheckCircle /> {result.successCount} added as Draft</p>
                <p className="flex items-center gap-2 text-red-500 text-[13px]"><FiXCircle /> {result.failCount} failed</p>
              </div>
              {result.errors.length > 0 && (
                <div className="max-h-56 overflow-y-auto border border-[#4A1D11]/10 divide-y divide-[#4A1D11]/8">
                  {result.errors.map((e, i) => (
                    <div key={i} className="px-3 py-2 text-[11px] text-[#4A1D11]/70">Row {e.row}: {e.reason}</div>
                  ))}
                </div>
              )}
              <p className="mt-4 text-[11px] text-[#4A1D11]/50">
                Uploaded products are saved as Draft. Add images and set them Active from the Products page so they appear on the live site.
              </p>
            </AdminCard>
              </div>
          )}
        </div>
      
  );
}

import AdminLayout from "@/components/admin/AdminLayout";
import RequireAdmin from "@/components/admin/RequireAdmin";

Bulk.getLayout = function getLayout(page) {
  return (
    <RequireAdmin>
      <AdminLayout>{page}</AdminLayout>
    </RequireAdmin>
  );
};
