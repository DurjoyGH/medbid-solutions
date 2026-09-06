// pages/admin/bulk.js
import { useState, useRef } from 'react';
import Head from 'next/head';
import { toast } from 'sonner';
import {
  AdminPageHeader,
  AdminCard,
  AdminBtn,
  AdminField,
  SectionTitle,
  AdminTable,
  Td,
} from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import { Upload, Download, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import { CATEGORY_TAXONOMY, findBrandByName } from '@/data/admin/catalogTaxonomy';

// --- Minimal CSV parser (no external dependency) ---------------------------
// Handles quoted fields containing commas, matching the RFC4180-ish shape
// the downloadable template produces.
function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (char === '"' && next === '"') { field += '"'; i++; }
      else if (char === '"') { inQuotes = false; }
      else { field += char; }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      row.push(field); field = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && next === '\n') i++;
      row.push(field); field = '';
      if (row.some((c) => c.trim() !== '')) rows.push(row);
      row = [];
    } else {
      field += char;
    }
  }
  if (field !== '' || row.length > 0) { row.push(field); rows.push(row); }

  if (rows.length === 0) return [];
  const headers = rows[0].map((h) => h.trim());
  return rows.slice(1).map((r) =>
    headers.reduce((obj, h, i) => ({ ...obj, [h]: (r[i] || '').trim() }), {})
  );
}

function parsePipeList(value) {
  return value ? value.split('|').map((v) => v.trim()).filter(Boolean) : [];
}

function parseSizes(value) {
  // Format: "Standard:25" or "M:15|L:12|XL:8"
  return parsePipeList(value).map((entry) => {
    const [size, qty] = entry.split(':').map((v) => v.trim());
    return { size, quantity: Number(qty) };
  });
}

// NOTE (MVP Step 1 — Frontend): CSV parsing and per-row validation below are
// fully real — this genuinely checks required fields, numeric formats, and
// that each row's type/brand match the real catalog taxonomy. What's NOT
// real yet is persistence: there's no bulk-insert backend, and no shared
// state between this page and Products (#3) to push validated rows into.
// Step 2 (Database) needs /api/admin/products/bulk-upload; Step 3 wires
// this form to it. For now, valid rows are shown as a preview only.
export default function BulkImportPage() {
  const [categorySlug, setCategorySlug] = useState('');
  const [file, setFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState(null);
  const resultRef = useRef(null);

  const selectedCategory = CATEGORY_TAXONOMY.find((c) => c.slug === categorySlug);

  const downloadTemplate = () => {
    const headers = 'name,sku,type,brand,price,salePrice,shortDescription,description,materials,colors,sizes,care,specifications\n';
    const example = [
      'Wireless Earbuds Pro',
      'NM-ELC-010',
      'Audio',
      'Lumora',
      '3200',
      '2800',
      'True wireless earbuds with ANC',
      'Compact true wireless earbuds with active noise cancellation and a 24-hour case battery.',
      'Plastic housing with silicone ear tips',
      'black|white',
      'Standard:40',
      'Wipe with a dry cloth|Avoid water exposure',
      'Bluetooth 5.3|24-hour battery with case|IPX4 water resistance',
    ].map((v) => (v.includes(',') ? `"${v}"` : v)).join(',') + '\n';

    const blob = new Blob([headers + example], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'novamart-bulk-product-template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const validateRow = (row, index) => {
    const errors = [];

    if (!row.name) errors.push('Missing product name');
    if (!row.sku) errors.push('Missing SKU');
    if (!row.type) errors.push('Missing product type');
    else if (selectedCategory && !selectedCategory.types.includes(row.type)) {
      errors.push(`Type "${row.type}" is not valid for ${selectedCategory.name} (expected one of: ${selectedCategory.types.join(', ')})`);
    }

    const brandMatch = findBrandByName(row.brand);
    if (!row.brand) errors.push('Missing brand');
    else if (!brandMatch) errors.push(`Unknown brand "${row.brand}"`);

    if (!row.price || isNaN(Number(row.price))) errors.push('Price must be a number');
    if (row.salePrice && isNaN(Number(row.salePrice))) errors.push('Sale price must be a number');

    const sizes = parseSizes(row.sizes);
    if (row.sizes && sizes.some((s) => !s.size || isNaN(s.quantity))) {
      errors.push('Sizes must be formatted as Name:Quantity, e.g. "Standard:25" or "M:15|L:12"');
    }

    return {
      row: index + 2, // +2 = header row + 1-indexed
      data: {
        name: row.name,
        sku: row.sku,
        type: row.type,
        brand: brandMatch?.name || row.brand,
        price: Number(row.price) || 0,
        salePrice: row.salePrice ? Number(row.salePrice) : null,
        colors: parsePipeList(row.colors),
        sizes,
      },
      errors,
    };
  };

  const handleProcess = () => {
    if (!categorySlug) return toast.error('Please select a category first.');
    if (!file) return toast.error('Please choose a CSV file.');

    setIsProcessing(true);
    setResult(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsedRows = parseCSV(e.target.result);
        if (parsedRows.length === 0) {
          toast.error('The CSV file appears to be empty.');
          setIsProcessing(false);
          return;
        }

        const validated = parsedRows.map((row, i) => validateRow(row, i));
        const validRows = validated.filter((r) => r.errors.length === 0);
        const invalidRows = validated.filter((r) => r.errors.length > 0);

        setResult({ validRows, invalidRows, total: parsedRows.length });

        if (invalidRows.length > 0) {
          toast.error(`${validRows.length} valid, ${invalidRows.length} with errors.`);
        } else {
          toast.success(`All ${validRows.length} rows are valid.`);
        }

        setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
      } catch (err) {
        toast.error('Failed to parse the CSV file. Please check the format.');
      } finally {
        setIsProcessing(false);
      }
    };
    reader.readAsText(file);
  };

  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>

      <div className="mx-auto max-w-4xl space-y-6">
        <AdminPageHeader title="Bulk Import" subtitle="Validate and preview multiple products at once via CSV" />

        <div className="border-2 border-dashed border-black/20 bg-white p-4 text-[11px] leading-relaxed text-black/60">
          <AlertTriangle size={13} strokeWidth={1.75} className="mb-1.5 inline-block text-[#8A6B00]" />{' '}
          This step validates your CSV and previews the results — it doesn&apos;t save products to the catalog yet.
          Once the database and backend are connected, valid rows here will be created directly as Draft products.
        </div>

        <AdminCard>
          <SectionTitle>1. Select Category for This Batch</SectionTitle>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <AdminField label="Category" required>
              <select
                value={categorySlug}
                onChange={(e) => { setCategorySlug(e.target.value); setResult(null); }}
                className="w-full border-2 border-black bg-white px-3 py-2.5 text-[13px] text-black focus:outline-none"
              >
                <option value="">Select category</option>
                {CATEGORY_TAXONOMY.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.name}</option>
                ))}
              </select>
            </AdminField>
          </div>
          {selectedCategory && (
            <p className="mt-3 border-2 border-black bg-[#F5F5F5] px-3 py-2 text-[12px] text-black">
              Every row in this batch must use one of these types:{' '}
              <strong>{selectedCategory.types.join(', ')}</strong>
            </p>
          )}
        </AdminCard>

        <AdminCard>
          <SectionTitle>2. Download CSV Template</SectionTitle>
          <p className="mb-3 text-[12px] text-black/60">
            Columns: name, sku, type, brand, price, salePrice, shortDescription, description, materials, colors, sizes, care, specifications.
            For colors, care and specifications, separate multiple values with a pipe ( <span className="font-mono">|</span> ).
            For sizes, use <span className="font-mono">Name:Quantity</span> pairs, e.g. <span className="font-mono">Standard:40</span> or <span className="font-mono">M:15|L:12|XL:8</span>.
          </p>
          <AdminBtn variant="ghost" onClick={downloadTemplate}>
            <Download size={13} strokeWidth={1.75} /> Download Template
          </AdminBtn>
        </AdminCard>

        <AdminCard>
          <SectionTitle>3. Upload CSV File</SectionTitle>
          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 border-2 border-dashed border-black/30 py-10 text-black/50 transition hover:border-black hover:bg-black/5 hover:text-black">
            <Upload size={22} strokeWidth={1.75} />
            <span className="text-[11px] font-bold uppercase tracking-[0.15em]">{file ? file.name : 'Click to select CSV file'}</span>
            <input type="file" accept=".csv" className="hidden" onChange={(e) => { setFile(e.target.files[0]); setResult(null); }} />
          </label>
          <div className="mt-5 flex justify-end">
            <AdminBtn onClick={handleProcess} disabled={isProcessing}>
              {isProcessing ? 'Validating…' : 'Validate & Preview'}
            </AdminBtn>
          </div>
        </AdminCard>

        {result && (
          <div ref={resultRef} className="space-y-6">
            <AdminCard>
              <SectionTitle>Result</SectionTitle>
              <div className="mb-4 flex gap-6">
                <p className="flex items-center gap-2 text-[13px] text-[#2E6B34]">
                  <CheckCircle2 size={15} strokeWidth={1.75} /> {result.validRows.length} valid
                </p>
                <p className="flex items-center gap-2 text-[13px] text-[#B3261E]">
                  <XCircle size={15} strokeWidth={1.75} /> {result.invalidRows.length} with errors
                </p>
              </div>

              {result.invalidRows.length > 0 && (
                <div className="max-h-56 divide-y divide-black/10 overflow-y-auto border-2 border-black/15">
                  {result.invalidRows.map((r) => (
                    <div key={r.row} className="px-3 py-2 text-[11px] text-black/70">
                      <span className="font-bold text-black">Row {r.row}:</span> {r.errors.join('; ')}
                    </div>
                  ))}
                </div>
              )}
            </AdminCard>

            {result.validRows.length > 0 && (
              <div>
                <SectionTitle>Preview — Valid Rows</SectionTitle>
                <AdminTable headers={['Row', 'Name', 'SKU', 'Type', 'Brand', 'Price', 'Sale Price', 'Variants']}>
                  {result.validRows.map((r) => (
                    <tr key={r.row} className="hover:bg-black/[0.02]">
                      <Td className="text-black/40">{r.row}</Td>
                      <Td className="font-bold">{r.data.name}</Td>
                      <Td className="font-mono text-[11px]">{r.data.sku}</Td>
                      <Td>{r.data.type}</Td>
                      <Td>{r.data.brand}</Td>
                      <Td className="font-mono">৳{r.data.price.toLocaleString()}</Td>
                      <Td className="font-mono">{r.data.salePrice ? `৳${r.data.salePrice.toLocaleString()}` : '—'}</Td>
                      <Td className="text-[11px] text-black/60">
                        {r.data.sizes.map((s) => `${s.size} (${s.quantity})`).join(', ') || '—'}
                      </Td>
                    </tr>
                  ))}
                </AdminTable>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}

BulkImportPage.getLayout = function getLayout(page) {
  return (
    <RequireAdmin>
      <AdminLayout>{page}</AdminLayout>
    </RequireAdmin>
  );
};
