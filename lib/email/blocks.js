// lib/email/blocks.js — building blocks for email bodies.
//
// Every block returns { html, text }, so each message ships with a matching
// plain-text part (a strong spam-filter signal). All values passed in are
// escaped here: callers hand over raw strings and never write HTML.

export const theme = {
  ink: '#272930',
  signal: '#ffd400',
  ochre: '#8a6b00',
  mist: '#f5f5f5',
  white: '#ffffff',
  border: '#e8e8ea',
  muted: '#6b6d72',
  display: "Archivo, Inter, 'Helvetica Neue', Arial, sans-serif",
  sans: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif",
  mono: "'JetBrains Mono', SFMono-Regular, Menlo, Consolas, monospace",
};

// A symbol cannot arrive in a JSON request body, so user input can never pose
// as pre-rendered markup.
const NODE = Symbol('email-node');
const node = (html, text) => ({ [NODE]: true, html, text });

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ENTITIES[char]);

const multiline = (value) => escapeHtml(value).replace(/\r?\n/g, '<br>');

/** Only absolute web links are allowed into href/src attributes. */
const safeUrl = (url) => (/^https?:\/\//i.test(String(url)) ? escapeHtml(url) : '#');

const inline = (part) => (part?.[NODE] ? part : node(multiline(part), String(part ?? '')));

export const strong = (value) => node(`<strong style="font-weight:600;">${multiline(value)}</strong>`, String(value ?? ''));

export const heading = (title) =>
  node(
    `<h1 class="email-title" style="margin:0 0 16px;font-family:${theme.display};font-size:26px;line-height:1.2;font-weight:800;letter-spacing:-0.02em;color:${theme.ink};">${escapeHtml(title)}</h1>`,
    `${title}\n${'='.repeat(String(title).length)}`
  );

export const paragraph = (...parts) => {
  const rendered = parts.map(inline);
  return node(
    `<p style="margin:0 0 16px;font-size:15px;line-height:1.65;color:${theme.ink};">${rendered.map((p) => p.html).join('')}</p>`,
    rendered.map((p) => p.text).join('')
  );
};

export const note = (value) =>
  node(`<p style="margin:0 0 16px;font-size:13px;line-height:1.6;color:${theme.muted};">${multiline(value)}</p>`, String(value));

export const button = (label, url, variant = 'primary') => {
  const [background, color] = variant === 'signal' ? [theme.signal, theme.ink] : [theme.ink, theme.white];
  return node(
    `<table role="presentation" class="email-button" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px;">
      <tr><td align="center" bgcolor="${background}" style="border-radius:8px;">
        <a href="${safeUrl(url)}" target="_blank" style="display:inline-block;padding:14px 28px;font-family:${theme.sans};font-size:14px;line-height:1;font-weight:600;color:${color};text-decoration:none;border-radius:8px;">${escapeHtml(label)}</a>
      </td></tr>
    </table>`,
    `${label}: ${url}`
  );
};

export const codeBox = (code) =>
  node(
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 20px;">
      <tr><td align="center" bgcolor="${theme.mist}" style="padding:22px 12px;border-radius:12px;font-family:${theme.mono};font-size:34px;line-height:1.2;font-weight:700;letter-spacing:10px;color:${theme.ink};">${escapeHtml(code)}</td></tr>
    </table>`,
    `Your code: ${code}`
  );

/** Label/value pairs on a muted panel. */
export const details = (rows) =>
  node(
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${theme.mist}" style="margin:8px 0 24px;border-radius:12px;">
      <tr><td style="padding:10px 18px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
          ${rows
            .map(
              ([label, value]) => `<tr>
            <td valign="top" style="padding:6px 12px 6px 0;font-size:13px;line-height:1.5;color:${theme.muted};white-space:nowrap;">${escapeHtml(label)}</td>
            <td valign="top" align="right" style="padding:6px 0;font-size:14px;line-height:1.5;font-weight:600;color:${theme.ink};word-break:break-word;">${escapeHtml(value)}</td>
          </tr>`
            )
            .join('')}
        </table>
      </td></tr>
    </table>`,
    rows.map(([label, value]) => `${label}: ${value}`).join('\n')
  );

export const quote = (label, value) =>
  node(
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px;">
      <tr><td bgcolor="${theme.mist}" style="padding:16px 18px;border-left:4px solid ${theme.signal};border-radius:4px;">
        <p style="margin:0 0 8px;font-size:12px;color:${theme.muted};">${escapeHtml(label)}</p>
        <p style="margin:0;font-size:14px;line-height:1.6;color:${theme.ink};word-break:break-word;">${multiline(value)}</p>
      </td></tr>
    </table>`,
    `${label}\n> ${String(value).replace(/\r?\n/g, '\n> ')}`
  );

/**
 * Order lines and totals. Two columns only, so it fits a narrow phone without
 * horizontal scrolling.
 * items: [{ name, meta, amount }]  totals: [[label, amount]]
 */
export const orderSummary = ({ items, totals, grandTotal }) => {
  const cell = `padding:14px 0;border-bottom:1px solid ${theme.border};`;
  return node(
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px;border-top:2px solid ${theme.ink};">
      ${items
        .map(
          (item) => `<tr>
        <td valign="top" style="${cell}padding-right:12px;">
          <div style="font-size:14px;line-height:1.45;font-weight:600;color:${theme.ink};word-break:break-word;">${escapeHtml(item.name)}</div>
          <div style="margin-top:2px;font-size:12px;line-height:1.5;color:${theme.muted};">${escapeHtml(item.meta)}</div>
        </td>
        <td valign="top" align="right" style="${cell}font-size:14px;font-weight:600;color:${theme.ink};white-space:nowrap;">${escapeHtml(item.amount)}</td>
      </tr>`
        )
        .join('')}
      ${totals
        .map(
          ([label, amount]) => `<tr>
        <td style="padding:10px 12px 0 0;font-size:13px;color:${theme.muted};">${escapeHtml(label)}</td>
        <td align="right" style="padding:10px 0 0;font-size:13px;color:${theme.ink};white-space:nowrap;">${escapeHtml(amount)}</td>
      </tr>`
        )
        .join('')}
      <tr>
        <td style="padding:14px 12px 0 0;font-family:${theme.display};font-size:17px;font-weight:800;color:${theme.ink};">Total</td>
        <td align="right" style="padding:14px 0 0;font-family:${theme.display};font-size:19px;font-weight:800;color:${theme.ink};white-space:nowrap;">${escapeHtml(grandTotal)}</td>
      </tr>
    </table>`,
    [
      ...items.map((item) => `- ${item.name} (${item.meta}): ${item.amount}`),
      ...totals.map(([label, amount]) => `${label}: ${amount}`),
      `Total: ${grandTotal}`,
    ].join('\n')
  );
};

export const couponCard = ({ code, headline, terms }) =>
  node(
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px;">
      <tr><td align="center" bgcolor="${theme.ink}" style="padding:28px 18px;border-radius:12px;">
        <div style="font-family:${theme.display};font-size:28px;line-height:1.2;font-weight:800;color:${theme.signal};">${escapeHtml(headline)}</div>
        <div style="margin:18px 0 8px;font-size:12px;color:#c9cacd;">Use this code at checkout</div>
        <div style="display:inline-block;padding:10px 20px;border:2px dashed ${theme.signal};border-radius:8px;font-family:${theme.mono};font-size:22px;font-weight:700;letter-spacing:3px;color:${theme.white};word-break:break-all;">${escapeHtml(code)}</div>
        <div style="margin-top:16px;font-size:12px;line-height:1.6;color:#c9cacd;">${multiline(terms)}</div>
      </td></tr>
    </table>`,
    `${headline}\nCode: ${code}\n${terms}`
  );

export const productCard = ({ name, caption, price, imageUrl, url }) =>
  node(
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px;border:1px solid ${theme.border};border-radius:12px;">
      ${
        imageUrl
          ? `<tr><td align="center" style="padding:16px 16px 0;">
        <a href="${safeUrl(url)}" target="_blank"><img src="${safeUrl(imageUrl)}" width="486" alt="${escapeHtml(name)}" style="display:block;width:100%;max-width:486px;height:auto;border:0;border-radius:8px;"></a>
      </td></tr>`
          : ''
      }
      <tr><td align="center" style="padding:18px 16px 20px;">
        <div style="font-size:12px;color:${theme.muted};">${escapeHtml(caption)}</div>
        <div style="margin-top:4px;font-family:${theme.display};font-size:19px;line-height:1.35;font-weight:800;color:${theme.ink};">${escapeHtml(name)}</div>
        <div style="margin-top:8px;font-size:17px;font-weight:600;color:${theme.ink};">${escapeHtml(price)}</div>
      </td></tr>
    </table>`,
    `${name} (${caption}) — ${price}\n${url}`
  );
