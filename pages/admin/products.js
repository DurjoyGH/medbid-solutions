import { useState, useEffect } from "react";
import { AdminPageHeader,
  AdminCard,
  AdminBtn,
  AdminSearch,
  AdminTable,
  Td,
  StatusBadge,
  SectionTitle,
  AdminField,
  AdminInput,
  AdminTextarea,
  AdminSelect,
  EmptyState, AdminLoading } from "@/components/admin/AdminShared";
import { FiPlus, FiEdit2, FiTrash2, FiX, FiImage, FiVideo, FiUpload, FiEye } from "react-icons/fi";
import { toast } from "sonner";
import useConfirm from "@/hooks/useConfirm";
import { colornames as colorNameList } from "color-name-list";
import Fuse from "fuse.js";

const fuse = new Fuse(colorNameList, {
  keys: ["name"],
  threshold: 0.3
});

const SIZES = ["Small", "Medium", "Large", "Extra Large"];
const CATEGORIES = ["Topwear", "Bottomwear", "Outer Layers"];
const TYPES = ["Half Sleeve T-shirt", "Full Sleeve T-shirt", "Polo T-shirt", "Shirt", "Panjabi", "Hoodie", "Jacket", "Sweatshirt", "Comfy Trouser", "Sports Trouser", "Jeans", "Joggers", "Cargo Pants", "Chino Pants", "Shorts", "Pajama", "Face Mask", "Underwear", "Socks", "Wallet", "Cap", "Belt", "Formal Trouser", "Trouser"];
const COLLECTIONS = ["SS26 Collection", "Core Essentials", "Autumn Archive", "Limited Drop", "Resort Edit"];

// const initialProducts = [
//   {
//     id: 1, name: "Essential Half Sleeve Tee", slug: "essential-half-sleeve-tee", sku: "64-4-P01",
//     category: "Topwear", type: "Half Sleeve T-shirt", collection: "Core Essentials",
//     price: 2200, salePrice: 1800, stock: "in-stock", status: "Active",
//     colors: ["natural", "black", "navy"], sizes: ["Small", "Medium", "Large", "Extra Large"],
//     description: "Combed cotton crew-neck tee cut for an easy, everyday fit.",
//     shortDescription: "Combed cotton crew-neck tee cut for an easy, everyday fit.",
//     materials: "Cut from carefully sourced cotton...",
//     care: "Machine wash cold with like colors\nDo not bleach",
//     specifications: "Regular fit\nPre-shrunk fabric",
//     sizeGuideNote: "Our topwear is cut to a true, regular fit.",
//     estimatedDelivery: "Estimated delivery in 3–5 business days",
//     shippingNotice: "Free shipping within Dhaka on orders over ৳5,000.",
//     images: ["/texture-and-form-1.JPG", "/texture-and-form-2.JPG"],
//     isNew: true, isBestSeller: true,
//   }
// ];

const emptyForm = {
  name: "", slug: "", sku: "", category: "Topwear", type: "Half Sleeve T-shirt", collection: "Core Essentials",
  price: "", salePrice: "", description: "", shortDescription: "", materials: "", care: "",
  specifications: "", 
  sizeGuide: { headers: ["Size", "Chest (cm)", "Shoulder (cm)", "Length (cm)"], rows: [["", "", "", ""]], tips: "" },
  estimatedDelivery: "", shippingNotice: "", returnPolicy: "No return is possible after purchasing the product.",
  status: "Active", stock: "in-stock", colors: [], sizes: [], images: [], isNew: false, isBestSeller: false,
};

export default function ProductsPage() {
  const { confirmDelete, ConfirmModal } = useConfirm();
  const [isLoading, setIsLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [categories, setCategories] = useState([]);
  const [collections, setCollections] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [viewingProduct, setViewingProduct] = useState(null);
  const [productStats, setProductStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(false);
  
  const [colorInput, setColorInput] = useState("");
  const [colorSuggestions, setColorSuggestions] = useState([]);

  const filtered = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || p.status === filterStatus;
    return matchSearch && matchStatus;
  });

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/products").then((r) => r.json()).then(setProducts),
      fetch("/api/admin/categories").then((r) => r.json()).then(setCategories),
      fetch("/api/admin/collections").then((r) => r.json()).then(setCollections)
    ]).finally(() => setIsLoading(false));
  }, []);

  const openView = async (p) => {
    setViewingProduct(p);
    setLoadingStats(true);
    try {
      const res = await fetch(`/api/admin/products/stats?productId=${p._id}`);
      const data = await res.json();
      setProductStats(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingStats(false);
    }
  };

  const openNew = () => { setForm(emptyForm); setEditingId(null); setShowForm(true); };
  const openEdit = (p) => {
  setForm({
    ...p,
    category: p.category?._id || p.category,
    collection: p.collection?._id || p.collection,
    price: String(p.price),
    salePrice: p.salePrice ? String(p.salePrice) : "",
    sizes: (p.sizes || []).map(s => typeof s === 'string' ? { size: s, quantity: 0 } : s),
    care: Array.isArray(p.care) ? p.care.join("\n") : p.care || "",
    specifications: Array.isArray(p.specifications) ? p.specifications.join("\n") : p.specifications || "",
    sizeGuide: (p.sizeGuide && p.sizeGuide.headers && p.sizeGuide.headers.length > 0) ? p.sizeGuide : { headers: ["Size", "Chest (cm)", "Shoulder (cm)", "Length (cm)"], rows: [["", "", "", ""]], tips: "" }
  });
  setEditingId(p._id);
  setShowForm(true);
};
 

  const handleDelete = (id) => {
    confirmDelete(async () => {
      const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
      if (res.ok) setProducts((prev) => prev.filter((p) => p._id !== id));
      toast.success("Product deleted.");
    });
  };

  const handleSave = async () => {
  if (!form.name || !form.sku || !form.category || !form.price) return toast.error("Name, SKU, Category, and Price are required.");

  setIsSaving(true);
  const payload = {
    ...form,
    price: Number(form.price),
    salePrice: form.salePrice ? Number(form.salePrice) : null,
    sizes: form.sizes.map(s => typeof s === 'string' ? { size: s, quantity: 0 } : s),
    care: typeof form.care === "string" ? form.care.split("\n").filter(Boolean) : form.care,
    specifications: typeof form.specifications === "string" ? form.specifications.split("\n").filter(Boolean) : form.specifications,
  };

  try {
    const res = await fetch(editingId ? `/api/admin/products/${editingId}` : "/api/admin/products", {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Save failed.");

    setProducts((prev) => editingId ? prev.map((p) => (p._id === editingId ? data : p)) : [data, ...prev]);
    setShowForm(false);
    toast.success(`Product ${editingId ? "updated" : "created"} successfully.`);
  } catch (err) {
    alert(err.message);
  } finally {
    setIsSaving(false);
  }
};

 const handleImageUpload = async (e) => {
  const files = Array.from(e.target.files);
  if (form.images.length + files.length > 10) {
    toast.error("You can upload a maximum of 10 images.");
    return;
  }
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

    setForm((prev) => ({ ...prev, images: [...prev.images, ...data.urls] }));
    toast.success(`${data.urls.length} image${data.urls.length > 1 ? "s" : ""} uploaded.`);
  } catch (err) {
    toast.error(err.message);
  } finally {
    setUploading(false);
    setUploadProgress(0);
  }
};

  const removeImage = async (indexToRemove) => {
  const imageUrl = form.images[indexToRemove];
  setForm((prev) => ({ ...prev, images: prev.images.filter((_, idx) => idx !== indexToRemove) }));

  // fire-and-forget cloudinary cleanup, don't block UI
  fetch("/api/admin/upload/delete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ imageUrl }),
  }).catch(() => {});
};

  const toggleArrayItem = (field, item) => {
    setForm(prev => {
      const current = prev[field] || [];
      if (current.includes(item)) return { ...prev, [field]: current.filter(x => x !== item) };
      return { ...prev, [field]: [...current, item] };
    });
  };

  const handleColorInputChange = (e) => {
    const val = e.target.value;
    setColorInput(val);
    if (val.trim().length > 1) {
      const results = fuse.search(val).map(res => res.item).slice(0, 5);
      setColorSuggestions(results);
    } else {
      setColorSuggestions([]);
    }
  };

  const handleAddColor = (colorItem) => {
    const colorName = colorItem.name;
    setForm(prev => {
      const current = prev.colors || [];
      if (!current.includes(colorName)) {
        return { ...prev, colors: [...current, colorName] };
      }
      return prev;
    });
    setColorInput("");
    setColorSuggestions([]);
  };

  const handleRemoveColor = (colorName) => {
    setForm(prev => ({
      ...prev,
      colors: (prev.colors || []).filter(c => c !== colorName)
    }));
  };

  const getHex = (name) => {
    const c = colorNameList.find(item => item.name === name);
    return c ? c.hex : '#cccccc';
  };

  const toggleSize = (s) => {
    setForm(prev => {
      const currentSizes = prev.sizes || [];
      const exists = currentSizes.find(x => (x.size || x) === s);
      if (exists) {
        return { ...prev, sizes: currentSizes.filter(x => (x.size || x) !== s) };
      } else {
        return { ...prev, sizes: [...currentSizes, { size: s, quantity: 0 }] };
      }
    });
  };

  const updateSizeQuantity = (s, qty) => {
    setForm(prev => ({
      ...prev,
      sizes: (prev.sizes || []).map(x => (x.size || x) === s ? { size: s, quantity: parseInt(qty) || 0 } : x)
    }));
  };

  const addSgRow = () => setForm(f => ({ ...f, sizeGuide: { ...f.sizeGuide, rows: [...f.sizeGuide.rows, f.sizeGuide.headers.map(() => "")] } }));
  const removeSgRow = (i) => setForm(f => ({ ...f, sizeGuide: { ...f.sizeGuide, rows: f.sizeGuide.rows.filter((_, idx) => idx !== i) } }));
  const addSgColumn = () => setForm(f => ({ ...f, sizeGuide: { ...f.sizeGuide, headers: [...f.sizeGuide.headers, ""], rows: f.sizeGuide.rows.map(r => [...r, ""]) } }));
  const removeSgColumn = (i) => setForm(f => ({ ...f, sizeGuide: { ...f.sizeGuide, headers: f.sizeGuide.headers.filter((_, idx) => idx !== i), rows: f.sizeGuide.rows.map(r => r.filter((_, idx) => idx !== i)) } }));
  const updateSgCell = (ri, ci, val) => setForm(f => ({ ...f, sizeGuide: { ...f.sizeGuide, rows: f.sizeGuide.rows.map((r, ri2) => ri2 === ri ? r.map((c, ci2) => ci2 === ci ? val : c) : r) } }));
  const updateSgHeader = (ci, val) => setForm(f => ({ ...f, sizeGuide: { ...f.sizeGuide, headers: f.sizeGuide.headers.map((h, i) => i === ci ? val : h) } }));

  if (isLoading) return <AdminLoading />;

  return (
    
        <div className="mx-auto max-w-7xl space-y-6">
          <AdminPageHeader
            title="Products"
            subtitle={`${products.length} products total`}
            action={<AdminBtn onClick={openNew}><FiPlus size={13} /> Add Product</AdminBtn>}
          />

          <AdminCard className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex-1">
              <AdminSearch value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or SKU…" />
            </div>
            <AdminSelect
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="sm:w-44"
              options={[
                { value: "all", label: "All Statuses" },
                { value: "Active", label: "Active" },
                { value: "Coming Soon", label: "Coming Soon" },
                { value: "Sold Out", label: "Sold Out" },
                { value: "Draft", label: "Draft" },
              ]}
            />
          </AdminCard>

          <AdminCard className="p-0 overflow-hidden">
            {filtered.length === 0 ? (
              <EmptyState message="No products match your filters." />
            ) : (
              <AdminTable headers={["Product", "SKU", "Category", "Price", "Qty", "Stock", "Status", ""]}>
                {filtered.map((p) => (
                  <tr key={p._id} className="hover:bg-[#4A1D11]/2 transition">
                    <Td>
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 shrink-0 border border-[#4A1D11]/10 bg-[#ECE5DB] overflow-hidden">
                          {p.images && p.images.length > 0 ? (
                            <img src={p.images[0]} alt={p.name} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center">
                              <FiImage size={14} className="text-[#4A1D11]/25" />
                            </div>
                          )}
                        </div>
                        <span className="font-medium text-[#4A1D11]">{p.name}</span>
                      </div>
                    </Td>
                    <Td><span className="font-mono text-[11px]">{p.sku}</span></Td>
                    <Td>{p.category?.name || "—"}</Td>
                    <Td>৳{p.price.toLocaleString()}</Td>
                    <Td>{p.sizes ? p.sizes.reduce((acc, s) => acc + (s.quantity || 0), 0) : 0}</Td>
                    <Td>
                      <span className={p.stock === 'out-of-stock' ? "text-red-500" : p.stock === 'low-stock' ? "text-amber-600" : "text-emerald-600"}>
                        {p.stock === 'in-stock' ? 'In Stock' : p.stock === 'low-stock' ? 'Low Stock' : 'Out of Stock'}
                      </span>
                    </Td>
                    <Td><StatusBadge status={p.status} /></Td>
                    <Td>
                      <div className="flex items-center gap-2">
                        <button onClick={() => openView(p)} className="text-[#4A1D11]/50 transition hover:text-[#4A1D11]"><FiEye size={14} /></button>
                        <button onClick={() => openEdit(p)} className="text-[#4A1D11]/50 transition hover:text-[#4A1D11]"><FiEdit2 size={14} /></button>
                        <button onClick={() => handleDelete(p._id)} className="text-[#4A1D11]/50 transition hover:text-red-600"><FiTrash2 size={14} /></button>
                      </div>
                    </Td>
                  </tr>
                ))}
              </AdminTable>
            )}
          </AdminCard>

          {/* Form Modal */}
          {showForm && (
            <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#4A1D11]/30 backdrop-blur-sm p-4 pt-10">
              <div className="w-full max-w-4xl bg-white mb-20 shadow-xl">
                <div className="flex items-center justify-between border-b border-[#4A1D11]/15 bg-white px-6 py-4">
                  <h3 className="text-[10px] uppercase tracking-[0.22em] text-[#4A1D11] font-bold">
                    {editingId ? "Edit Product" : "Add New Product"}
                  </h3>
                  <button onClick={() => setShowForm(false)} className="text-[#4A1D11]/50 transition hover:text-[#4A1D11]"><FiX size={18} /></button>
                </div>

                <div className="space-y-8 p-6 lg:p-8">
                  {/* Basic Info */}
                  <div>
                    <SectionTitle>Basic Information</SectionTitle>
                    <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
                      <AdminField label="Product Name" required>
                        <AdminInput 
                          value={form.name} 
                          onChange={(e) => {
                            const val = e.target.value;
                            setForm({ ...form, name: val, slug: val.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "") });
                          }} 
                          placeholder="e.g. Raw Denim Trousers" 
                        />
                      </AdminField>
                      <AdminField label="Auto-generated Slug">
                        <div className="bg-[#ECE5DB]/30 border border-[#4A1D11]/10 px-3 py-2 text-[13px] text-[#4A1D11]/60 font-mono h-[38px] flex items-center overflow-hidden whitespace-nowrap">
                          {form.slug || "auto-generated-slug"}
                        </div>
                      </AdminField>
                      <AdminField label="SKU" required>
                        <AdminInput value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} placeholder="e.g. 64-4-P01" />
                      </AdminField>
                      <AdminField label="Price (৳)" required>
                        <AdminInput type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="4200" />
                      </AdminField>
                      <AdminField label="Sale Price (৳)">
                        <AdminInput type="number" value={form.salePrice} onChange={(e) => setForm({ ...form, salePrice: e.target.value })} placeholder="Leave blank if no sale" />
                      </AdminField>
                      <AdminField label="Status">
                        <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full border border-[#4A1D11]/20 bg-white px-3 py-2 text-[13px] text-[#4A1D11] focus:outline-none">
                          <option value="Active">Active</option>
                          <option value="Draft">Draft</option>
                          {form.status === "Coming Soon" && <option value="Coming Soon" disabled>Coming Soon</option>}
                          {form.status === "Sold Out" && <option value="Sold Out" disabled>Sold Out</option>}
                        </select>
                      </AdminField>
                      <AdminField label="Stock Status">
                        <select value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="w-full border border-[#4A1D11]/20 bg-white px-3 py-2 text-[13px] text-[#4A1D11] focus:outline-none">
                          <option value="in-stock">In Stock</option>
                          <option value="low-stock">Low Stock</option>
                          <option value="out-of-stock">Out of Stock</option>
                        </select>
                      </AdminField>
                    </div>

                    <div className="mt-4 flex gap-4">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={form.isNew} onChange={(e) => setForm({ ...form, isNew: e.target.checked })} className="accent-[#4A1D11]" />
                        <span className="text-[11px] uppercase tracking-[0.1em] text-[#4A1D11]">New Arrival</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={form.isBestSeller} onChange={(e) => setForm({ ...form, isBestSeller: e.target.checked })} className="accent-[#4A1D11]" />
                        <span className="text-[11px] uppercase tracking-[0.1em] text-[#4A1D11]">Best Seller</span>
                      </label>
                    </div>
                  </div>

                  {/* Taxonomy */}
                  <div>
                    <SectionTitle>Taxonomy</SectionTitle>
                    <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-3">
                     <AdminField label="Category" required>
                      <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value, collection: "" })} className="w-full border border-[#4A1D11]/20 bg-white px-3 py-2 text-[13px] text-[#4A1D11] focus:outline-none">
                        <option value="">Select category</option>
                        {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                      </select>
                    </AdminField>
                    <AdminField label="Product Type" required>
                      <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full border border-[#4A1D11]/20 bg-white px-3 py-2 text-[13px] text-[#4A1D11] focus:outline-none">
                        {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </AdminField>
                    <AdminField label="Collection">
                      <select value={form.collection} onChange={(e) => setForm({ ...form, collection: e.target.value })} className="w-full border border-[#4A1D11]/20 bg-white px-3 py-2 text-[13px] text-[#4A1D11] focus:outline-none">
                        <option value="">No collection</option>
                        {collections.filter((c) => c.categories?.some(cat => (cat._id || cat) === form.category)).map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                      </select>
                    </AdminField>
                    </div>
                  </div>

                  {/* Variants */}
                  <div>
                    <SectionTitle>Variants (Colors & Sizes)</SectionTitle>
                    <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2">
                      <AdminField label="Available Colors">
                        <div className="flex flex-col gap-3">
                          <div className="relative">
                            <AdminInput 
                              value={colorInput} 
                              onChange={handleColorInputChange} 
                              placeholder="Type a color (e.g. Baby Blue)..." 
                            />
                            {colorSuggestions.length > 0 && (
                              <div className="absolute top-full left-0 z-50 w-full mt-1 bg-white border border-[#4A1D11]/20 shadow-lg">
                                {colorSuggestions.map(item => (
                                  <div 
                                    key={item.hex + item.name} 
                                    onClick={() => handleAddColor(item)}
                                    className="flex items-center gap-3 px-3 py-2 cursor-pointer hover:bg-[#4A1D11]/5"
                                  >
                                    <div className="w-4 h-4 rounded-full border border-black/10" style={{ backgroundColor: item.hex }} />
                                    <span className="text-[12px] text-[#4A1D11]">{item.name}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {form.colors?.map((cName) => {
                              const hex = getHex(cName);
                              return (
                                <div key={cName} className="flex items-center gap-2 border border-[#4A1D11]/20 px-2 py-1 pr-1 bg-[#ECE5DB]/30 rounded">
                                  <div className="w-3 h-3 rounded-full border border-black/10" style={{ backgroundColor: hex }} />
                                  <span className="text-[11px] uppercase tracking-[0.05em] text-[#4A1D11]">{cName}</span>
                                  <button type="button" onClick={() => handleRemoveColor(cName)} className="text-[#4A1D11]/50 hover:text-red-500 ml-1">
                                    <FiX size={12} />
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </AdminField>
                      <AdminField label="Available Sizes & Quantities">
                        <div className="flex flex-col gap-3">
                          <div className="flex flex-wrap gap-2">
                            {SIZES.map((s) => {
                              const isSelected = form.sizes?.some(x => (x.size || x) === s);
                              return (
                                <button
                                  key={s}
                                  type="button"
                                  onClick={() => toggleSize(s)}
                                  className={`border px-3 py-1 text-[11px] uppercase tracking-[0.1em] transition ${
                                    isSelected ? "bg-[#4A1D11] text-white border-[#4A1D11]" : "border-[#4A1D11]/20 text-[#4A1D11]/70 hover:border-[#4A1D11]"
                                  }`}
                                >
                                  {s}
                                </button>
                              );
                            })}
                          </div>
                          {form.sizes?.length > 0 && (
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-2">
                              {form.sizes.map((obj, i) => {
                                const sizeName = obj.size || obj;
                                const qty = obj.quantity !== undefined ? obj.quantity : 0;
                                return (
                                  <div key={i} className="flex items-center gap-2 border border-[#4A1D11]/15 px-3 py-2 bg-white">
                                    <span className="text-[11px] uppercase tracking-[0.1em] text-[#4A1D11] font-semibold w-12">{sizeName}</span>
                                    <input
                                      type="number"
                                      value={qty}
                                      onChange={(e) => updateSizeQuantity(sizeName, e.target.value)}
                                      className="w-full text-[13px] text-[#4A1D11] focus:outline-none"
                                      placeholder="Qty"
                                      min="0"
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </AdminField>
                    </div>
                  </div>

                  {/* Details */}
                  <div>
                    <SectionTitle>Product Details</SectionTitle>
                    <div className="mt-4 space-y-4">
                      <AdminField label="Short Description">
                        <AdminTextarea value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} rows={2} placeholder="Brief summary for product cards..." />
                      </AdminField>
                      <AdminField label="Full Description">
                        <AdminTextarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} placeholder="Full product description..." />
                      </AdminField>
                      <AdminField label="Materials">
                        <AdminTextarea value={form.materials} onChange={(e) => setForm({ ...form, materials: e.target.value })} rows={2} placeholder="Material composition..." />
                      </AdminField>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <AdminField label="Specifications (One per line)">
                          <AdminTextarea value={form.specifications} onChange={(e) => setForm({ ...form, specifications: e.target.value })} rows={3} placeholder="Regular fit\nPre-shrunk fabric" />
                        </AdminField>
                        <AdminField label="Care Instructions (One per line)">
                          <AdminTextarea value={form.care} onChange={(e) => setForm({ ...form, care: e.target.value })} rows={3} placeholder="Machine wash cold\nDo not bleach" />
                        </AdminField>
                      </div>
                    </div>
                  </div>

                  {/* Size Guide Table */}
                  <div>
                    <SectionTitle>Product Specific Size Guide</SectionTitle>
                    <div className="mt-4 border border-[#4A1D11]/15 bg-white p-4">
                      <div className="overflow-x-auto pb-4 theme-scrollbar">
                        <div className="min-w-max space-y-2">
                          {/* Headers */}
                          <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${form.sizeGuide?.headers?.length || 0}, minmax(140px, 1fr)) 32px` }}>
                            {form.sizeGuide?.headers?.map((h, ci) => (
                              <div key={ci} className="flex flex-col gap-1">
                                <AdminInput value={h} onChange={(e) => updateSgHeader(ci, e.target.value)} placeholder={`Column ${ci + 1}`} className="text-[11px]" />
                                {form.sizeGuide?.headers?.length > 1 && (
                                  <button type="button" onClick={() => removeSgColumn(ci)} className="text-[10px] text-red-500 hover:underline self-end">
                                    Remove
                                  </button>
                                )}
                              </div>
                            ))}
                            <div />
                          </div>

                          {/* Rows */}
                          <div className="space-y-2">
                            {form.sizeGuide?.rows?.map((row, ri) => (
                              <div key={ri} className="grid gap-2 items-center" style={{ gridTemplateColumns: `repeat(${form.sizeGuide?.headers?.length || 0}, minmax(140px, 1fr)) 32px` }}>
                                {row.map((cell, ci) => (
                                  <AdminInput key={ci} value={cell} onChange={(e) => updateSgCell(ri, ci, e.target.value)} placeholder="—" className="text-[12px]" />
                                ))}
                                <button type="button" onClick={() => removeSgRow(ri)} className="flex items-center justify-center text-[#4A1D11]/40 hover:text-red-500">
                                  <FiX size={14} />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-4 mt-2 mb-4">
                        <AdminBtn type="button" variant="ghost" onClick={addSgRow}><FiPlus size={12} /> Add Row</AdminBtn>
                        <AdminBtn type="button" variant="ghost" onClick={addSgColumn}><FiPlus size={12} /> Add Column</AdminBtn>
                      </div>

                      <AdminField label="Fit Tip">
                        <AdminTextarea value={form.sizeGuide?.tips || ""} onChange={(e) => setForm({ ...form, sizeGuide: { ...form.sizeGuide, tips: e.target.value } })} rows={2} placeholder="e.g. Add 2–4 cm for a relaxed fit…" />
                      </AdminField>
                    </div>
                  </div>

                  {/* Shipping & Extras */}
                  <div>
                    <SectionTitle>Shipping & Extras</SectionTitle>
                    <div className="mt-4 space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <AdminField label="Estimated Delivery">
                          <AdminInput value={form.estimatedDelivery} onChange={(e) => setForm({ ...form, estimatedDelivery: e.target.value })} placeholder="e.g. Estimated delivery in 3–5 business days" />
                        </AdminField>
                        <AdminField label="Shipping Notice">
                          <AdminInput value={form.shippingNotice} onChange={(e) => setForm({ ...form, shippingNotice: e.target.value })} placeholder="e.g. Free shipping within Dhaka on orders over ৳5,000." />
                        </AdminField>
                      </div>
                      <AdminField label="Return Policy">
                        <AdminInput value={form.returnPolicy} onChange={(e) => setForm({ ...form, returnPolicy: e.target.value })} placeholder="e.g. No return is possible after purchasing the product." />
                      </AdminField>
                    </div>
                  </div>

                  {/* Media (Multiple Images up to 10) */}
                  <div>
                    <div className="flex items-center justify-between">
                      <SectionTitle>Media (Max 10 images)</SectionTitle>
                      <span className="text-[11px] text-[#4A1D11]/50">{form.images?.length || 0} / 10</span>
                    </div>
                    
                    <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                      {form.images?.map((img, idx) => (
                        <div key={idx} className="relative aspect-[3/4] border border-[#4A1D11]/15 bg-[#ECE5DB] group">
                          <img src={img} alt={`Product ${idx}`} className="h-full w-full object-cover" />
                          <div className="absolute inset-0 bg-[#4A1D11]/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                            <button type="button" onClick={() => removeImage(idx)} className="bg-white text-red-600 p-2 rounded-full hover:bg-red-50 transition">
                              <FiTrash2 size={16} />
                            </button>
                            <span className="text-[9px] uppercase text-white font-medium">Remove</span>
                          </div>
                          {idx === 0 && (
                            <span className="absolute top-2 left-2 bg-[#4A1D11] text-white text-[9px] uppercase px-2 py-0.5 tracking-wider">Cover</span>
                          )}
                        </div>
                      ))}
                      
                      {(!form.images || form.images.length < 10) && (
                        <label className={`relative aspect-[3/4] border border-dashed border-[#4A1D11]/30 hover:border-[#4A1D11] hover:bg-[#4A1D11]/5 transition cursor-pointer flex flex-col items-center justify-center gap-2 text-[#4A1D11]/50 hover:text-[#4A1D11] ${uploading ? "opacity-70 pointer-events-none" : ""}`}>
                        {uploading ? (
                          <>
                            <span className="text-[10px] uppercase font-medium tracking-wide">{uploadProgress}%</span>
                            <div className="w-3/4 h-1 bg-[#4A1D11]/15 overflow-hidden">
                              <div
                                className="h-full bg-[#4A1D11] transition-all duration-150"
                                style={{ width: `${uploadProgress}%` }}
                              />
                            </div>
                          </>
                        ) : (
                          <>
                            <FiUpload size={24} />
                            <span className="text-[10px] uppercase font-medium tracking-wide">Upload Image</span>
                          </>
                        )}
                        <input type="file" multiple accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploading} />
                        </label>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="bg-white border-t border-[#4A1D11]/15 py-4 flex justify-end gap-3 -mx-6 px-6 lg:-mx-8 lg:px-8 mt-8">
                    <AdminBtn variant="ghost" onClick={() => setShowForm(false)} disabled={isSaving}>Cancel</AdminBtn>
                    <AdminBtn onClick={handleSave} disabled={isSaving}>
                      {isSaving ? "Saving..." : (editingId ? "Save Changes" : "Create Product")}
                    </AdminBtn>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Details Drawer */}
          {viewingProduct && (
            <div className="fixed inset-0 z-50 flex justify-end bg-[#4A1D11]/20 backdrop-blur-sm">
              <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl overflow-y-auto">
                <div className="flex items-center justify-between border-b border-[#4A1D11]/15 px-6 py-4">
                  <div>
                    <h3 className="text-[10px] uppercase tracking-[0.22em] text-[#4A1D11]">Inventory Details</h3>
                    <p className="font-mono text-sm font-bold text-[#4A1D11]">{viewingProduct.sku}</p>
                  </div>
                  <button onClick={() => { setViewingProduct(null); setProductStats(null); }} className="text-[#4A1D11]/50 hover:text-[#4A1D11]"><FiX size={20} /></button>
                </div>

                <div className="flex-1 p-6 space-y-6">
                  {/* Basic Info */}
                  <div className="flex gap-4 items-start">
                    <div className="h-20 w-16 shrink-0 bg-[#ECE5DB] border border-[#4A1D11]/10 overflow-hidden">
                      {viewingProduct.images && viewingProduct.images.length > 0 ? (
                        <img src={viewingProduct.images[0]} className="h-full w-full object-cover" />
                      ) : <FiImage className="m-auto h-full text-[#4A1D11]/25" />}
                    </div>
                    <div>
                      <h4 className="text-base font-['PP_New_Editorial'] text-[#4A1D11]">{viewingProduct.name}</h4>
                      <p className="text-[11px] text-[#4A1D11]/60 uppercase tracking-widest mt-1">{viewingProduct.category?.name || viewingProduct.category}</p>
                    </div>
                  </div>

                  {loadingStats ? (
                    <div className="py-10 text-center text-[11px] uppercase tracking-widest text-[#4A1D11]/50">Loading stats...</div>
                  ) : productStats ? (
                    <>
                      {/* Overall Stats */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="border border-[#4A1D11]/15 p-4 text-center">
                          <p className="text-[10px] uppercase tracking-[0.15em] text-[#4A1D11]/60">Total Added</p>
                          <p className="mt-1 text-2xl font-['PP_New_Editorial'] text-[#4A1D11]">{productStats.totalAdded}</p>
                        </div>
                        <div className="border border-[#4A1D11]/15 p-4 text-center">
                          <p className="text-[10px] uppercase tracking-[0.15em] text-[#4A1D11]/60">Total Sold</p>
                          <p className="mt-1 text-2xl font-['PP_New_Editorial'] text-[#4A1D11]">{productStats.totalSold}</p>
                        </div>
                        <div className="border border-[#4A1D11]/15 p-4 text-center">
                          <p className="text-[10px] uppercase tracking-[0.15em] text-[#4A1D11]/60">Current Stock</p>
                          <p className="mt-1 text-2xl font-['PP_New_Editorial'] text-[#4A1D11]">{productStats.currentStock}</p>
                        </div>
                        <div className="border border-[#4A1D11]/15 p-4 text-center">
                          <p className="text-[10px] uppercase tracking-[0.15em] text-[#4A1D11]/60">Revenue Gen.</p>
                          <p className="mt-1 text-xl font-medium text-[#4A1D11]">৳{productStats.totalRevenue.toLocaleString()}</p>
                        </div>
                      </div>

                      {/* Per Size Stats */}
                      <div className="border border-[#4A1D11]/15">
                        <div className="bg-[#4A1D11]/5 px-4 py-2 border-b border-[#4A1D11]/15">
                          <p className="text-[10px] uppercase tracking-[0.2em] text-[#4A1D11]">Size Breakdown</p>
                        </div>
                        <div className="p-4 space-y-3">
                          {productStats.sizesStats.map(s => (
                            <div key={s.size} className="flex items-center justify-between text-[12px] text-[#4A1D11]">
                              <span className="font-semibold w-1/4">{s.size}</span>
                              <span className="w-1/4 text-center text-[#4A1D11]/60">Added: {s.initialAdded}</span>
                              <span className="w-1/4 text-center text-[#4A1D11]/60">Sold: {s.sold}</span>
                              <span className="w-1/4 text-right font-medium">Left: {s.currentStock}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  ) : null}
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

ProductsPage.getLayout = function getLayout(page) {
  return (
    <RequireAdmin>
      <AdminLayout>{page}</AdminLayout>
    </RequireAdmin>
  );
};
