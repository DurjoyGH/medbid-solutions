// pages/admin/bulk.js
import { useState, useRef, useEffect } from 'react';
import Head from 'next/head';
import { toast } from 'sonner';
import axios from 'axios';
import {
  AdminPageHeader, AdminCard, AdminBtn, AdminField, SectionTitle, AdminTable, Td, AdminLoading,
} from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import { Upload, Download, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';

function parseCSV(text) {
  const rows = []; let row = []; let field = ''; let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i], next = text[i + 1];
    if (inQuotes) {
      if (char === '"' && next === '"') { field += '"'; i++; }
      else if (char === '"') inQuotes = false;
      else field += char;
    } else if (char === '"') inQuotes = true;
    else if (char === ',') { row.push(field); field = ''; }
    else if (char === '\n' || char === '\r') {
      if (char === '\r' && next === '\n') i++;
      row.push(field); field = '';
      if (row.some((c) => c.trim() !== '')) rows.push(row);
      row = [];
    } else field += char;
  }
  if (field !== '' || row.length > 0) { row.push(field); rows.push(row); }
  if (rows.length === 0) return [];
  const headers = rows[0].map((h) => h.trim());
  return rows.slice(1).map((r) => headers.reduce((obj, h, i) => ({ ...obj, [h]: (r[i] || '').trim() }), {}));
}

function parsePipeList(value) { return value ? value.split('|').map((v) => v.trim()).filter(Boolean) : []; }
function parseSizes(value) { return parsePipeList(value).map((entry) => { const [size, qty] = entry.split(':').map((v) => v.trim()); return { size, quantity: Number(qty) }; }); }

export default function BulkImportPage() {
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loadingTaxonomy, setLoadingTaxonomy] = useState(true);
  const [categoryId, setCategoryId] = useState('');
  const [file, setFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [result, setResult] = useState(null);
  const [importResult, setImportResult] = useState(null);
  const resultRef = useRef(null);

  useEffect(() => {
    Promise.all([axios.get('/api/admin/categories'), axios.get('/api/admin/brands')])
      .then(([catsRes, brandsRes]) => { setCategories(catsRes.data); setBrands(brandsRes.data.filter((b) => b.isActive)); })
      .catch(() => toast.error('Failed to load categories/brands.'))
      .finally(() => setLoadingTaxonomy(false));
  }, []);

  const selectedCategory = categories.find((c) => c._id === categoryId);

  const downloadTemplate = () => {
    const headers = 'name,sku,type,brand,price,salePrice,shortDescription,description,materials,colors,sizes,care,specifications\n';
    const example = ['Wireless Earbuds Pro', 'NM-ELC-010', 'Audio', 'LUMORA', '3200', '2800', 'True wireless earbuds with ANC', 'Compact true wireless earbuds with active noise cancellation.', 'Plastic housing with silicone ear tips', 'black|white', 'Standard:40', 'Wipe with a dry cloth|Avoid water exposure', 'Bluetooth 5.3|24-hour battery|IPX4 water resistance']
      .map((v) => (v.includes(',') ? `"${v}"` : v)).join(',') + '\n';
    const blob = new Blob([headers + example], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'medbidsolutions-bulk-product-template.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  const validateRow = (row, index) => {
    const errors = [];
    if (!row.name) errors.push('Missing product name');
    if (!row.sku) errors.push('Missing SKU');
    if (!row.type) errors.push('Missing product type');
    else if (selectedCategory && !selectedCategory.subcategories.some((s) => s.name === row.type)) {
      errors.push(`Type "${row.type}" is not valid for ${selectedCategory.name} (expected one of: ${selectedCategory.subcategories.map((s) => s.name).join(', ')})`);
    }
    const brandMatch = brands.find((b) => b.name.toLowerCase() === row.brand?.toLowerCase());
    if (!row.brand) errors.push('Missing brand');
    else if (!brandMatch) errors.push(`Unknown brand "${row.brand}"`);
    if (!row.price || isNaN(Number(row.price))) errors.push('Price must be a number');
    if (row.salePrice && isNaN(Number(row.salePrice))) errors.push('Sale price must be a number');
    const sizes = parseSizes(row.sizes);
    if (row.sizes && sizes.some((s) => !s.size || isNaN(s.quantity))) errors.push('Sizes must be Name:Quantity, e.g. "Standard:25" or "M:15|L:12"');

    return {
      row: index + 2,
      data: {
        name: row.name, sku: row.sku, type: row.type, brand: brandMatch?.name || row.brand,
        price: Number(row.price) || 0, salePrice: row.salePrice ? Number(row.salePrice) : null,
        shortDescription: row.shortDescription || '', description: row.description || '', materials: row.materials || '',
        colors: parsePipeList(row.colors), sizes, care: parsePipeList(row.care), specifications: parsePipeList(row.specifications),
      },
      errors,
    };
  };

  const handleProcess = () => {
    if (!categoryId) return toast.error('Please select a category first.');
    if (!file) return toast.error('Please choose a CSV file.');

    setIsProcessing(true);
    setResult(null);
    setImportResult(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsedRows = parseCSV(e.target.result);
        if (parsedRows.length === 0) { toast.error('The CSV file appears to be empty.'); setIsProcessing(false); return; }

        const validated = parsedRows.map((row, i) => validateRow(row, i));
        const validRows = validated.filter((r) => r.errors.length === 0);
        const invalidRows = validated.filter((r) => r.errors.length > 0);
        setResult({ validRows, invalidRows, total: parsedRows.length });

        toast[invalidRows.length > 0 ? 'error' : 'success'](`${validRows.length} valid, ${invalidRows.length} with errors.`);
        setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
      } catch {
        toast.error('Failed to parse the CSV file. Please check the format.');
      } finally {
        setIsProcessing(false);
      }
    };
    reader.readAsText(file);
  };

  const handleImport = async () => {
    if (!result?.validRows?.length) return;
    setIsImporting(true);
    try {
      const res = await axios.post('/api/admin/products/bulk-import', {
        categoryId, rows: result.validRows.map((r) => r.data),
      });
      setImportResult(res.data);
      if (res.data.failed.length === 0) {
        toast.success(`${res.data.created.length} products imported as Draft.`);
      } else {
        toast.error(`${res.data.created.length} imported, ${res.data.failed.length} failed server-side.`);
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Import failed.');
    } finally {
      setIsImporting(false);
    }
  };

  if (loadingTaxonomy) return <AdminLoading />;

  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>
      <div className="mx-auto max-w-4xl space-y-6">
        <AdminPageHeader title="Bulk Import" subtitle="Validate, preview, and import multiple products at once via CSV" />

        <AdminCard>
          <SectionTitle>1. Select Category for This Batch</SectionTitle>
          <AdminField label="Category" required>
            <select value={categoryId} onChange={(e) => { setCategoryId(e.target.value); setResult(null); setImportResult(null); }} className="w-full border border-[#272930]/20 bg-white px-3 py-2.5 text-[13px] focus:outline-none">
              <option value="">Select category</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </AdminField>
          {selectedCategory && (
            <p className="mt-3 border border-[#272930]/20 bg-[#F5F5F5] px-3 py-2 text-[12px] text-black">
              Every row in this batch must use one of these types: <strong>{selectedCategory.subcategories.map((s) => s.name).join(', ')}</strong>
            </p>
          )}
        </AdminCard>

        <AdminCard>
          <SectionTitle>2. Download CSV Template</SectionTitle>
          <p className="mb-3 text-[12px] text-black/60">
            Columns: name, sku, type, brand, price, salePrice, shortDescription, description, materials, colors, sizes, care, specifications.
            Pipe-separate ( <span className="font-mono">|</span> ) multi-value fields. Sizes use <span className="font-mono">Name:Quantity</span> pairs.
          </p>
          <AdminBtn variant="ghost" onClick={downloadTemplate}><Download size={13} strokeWidth={1.75} /> Download Template</AdminBtn>
        </AdminCard>

        <AdminCard>
          <SectionTitle>3. Upload CSV File</SectionTitle>
          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 border-2 border-dashed border-black/30 py-10 text-black/50 transition hover:border-[#272930] hover:bg-black/5 hover:text-black">
            <Upload size={22} strokeWidth={1.75} />
            <span className="text-[11px] font-bold uppercase tracking-[0.15em]">{file ? file.name : 'Click to select CSV file'}</span>
            <input type="file" accept=".csv" className="hidden" onChange={(e) => { setFile(e.target.files[0]); setResult(null); setImportResult(null); }} />
          </label>
          <div className="mt-5 flex justify-end">
            <AdminBtn onClick={handleProcess} disabled={isProcessing}>{isProcessing ? 'Validating…' : 'Validate & Preview'}</AdminBtn>
          </div>
        </AdminCard>

        {result && (
          <div ref={resultRef} className="space-y-6">
            <AdminCard>
              <SectionTitle>Validation Result</SectionTitle>
              <div className="mb-4 flex gap-6">
                <p className="flex items-center gap-2 text-[13px] text-[#2E6B34]"><CheckCircle2 size={15} strokeWidth={1.75} /> {result.validRows.length} valid</p>
                <p className="flex items-center gap-2 text-[13px] text-[#B3261E]"><XCircle size={15} strokeWidth={1.75} /> {result.invalidRows.length} with errors</p>
              </div>
              {result.invalidRows.length > 0 && (
                <div className="max-h-56 divide-y divide-black/10 overflow-y-auto border border-[#272930]/20/15">
                  {result.invalidRows.map((r) => (
                    <div key={r.row} className="px-3 py-2 text-[11px] text-black/70"><span className="font-bold text-black">Row {r.row}:</span> {r.errors.join('; ')}</div>
                  ))}
                </div>
              )}
            </AdminCard>

            {result.validRows.length > 0 && !importResult && (
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <SectionTitle>Preview — Valid Rows</SectionTitle>
                  <AdminBtn onClick={handleImport} disabled={isImporting}>{isImporting ? 'Importing…' : `Import ${result.validRows.length} Products as Draft`}</AdminBtn>
                </div>
                <AdminTable headers={['Row', 'Name', 'SKU', 'Type', 'Brand', 'Price', 'Variants']}>
                  {result.validRows.map((r) => (
                    <tr key={r.row} className="hover:bg-black/[0.02]">
                      <Td className="text-black/40">{r.row}</Td><Td className="font-bold">{r.data.name}</Td><Td className="font-mono text-[11px]">{r.data.sku}</Td>
                      <Td>{r.data.type}</Td><Td>{r.data.brand}</Td><Td className="font-mono">৳{r.data.price.toLocaleString()}</Td>
                      <Td className="text-[11px] text-black/60">{r.data.sizes.map((s) => `${s.size} (${s.quantity})`).join(', ') || '—'}</Td>
                    </tr>
                  ))}
                </AdminTable>
              </div>
            )}

            {importResult && (
              <AdminCard>
                <SectionTitle>Import Result</SectionTitle>
                <div className="mb-4 flex gap-6">
                  <p className="flex items-center gap-2 text-[13px] text-[#2E6B34]"><CheckCircle2 size={15} strokeWidth={1.75} /> {importResult.created.length} created</p>
                  <p className="flex items-center gap-2 text-[13px] text-[#B3261E]"><XCircle size={15} strokeWidth={1.75} /> {importResult.failed.length} failed</p>
                </div>
                {importResult.failed.length > 0 && (
                  <div className="max-h-56 divide-y divide-black/10 overflow-y-auto border border-[#272930]/20/15 mb-4">
                    {importResult.failed.map((f, i) => <div key={i} className="px-3 py-2 text-[11px] text-black/70"><span className="font-bold text-black">Row {f.row}:</span> {f.error}</div>)}
                  </div>
                )}
                <p className="flex items-start gap-2 border-2 border-dashed border-[#272930]/20 bg-white p-3 text-[11px] text-black/60">
                  <AlertTriangle size={13} strokeWidth={1.75} className="mt-0.5 flex-shrink-0 text-[#8A6B00]" />
                  Imported products are saved as <strong className="mx-1">Draft</strong> — review and activate them from the Products page.
                </p>
              </AdminCard>
            )}
          </div>
        )}
      </div>
    </>
  );
}

BulkImportPage.getLayout = (page) => <RequireAdmin><AdminLayout>{page}</AdminLayout></RequireAdmin>;
