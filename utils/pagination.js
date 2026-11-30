// utils/pagination.js — page sizes and page arithmetic, shared by the lists and
// the APIs that fill them. Safe to import in the browser.

export const PAGE_SIZES = [10, 20, 50];
export const DEFAULT_PAGE_SIZE = 20;

/** Turns whatever was asked for into a page that exists. */
export function pageWindow({ page, limit }, total) {
  const pageSize = PAGE_SIZES.includes(Number(limit)) ? Number(limit) : DEFAULT_PAGE_SIZE;
  const totalPages = Math.max(Math.ceil(total / pageSize), 1);
  const current = Math.min(Math.max(parseInt(page, 10) || 1, 1), totalPages);
  return { page: current, pageSize, totalPages, start: (current - 1) * pageSize };
}
