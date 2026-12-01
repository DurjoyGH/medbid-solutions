// utils/exportCSV.js

// Client-side CSV export (FR-021: "reports are exportable for external analysis").
// Serializes the rows currently on screen; nothing is sent anywhere.

// A cell that starts with = + - @ is read as a formula by Excel and Google Sheets. Names and
// reasons come from customers, so such a cell is prefixed with ' and stays plain text.
// Real numbers are written as they are.
const cell = (value) => {
  if (typeof value === 'number') return String(value);
  const text = String(value ?? '');
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

export function exportToCSV(filename, rows) {
  if (!rows || rows.length === 0) return;

  const headers = Object.keys(rows[0]);
  const csvContent = [headers.map(cell).join(','), ...rows.map((row) => headers.map((h) => cell(row[h])).join(','))].join('\r\n');

  // The leading mark lets Excel read Bangla and other non-English text correctly.
  const blob = new Blob([`﻿${csvContent}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
