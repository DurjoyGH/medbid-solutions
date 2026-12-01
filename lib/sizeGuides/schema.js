// lib/sizeGuides/schema.js — what a size or spec table may contain. One definition
// for the template form, the template API and the model. Safe to import in the browser.

// The product form's own table allows five columns, so a template must fit it.
export const GUIDE_LIMITS = { name: 80, category: 60, description: 300, tips: 500, header: 40, cell: 100, columns: 5, rows: 40 };

const text = (value) => (typeof value === 'string' ? value.trim() : null);

/**
 * Checks a template as the form sends it. Errors are keyed by field name
 * (name, category, description, headers, rows, tips).
 * @returns {{ values: object | null, errors: Record<string, string> }}
 */
export function parseGuideInput(input) {
  const errors = {};
  const body = input && typeof input === 'object' && !Array.isArray(input) ? input : {};

  const name = text(body.name);
  if (!name) errors.name = 'Enter a name for the template.';
  else if (name.length > GUIDE_LIMITS.name) errors.name = `Keep the name under ${GUIDE_LIMITS.name} characters.`;

  const category = body.category == null ? '' : text(body.category);
  if (category === null || category.length > GUIDE_LIMITS.category) errors.category = 'Choose a category from the list, or none.';

  const description = body.description == null ? '' : text(body.description);
  if (description === null || description.length > GUIDE_LIMITS.description) errors.description = `Keep it under ${GUIDE_LIMITS.description} characters.`;

  const tips = body.tips == null ? '' : text(body.tips);
  if (tips === null || tips.length > GUIDE_LIMITS.tips) errors.tips = `Keep it under ${GUIDE_LIMITS.tips} characters.`;

  let headers = [];
  let rows = [];
  const rawHeaders = body.headers;
  const rawRows = body.rows;
  if (!Array.isArray(rawHeaders) || rawHeaders.length < 1 || rawHeaders.length > GUIDE_LIMITS.columns || rawHeaders.some((h) => typeof h !== 'string')) {
    errors.headers = `Use 1 to ${GUIDE_LIMITS.columns} columns.`;
  } else {
    headers = rawHeaders.map((h) => h.trim());
    if (headers.some((h) => !h)) errors.headers = 'Every column needs a name.';
    else if (headers.some((h) => h.length > GUIDE_LIMITS.header)) errors.headers = `Keep column names under ${GUIDE_LIMITS.header} characters.`;
  }

  if (!Array.isArray(rawRows) || rawRows.length > GUIDE_LIMITS.rows || rawRows.some((r) => !Array.isArray(r) || r.some((c) => typeof c !== 'string'))) {
    errors.rows = `Use up to ${GUIDE_LIMITS.rows} rows of text.`;
  } else if (!errors.headers) {
    rows = rawRows.map((r) => headers.map((_, i) => (r[i] ?? '').trim()));
    // A row the admin never filled in is dropped, not saved as a blank line.
    rows = rows.filter((r) => r.some(Boolean));
    if (rawRows.some((r) => r.length > headers.length && r.slice(headers.length).some((c) => c.trim()))) errors.rows = 'A row has more cells than the table has columns.';
    else if (rows.some((r) => r.some((c) => c.length > GUIDE_LIMITS.cell))) errors.rows = `Keep each cell under ${GUIDE_LIMITS.cell} characters.`;
    else if (!rows.length) errors.rows = 'Add at least one row with something in it.';
  }

  if (Object.keys(errors).length) return { values: null, errors };
  return { errors, values: { name, category, description, headers, rows, tips } };
}
