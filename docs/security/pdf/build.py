#!/usr/bin/env python3
"""Builds docs/security/SECURITY_AUDIT_REPORT.pdf from SECURITY_AUDIT_REPORT.md.

    python3 docs/security/pdf/build.py

Needs: Python 3 with the "markdown" package, Node 22+, Google Chrome, and the
poppler tools pdftotext, pdfinfo and pdfunite. The Markdown file is the source:
edit it, then run this again.
"""
import html
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import markdown

HERE = Path(__file__).resolve().parent
SRC = HERE.parent / "SECURITY_AUDIT_REPORT.md"
OUT = HERE.parent / "SECURITY_AUDIT_REPORT.pdf"
HEADER = "MedBid Solutions · Security Audit Report"

SEVERITIES = {"Critical": "critical", "High": "high", "Medium": "medium", "Low": "low", "Info": "info", "Informational": "info"}
STATUSES = {
    "Fixed": "ok", "Pass": "ok",
    "Open": "warn", "Action needed (owner)": "warn", "Action needed": "warn", "Partially verified": "warn",
    "Accepted risk": "muted", "Accepted (by design)": "muted", "Not run": "muted", "Not applicable": "muted",
}

CSS = """
@font-face { font-family: Body; src: local('Lato'), local('Liberation Sans'); }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { font-family: Lato, 'Liberation Sans', sans-serif; font-size: 9.6pt; line-height: 1.52; color: #1d2433; margin: 0; }
h1, h2, h3 { color: #0f2a44; line-height: 1.25; break-after: avoid; }
h1 { font-size: 19pt; font-weight: 800; margin: 26pt 0 14pt; padding-bottom: 6pt; border-bottom: 2pt solid #0f2a44; }
/* New pages only where a reader starts: the report, the findings summary, the findings. */
h1[id^="1-"], h1[id^="3-"], h1[id^="4-"] { break-before: page; margin-top: 0; }
table, .finding > ul:first-of-type { break-before: avoid; }
h2 { font-size: 12.5pt; font-weight: 700; margin: 18pt 0 7pt; }
p { margin: 0 0 7pt; orphans: 3; widows: 3; }
ul, ol { margin: 0 0 8pt; padding-left: 16pt; }
li { margin: 0 0 3pt; }
strong { color: #0f2a44; }
a { color: #175cd3; text-decoration: none; }
code { font-family: 'DejaVu Sans Mono', monospace; font-size: 8pt; background: #f1f3f7; border: 0.5pt solid #e1e5ec; border-radius: 3px; padding: 0 2.5px; color: #3a2a7a; overflow-wrap: anywhere; }
table { width: 100%; border-collapse: collapse; margin: 6pt 0 12pt; font-size: 8.4pt; line-height: 1.4; page-break-inside: auto; }
thead { display: table-header-group; }
tr { break-inside: avoid; }
table[data-keep] { break-inside: avoid; }
table.list td:not(:nth-child(2)), table.list th:not(:nth-child(2)) { width: 1%; white-space: nowrap; }
th { background: #0f2a44; color: #fff; text-align: left; font-weight: 700; padding: 4.5pt 6pt; border: 0.5pt solid #0f2a44; }
td { padding: 3.4pt 6pt; border: 0.5pt solid #d6dbe3; vertical-align: top; overflow-wrap: break-word; }
td:first-child { min-width: 22mm; }
tbody tr:nth-child(even) td { background: #f7f9fc; }
table.kv td:first-child { width: 34%; background: #eef2f7; }
table.kv tbody tr:nth-child(even) td:not(:first-child) { background: #fff; }
.sev, .pill { display: inline-block; font-size: 7.4pt; font-weight: 800; letter-spacing: 0.04em; text-transform: uppercase; border-radius: 9pt; padding: 1pt 6.5pt; white-space: nowrap; line-height: 1.5; }
.sev-critical { background: #7a0916; color: #fff; }
.sev-high { background: #c4320a; color: #fff; }
.sev-medium { background: #f79009; color: #fff; }
.sev-low { background: #2e90fa; color: #fff; }
.sev-info { background: #667085; color: #fff; }
.pill-ok { background: #dcfae6; color: #067647; border: 0.5pt solid #75e0a7; }
.pill-warn { background: #fef0c7; color: #93370d; border: 0.5pt solid #fec84b; }
.pill-muted { background: #eaecf0; color: #344054; border: 0.5pt solid #d0d5dd; }
.finding { border: 0.5pt solid #d6dbe3; border-left: 4pt solid #667085; border-radius: 4pt; padding: 2pt 11pt 6pt; margin: 0 0 13pt; background: #fcfcfd; }
.finding > h2 { margin-top: 8pt; }
.finding.sev-critical-b { border-left-color: #7a0916; } .finding.sev-high-b { border-left-color: #c4320a; }
.finding.sev-medium-b { border-left-color: #f79009; } .finding.sev-low-b { border-left-color: #2e90fa; } .finding.sev-info-b { border-left-color: #667085; }
.finding ul:first-of-type { list-style: none; padding-left: 0; background: #f2f5f9; border-radius: 3pt; padding: 5pt 8pt; }
.finding ul:first-of-type li { margin: 1.5pt 0; }
.toc h1 { break-before: auto; }
.toc ol { list-style: none; padding: 0; margin: 0; }
.toc li { display: flex; align-items: baseline; margin: 0; padding: 2.4pt 0; }
.toc li.l1 { font-weight: 700; color: #0f2a44; margin-top: 5pt; font-size: 10pt; }
.toc li.l2 { padding-left: 14pt; font-size: 9pt; color: #344054; }
.toc .dots { flex: 1; border-bottom: 0.8pt dotted #98a2b3; margin: 0 5pt; transform: translateY(-3pt); }
.toc .pg { min-width: 16pt; text-align: right; font-variant-numeric: tabular-nums; }
.toc a { color: inherit; }
"""

COVER_CSS = """
@page { size: A4; margin: 0; }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; font-family: Lato, 'Liberation Sans', sans-serif; color: #1d2433; }
.page { width: 210mm; height: 296mm; position: relative; overflow: hidden; }
.band { background: #0f2a44; color: #fff; height: 128mm; padding: 26mm 20mm 0; position: relative; }
.band:after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 3mm; background: linear-gradient(90deg, #f79009, #2e90fa); }
.kicker { font-size: 9.5pt; letter-spacing: 0.32em; font-weight: 700; color: #9fb7d1; text-transform: uppercase; }
h1 { font-size: 38pt; font-weight: 900; margin: 9mm 0 4mm; line-height: 1.05; letter-spacing: -0.01em; }
.sub { font-size: 14pt; color: #d6e2ef; font-weight: 400; max-width: 150mm; }
.conf { position: absolute; top: 26mm; right: 20mm; border: 1pt solid #f97066; color: #fda29b; font-size: 8pt; font-weight: 800; letter-spacing: 0.18em; padding: 2mm 3.5mm; border-radius: 2mm; }
.body { padding: 14mm 20mm 0; }
.meta { width: 100%; border-collapse: collapse; font-size: 9.5pt; }
.meta td { padding: 2.6mm 0; border-bottom: 0.5pt solid #e4e7ec; vertical-align: top; }
.meta td:first-child { width: 42mm; color: #667085; font-weight: 700; text-transform: uppercase; font-size: 7.6pt; letter-spacing: 0.1em; padding-top: 3.2mm; }
h2 { font-size: 9pt; letter-spacing: 0.22em; text-transform: uppercase; color: #667085; margin: 11mm 0 4mm; }
.tiles { display: flex; gap: 3mm; }
.tile { flex: 1; border-radius: 2.5mm; padding: 4mm 3.5mm 3.5mm; color: #fff; }
.tile b { display: block; font-size: 24pt; font-weight: 900; line-height: 1; }
.tile span { font-size: 7.4pt; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; opacity: 0.95; }
.t-critical { background: #7a0916; } .t-high { background: #c4320a; } .t-medium { background: #f79009; } .t-low { background: #2e90fa; } .t-info { background: #667085; }
.outcome { display: flex; gap: 3mm; margin-top: 3mm; }
.outcome div { flex: 1; border: 0.5pt solid #d0d5dd; border-radius: 2.5mm; padding: 3mm 3.5mm; font-size: 8.6pt; color: #344054; }
.outcome b { font-size: 15pt; color: #0f2a44; display: block; }
.foot { position: absolute; bottom: 14mm; left: 20mm; right: 20mm; font-size: 7.8pt; color: #667085; border-top: 0.5pt solid #e4e7ec; padding-top: 3mm; display: flex; justify-content: space-between; }
"""


def front_matter(text):
    meta, body = {}, text
    if text.startswith("---\n"):
        head, body = text[4:].split("\n---\n", 1)
        for line in head.splitlines():
            if ":" in line:
                key, value = line.split(":", 1)
                meta[key.strip()] = value.strip().strip('"')
    return meta, body


def severity_counts(body):
    counts = {}
    for name in ("Critical", "High", "Medium", "Low", "Informational"):
        match = re.search(rf"^\| {name} \| (\d+) \|$", body, re.M)
        counts[name] = int(match.group(1)) if match else 0
    return counts


def decorate(body_html):
    # Badges for severity and status words that fill a whole table cell.
    def cell(match):
        text = match.group(2)
        if text in SEVERITIES:
            return f'{match.group(1)}<span class="sev sev-{SEVERITIES[text]}">{text}</span></td>'
        if text in STATUSES:
            return f'{match.group(1)}<span class="pill pill-{STATUSES[text]}">{text}</span></td>'
        return match.group(0)
    body_html = re.sub(r"(<td>)([^<]+)</td>", cell, body_html)

    # "Severity:" and "Status:" lines inside findings.
    def labelled(match):
        label, word, rest = match.group(1), match.group(2), match.group(3)
        kind = "sev" if label == "Severity" else "pill"
        cls = SEVERITIES.get(word) if kind == "sev" else STATUSES.get(word)
        if not cls:
            return match.group(0)
        return f'<strong>{label}:</strong> <span class="{kind} {kind}-{cls}">{word}</span>{rest}'
    body_html = re.sub(r"<strong>(Severity|Status):</strong> (Critical|High|Medium|Low|Informational|Fixed|Open|Accepted risk|Accepted \(by design\)|Action needed)([^<]*)", labelled, body_html)

    # Key/value tables written with an empty header row.
    body_html = re.sub(r"<table>\s*<thead>\s*<tr>\s*(?:<th></th>\s*)+</tr>\s*</thead>", '<table class="kv">', body_html)

    # A short table is kept on one page rather than split across two.
    def keep(match):
        table = match.group(0)
        short = table.count("<tr") <= 9 and len(re.sub(r"<[^>]+>", "", table)) < 600
        return table.replace("<table", '<table data-keep="1"', 1) if short else table
    body_html = re.sub(r"<table[\s\S]*?</table>", keep, body_html)

    # The findings list: ID and badge columns only as wide as their content.
    body_html = body_html.replace("<table>\n<thead>\n<tr>\n<th>ID</th>\n<th>Title</th>", '<table class="list">\n<thead>\n<tr>\n<th>ID</th>\n<th>Title</th>', 1)

    # Each SEC-nn section becomes a card, bordered in its severity colour.
    parts = re.split(r"(?=<h[12] id=)", body_html)
    out = []
    for part in parts:
        if re.match(r'<h2 id="sec-\d+', part):
            sev = re.search(r"sev sev-(\w+)", part)
            out.append(f'<section class="finding sev-{sev.group(1) if sev else "info"}-b">{part}</section>')
        else:
            out.append(part)
    return "".join(out)


def toc_html(headings, pages):
    items = []
    for level, ident, text in headings:
        page = pages.get(ident, "")
        items.append(f'<li class="l{level}"><a href="#{ident}">{text}</a><span class="dots"></span><span class="pg">{page}</span></li>')
    return f'<section class="toc"><h1 id="contents">Contents</h1><ol>{"".join(items)}</ol></section>'


def page_document(title, toc, body):
    return f"<!DOCTYPE html><html lang='en'><head><meta charset='utf-8'><title>{html.escape(title)}</title><style>{CSS}</style></head><body>{toc}{body}</body></html>"


def cover_document(meta, counts, fixed, remaining):
    rows = [("Date", meta.get("date", "")), ("Version", meta.get("version", "")), ("Revision audited", meta.get("revision", "")),
            ("Prepared for", "MedBid Solutions technical team"), ("Prepared with", "Claude Code: manual review, Semgrep, npm audit, Security Guidance, /security-review"),
            ("Classification", meta.get("classification", ""))]
    meta_rows = "".join(f"<tr><td>{html.escape(k)}</td><td>{html.escape(v)}</td></tr>" for k, v in rows)
    labels = [("Critical", "critical"), ("High", "high"), ("Medium", "medium"), ("Low", "low"), ("Informational", "info")]
    tiles = "".join(f'<div class="tile t-{cls}"><b>{counts[name]}</b><span>{name}</span></div>' for name, cls in labels)
    total = sum(counts.values())
    return f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style>{COVER_CSS}</style></head><body><div class="page">
<div class="band"><div class="kicker">Application Security Assessment</div><div class="conf">CONFIDENTIAL</div>
<h1>{html.escape(meta.get('title', 'Security Audit Report'))}</h1><div class="sub">{html.escape(meta.get('subtitle', ''))}</div></div>
<div class="body"><table class="meta">{meta_rows}</table>
<h2>Findings before remediation ({total})</h2><div class="tiles">{tiles}</div>
<div class="outcome"><div><b>{fixed}</b>fixed and verified by tests and scans</div><div><b>{remaining}</b>remaining: all Low or Informational, each with a recorded decision</div><div><b>0</b>Critical, High or Medium findings remaining</div></div></div>
<div class="foot"><span>Next.js · MongoDB · next-auth</span><span>Evidence-based assessment; not a guarantee that no vulnerabilities exist</span></div>
</div></body></html>"""


def run(cmd):
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        sys.exit(f"failed: {' '.join(cmd)}\n{result.stderr}")
    return result.stdout


def page_texts(pdf):
    count = int(re.search(r"Pages:\s+(\d+)", run(["pdfinfo", str(pdf)])).group(1))
    return [" ".join(run(["pdftotext", "-layout", "-f", str(n), "-l", str(n), str(pdf), "-"]).split()) for n in range(1, count + 1)]


def find_pages(pdf, headings):
    texts = page_texts(pdf)
    norm = lambda s: " ".join(html.unescape(re.sub(r"<[^>]+>", "", s)).split())
    last = norm(headings[-1][2])[:40]
    start = next(i for i, t in enumerate(texts) if last in t) + 1  # first page after the contents
    pages, at = {}, start
    for _, ident, text in headings:
        needle = norm(text)[:40]
        for i in range(at, len(texts)):
            if needle in texts[i]:
                pages[ident] = i + 1
                at = i
                break
    return pages, len(texts)


def main():
    meta, body = front_matter(SRC.read_text(encoding="utf-8"))
    md = markdown.Markdown(extensions=["tables", "toc", "attr_list", "sane_lists", "fenced_code"], extension_configs={"toc": {"toc_depth": "1-2"}})
    body_html = decorate(md.convert(body))
    headings = []

    def walk(tokens):
        for token in tokens:
            headings.append((token["level"], token["id"], token["name"]))
            walk(token["children"])
    walk(md.toc_tokens)

    counts = severity_counts(body)
    fixed = len(re.findall(r"^\| SEC-\d+ \|.*\| Fixed \|$", body, re.M))
    remaining = len(re.findall(r"^\| SEC-\d+ \|", body, re.M)) - fixed

    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        printer = HERE / "print.mjs"
        (tmp / "cover.html").write_text(cover_document(meta, counts, fixed, remaining), encoding="utf-8")
        run(["node", str(printer), str(tmp / "cover.html"), str(tmp / "cover.pdf"), "--plain"])

        # Pass 1 finds where each heading lands; pass 2 prints the contents with those pages.
        body_file = tmp / "body.html"
        body_file.write_text(page_document(meta.get("title", ""), toc_html(headings, {h[1]: "00" for h in headings}), body_html), encoding="utf-8")
        run(["node", str(printer), str(body_file), str(tmp / "body1.pdf"), "--header", HEADER])
        pages, total = find_pages(tmp / "body1.pdf", headings)
        missing = [h[2] for h in headings if h[1] not in pages]
        if missing:
            print("warning: no page found for:", missing, file=sys.stderr)

        body_file.write_text(page_document(meta.get("title", ""), toc_html(headings, pages), body_html), encoding="utf-8")
        run(["node", str(printer), str(body_file), str(tmp / "body.pdf"), "--header", HEADER])
        pages2, total2 = find_pages(tmp / "body.pdf", headings)
        if pages2 != pages:
            sys.exit("page numbers moved between passes; contents would be wrong")
        run(["pdfunite", str(tmp / "cover.pdf"), str(tmp / "body.pdf"), str(OUT)])
    print(f"wrote {OUT} (cover + {total2} numbered pages, {len(headings)} contents entries)")


if __name__ == "__main__":
    main()
