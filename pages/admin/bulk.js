// pages/admin/bulk.js — import many products from a CSV file.
import { useState, useEffect, useRef } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { toast } from 'sonner';
import axios from 'axios';
import { Upload, Download, CheckCircle2, XCircle } from 'lucide-react';
import { AdminPageHeader, AdminCard, AdminBtn, AdminField, SectionTitle, AdminTable, Td, AdminLoading, AdminSelect } from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import Spinner from '@/components/ui/Spinner';
import { MAX_BULK_ROWS, MAX_FILE_BYTES, OPTIONAL_COLUMNS, REQUIRED_COLUMNS, buildTemplate, parseBulkCSV } from '@/lib/products/bulkCsv';
import { NO_SIZE } from '@/lib/products/validation';
import { formatPrice } from '@/utils/format';

const describeStock = (sizes) =>
  sizes.map((s) => (s.size === NO_SIZE ? `${s.quantity} units` : `${s.size}: ${s.quantity}`)).join(', ');

function downloadFile(name, content) {
  const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

function Counts({ good, goodLabel, bad, badLabel }) {
  return (
    <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
      <p className="flex items-center gap-2 text-success"><CheckCircle2 size={16} aria-hidden="true" /> {good} {goodLabel}</p>
      <p className="flex items-center gap-2 text-danger"><XCircle size={16} aria-hidden="true" /> {bad} {badLabel}</p>
    </div>
  );
}

function ProblemList({ items }) {
  return (
    <ul className="mt-4 divide-y divide-ink/10 rounded-lg border border-danger/30">
      {items.map((item) => (
        <li key={item.line} className="break-words px-4 py-2.5 text-[13px] text-ink/75">
          <strong className="text-ink">Row {item.line}</strong>
          {item.name ? ` (${item.name})` : ''}: {item.error}
        </li>
      ))}
    </ul>
  );
}

export default function BulkImportPage() {
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [categoryId, setCategoryId] = useState('');
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(null); // 'checking' | 'importing'
  const [check, setCheck] = useState(null); // { rows, results, ignored }
  const [outcome, setOutcome] = useState(null);
  const resultRef = useRef(null);

  useEffect(() => {
    Promise.all([axios.get('/api/admin/categories'), axios.get('/api/admin/brands/options')])
      .then(([cats, brandList]) => {
        setCategories(cats.data);
        setBrands(brandList.data.filter((b) => b.isActive));
      })
      .catch(() => toast.error('Failed to load categories and brands.'))
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    if (check || outcome) resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [check, outcome]);

  const category = categories.find((c) => c._id === categoryId);
  const types = category?.subcategories || [];

  const reset = () => {
    setCheck(null);
    setOutcome(null);
  };

  const downloadTemplate = () =>
    downloadFile('bulk-products-template.csv', buildTemplate({ type: types[0]?.name || '', brand: brands[0]?.name || '' }));

  const validateFile = async () => {
    if (!categoryId) return toast.error('Select a category first.');
    if (!file) return toast.error('Choose a CSV file.');
    if (file.size > MAX_FILE_BYTES) return toast.error('The file is larger than 1MB.');

    reset();
    setBusy('checking');
    try {
      const { rows, ignored } = parseBulkCSV(await file.text());
      const { data } = await axios.post('/api/admin/products/bulk-import', { categoryId, rows, dryRun: true });
      setCheck({ rows, ignored, results: data.results });
    } catch (err) {
      // Browsers refuse to read a file that was edited after it was selected.
      if (err.name === 'NotReadableError' || err.name === 'NotFoundError') {
        setFile(null);
        toast.error('The file changed after you selected it. Select it again.');
      } else {
        toast.error(err.response?.data?.error || (err.response ? 'Could not check the file.' : err.message));
      }
    } finally {
      setBusy(null);
    }
  };

  const valid = check?.results.filter((r) => r.preview) || [];
  const invalid = check?.results.filter((r) => !r.preview) || [];

  const importRows = async () => {
    const lines = new Set(valid.map((r) => r.line));
    setBusy('importing');
    try {
      const { data } = await axios.post('/api/admin/products/bulk-import', {
        categoryId,
        rows: check.rows.filter((row) => lines.has(row.line)),
      });
      setOutcome(data);
      setCheck(null);
      if (data.failed.length) toast.error(`${data.created.length} imported, ${data.failed.length} failed.`);
      else toast.success(`${data.created.length} product(s) imported as Draft.`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Import failed.');
    } finally {
      setBusy(null);
    }
  };

  if (isLoading) return <AdminLoading variant="form" />;

  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>
      <div className="mx-auto max-w-4xl space-y-6">
        <AdminPageHeader title="Bulk Import" subtitle="Add many products at once from a CSV file" />

        <AdminCard>
          <SectionTitle>1. Choose the category</SectionTitle>
          <AdminField label="Category" required hint="All products in one file belong to this category.">
            <AdminSelect value={categoryId} onChange={(e) => { setCategoryId(e.target.value); reset(); }} disabled={Boolean(busy)} className="w-full">
              <option value="">Select category</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </AdminSelect>
          </AdminField>
        </AdminCard>

        <AdminCard>
          <SectionTitle>2. Fill in the template</SectionTitle>
          <p className="mb-4 text-sm text-ink/60">Every column is required, just like in Add Product. Up to {MAX_BULK_ROWS} products per file.</p>

          <dl className="divide-y divide-ink/10 rounded-lg border border-ink/10">
            {REQUIRED_COLUMNS.map((column) => (
              <div key={column.key} className="grid gap-1 px-4 py-2.5 sm:grid-cols-[6rem_1fr_1fr] sm:gap-4">
                <dt className="font-mono text-[13px] font-bold text-ink">{column.key}</dt>
                <dd className="text-[13px] text-ink/70">{column.label}</dd>
                <dd className="break-words font-mono text-xs text-ink/50">{column.example}</dd>
              </div>
            ))}
          </dl>

          {category && (
            <div className="mt-4 space-y-1 rounded-lg bg-mist px-4 py-3 text-[13px] text-ink/70">
              <p><strong className="text-ink">Types you can use:</strong> {types.map((t) => t.name).join(', ') || 'none — add a subcategory first'}</p>
              <p><strong className="text-ink">Brands you can use:</strong> {brands.map((b) => b.name).join(', ') || 'none — add a brand first'}</p>
            </div>
          )}

          <details className="mt-4 text-[13px] text-ink/60">
            <summary className="cursor-pointer font-semibold">Optional columns</summary>
            <p className="mt-2">
              You may add: <span className="break-words font-mono text-xs">{OPTIONAL_COLUMNS.join(', ')}</span>. Separate list items with <span className="font-mono">|</span>.
            </p>
          </details>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <AdminBtn variant="ghost" onClick={downloadTemplate} disabled={!category || !types.length || !brands.length}>
              <Download size={14} aria-hidden="true" /> Download template
            </AdminBtn>
            {!category && <p className="text-xs text-ink/50">Select a category to download.</p>}
          </div>
        </AdminCard>

        <AdminCard>
          <SectionTitle>3. Upload and check</SectionTitle>
          <label className="relative flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-ink/25 px-4 py-10 text-center text-ink/55 transition-colors hover:border-ink hover:text-ink focus-within:border-ink">
            <Upload size={22} strokeWidth={1.75} aria-hidden="true" />
            <span className="break-all text-sm font-semibold">{file ? file.name : 'Select a CSV file'}</span>
            {/* Cleared on click so a corrected file with the same name is read again. */}
            <input type="file" accept=".csv,text/csv" className="sr-only" disabled={Boolean(busy)} onClick={(e) => { e.target.value = ''; }} onChange={(e) => { setFile(e.target.files[0] || null); reset(); }} />
          </label>
          <div className="mt-4 flex justify-end">
            <AdminBtn onClick={validateFile} disabled={Boolean(busy)} aria-busy={busy === 'checking' || undefined}>
              {busy === 'checking' ? <><Spinner size={14} /> Checking…</> : 'Check file'}
            </AdminBtn>
          </div>
        </AdminCard>

        <div ref={resultRef} className="space-y-6" aria-live="polite">
          {check && (
            <AdminCard>
              <SectionTitle>Check result</SectionTitle>
              <Counts good={valid.length} goodLabel="ready to import" bad={invalid.length} badLabel="with errors" />
              {check.ignored.length > 0 && <p className="mt-3 text-[13px] text-ochre">Ignored unknown column(s): {check.ignored.join(', ')}</p>}
              {invalid.length > 0 && <ProblemList items={invalid.map((r) => ({ line: r.line, name: r.name, error: r.errors.join(' ') }))} />}
            </AdminCard>
          )}

          {valid.length > 0 && (
            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <SectionTitle>Ready to import</SectionTitle>
                <AdminBtn onClick={importRows} disabled={Boolean(busy)} aria-busy={busy === 'importing' || undefined}>
                  {busy === 'importing' ? <><Spinner size={14} /> Importing…</> : `Import ${valid.length} product${valid.length === 1 ? '' : 's'} as Draft`}
                </AdminBtn>
              </div>
              <AdminTable headers={['Row', 'Name', 'SKU', 'Type', 'Brand', 'Price', 'Stock']}>
                {valid.map((r) => (
                  <tr key={r.line}>
                    <Td className="text-ink/45">{r.line}</Td>
                    <Td className="font-semibold">{r.name}</Td>
                    <Td className="font-mono text-xs">{r.sku}</Td>
                    <Td>{r.preview.type}</Td>
                    <Td>{r.preview.brand}</Td>
                    <Td className="tabular whitespace-nowrap">{formatPrice(r.preview.price)}</Td>
                    <Td className="text-xs text-ink/60">{describeStock(r.preview.sizes)}</Td>
                  </tr>
                ))}
              </AdminTable>
            </div>
          )}

          {outcome && (
            <AdminCard>
              <SectionTitle>Import result</SectionTitle>
              <Counts good={outcome.created.length} goodLabel="created" bad={outcome.failed.length} badLabel="failed" />
              {outcome.failed.length > 0 && <ProblemList items={outcome.failed} />}
              {outcome.created.length > 0 && (
                <p className="mt-4 text-sm text-ink/65">
                  Saved as <strong className="text-ink">Draft</strong>. Add photos and set them Active in{' '}
                  <Link href="/admin/products" className="font-semibold text-ink underline">Products</Link>.
                </p>
              )}
            </AdminCard>
          )}
        </div>
      </div>
    </>
  );
}

BulkImportPage.getLayout = (page) => <RequireAdmin><AdminLayout>{page}</AdminLayout></RequireAdmin>;

export { getAdminProps as getServerSideProps } from '@/lib/auth/adminPage';
