// lib/email/template.js — the shared email frame. Table-based with inline
// styles (what Gmail and Outlook actually support); the media query only
// refines spacing on small screens. No remote fonts or tracking pixels.
import { escapeHtml, theme } from './blocks';
import { BRAND_ADDRESS, BRAND_NAME, siteLink } from './config';

export const LOGO_CID = 'logo@medbidsolutions';

const footerLink = (label, url) =>
  `<a href="${escapeHtml(url)}" target="_blank" style="color:${theme.signal};text-decoration:underline;">${escapeHtml(label)}</a>`;

/**
 * @param {object}   options
 * @param {string}   options.subject    Used as the document title.
 * @param {string}   options.preheader  Inbox preview line.
 * @param {object[]} options.blocks     Output of the helpers in ./blocks.
 * @param {string}   options.reason     Why the reader is receiving this.
 * @param {{label: string, url: string}[]} [options.links] Footer links.
 * @param {{storeName?: string, address?: string}} [options.store] From Settings.
 */
export function renderEmail({ subject, preheader, blocks, reason, links = [], store = {} }) {
  const storeName = store.storeName || BRAND_NAME;
  const address = store.address || BRAND_ADDRESS;
  const year = new Date().getFullYear();
  const content = blocks.filter(Boolean);
  const footerLinks = [{ label: 'Visit store', url: siteLink('/') }, { label: 'Contact us', url: siteLink('/contact') }, ...links];

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${escapeHtml(subject)}</title>
<style>
  body { margin:0; padding:0; width:100% !important; -webkit-text-size-adjust:100%; -ms-text-size-adjust:100%; }
  table { border-collapse:separate; }
  img { -ms-interpolation-mode:bicubic; }
  @media only screen and (max-width:620px) {
    .email-outer { padding:0 !important; }
    .email-card { border-radius:0 !important; border-left:0 !important; border-right:0 !important; }
    .email-body { padding:28px 20px 12px !important; }
    .email-footer { padding:24px 20px !important; border-radius:0 !important; }
    .email-title { font-size:22px !important; }
    .email-button { width:100% !important; }
    .email-button a { display:block !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background-color:${theme.mist};font-family:${theme.sans};color:${theme.ink};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${escapeHtml(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${theme.mist}">
  <tr><td class="email-outer" align="center" style="padding:32px 16px;">
    <!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
    <table role="presentation" class="email-card" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${theme.white}" style="max-width:600px;border:1px solid ${theme.border};border-radius:12px;">
      <tr><td align="center" style="padding:24px 20px 20px;">
        <a href="${escapeHtml(siteLink('/'))}" target="_blank"><img src="cid:${LOGO_CID}" width="220" alt="${escapeHtml(BRAND_NAME)}" style="display:block;width:220px;max-width:100%;height:auto;border:0;font-size:20px;font-weight:700;color:${theme.ink};"></a>
      </td></tr>
      <tr><td bgcolor="${theme.signal}" style="height:4px;line-height:4px;font-size:0;">&nbsp;</td></tr>
      <tr><td class="email-body" style="padding:36px 40px 16px;text-align:left;">
        ${content.map((block) => block.html).join('\n')}
      </td></tr>
      <tr><td class="email-footer" align="center" bgcolor="${theme.ink}" style="padding:28px 32px;border-radius:0 0 11px 11px;font-size:12px;line-height:1.7;color:#c9cacd;">
        <div style="margin-bottom:12px;">${footerLinks.map(({ label, url }) => footerLink(label, url)).join(' &nbsp;&middot;&nbsp; ')}</div>
        <div style="margin-bottom:8px;">${escapeHtml(reason)}</div>
        <div>&copy; ${year} ${escapeHtml(storeName)} &middot; ${escapeHtml(address)}</div>
      </td></tr>
    </table>
    <!--[if mso]></td></tr></table><![endif]-->
  </td></tr>
</table>
</body>
</html>`;

  const text = [
    ...content.map((block) => block.text),
    '---',
    reason,
    ...footerLinks.map(({ label, url }) => `${label}: ${url}`),
    `© ${year} ${storeName}, ${address}`,
  ].join('\n\n');

  return { html, text };
}
