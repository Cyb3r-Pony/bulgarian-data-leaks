#!/usr/bin/env node
// Builds data.js (and refreshes the sitemap date) from data.json - the single source of truth.
// Usage: node scripts/build-data.js [--touch]   (--touch sets lastUpdated to today, UTC)
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const jsonPath = path.join(root, 'data.json');
const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
const leaks = data.leaks;
const touch = process.argv.includes('--touch');
const today = new Date().toISOString().slice(0, 10);
if (touch || !data.lastUpdated) data.lastUpdated = today;

const slug = s => (s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40).replace(/-$/, '')) || 'leak';
const used = new Set(leaks.map(l => l.id).filter(Boolean));
const seen = new Set();
const errors = [];
leaks.forEach((l, i) => {
    if (!l.id) {
        const base = slug(l.domain || l.name); let id = base, n = 2;
        while (used.has(id)) id = `${base}-${n++}`;
        l.id = id; used.add(id);
    }
    if (seen.has(l.id)) errors.push(`duplicate id: ${l.id}`);
    seen.add(l.id);
    const where = `#${i} ${l.name}`;
    if (!l.name) errors.push(`${where}: missing name`);
    if (!['public', 'private'].includes(l.sector)) errors.push(`${where}: sector must be public/private`);
    if (l.date && l.date !== 'Unknown' && !/^\d{4}(-\d{2}(-\d{2})?)?$/.test(l.date)) errors.push(`${where}: bad date "${l.date}"`);
    if (l.archiveUrl != null && !/^https:\/\/web\.archive\.org\//.test(l.archiveUrl)) errors.push(`${where}: archiveUrl must be a web.archive.org URL`);
    if (l.records != null && typeof l.records !== 'number') errors.push(`${where}: records must be a number`);
    if (l.dataTypes != null && !Array.isArray(l.dataTypes)) errors.push(`${where}: dataTypes must be an array`);
    (l.evidenceImages || []).forEach(p => {
        if (!fs.existsSync(path.join(root, p))) errors.push(`${where}: missing image ${p}`);
        const th = path.join(root, 'images/thumbs', path.basename(p));
        if (!fs.existsSync(th)) errors.push(`${where}: missing thumbnail images/thumbs/${path.basename(p)}`);
    });
});
if (errors.length) { console.error('Data validation failed:\n - ' + errors.join('\n - ')); process.exit(1); }

data.count = leaks.length;
fs.writeFileSync(jsonPath, JSON.stringify({ lastUpdated: data.lastUpdated, count: data.count, leaks }, null, 2) + '\n');
fs.writeFileSync(path.join(root, 'data.js'),
`// AUTO-GENERATED from data.json by scripts/build-data.js - DO NOT EDIT BY HAND.
// Edit data.json, then run: node scripts/build-data.js
const LAST_UPDATED = ${JSON.stringify(data.lastUpdated)};

const leaks = ${JSON.stringify(leaks, null, 4)};
`);
const sm = path.join(root, 'sitemap.xml');
if (fs.existsSync(sm)) fs.writeFileSync(sm, fs.readFileSync(sm, 'utf8').replace(/<lastmod>[^<]*<\/lastmod>/g, `<lastmod>${data.lastUpdated}</lastmod>`));
// ---- HTML post-processing: crawlable fallback list, dateModified, cache-busting ----
const crypto = require('crypto');
const esc = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmt = d => { const p = (d || '').split('-'); return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : p.length === 2 ? `${p[1]}/${p[0]}` : (d || 'Unknown'); };
const newest = [...leaks].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
const seoList = '<!-- SEO-LIST:START -->\n<noscript>\n<section class="seo-list">\n<h2>Bulgaria data leaks database: ' + leaks.length + ' tracked leaks</h2>\n<ul>\n' +
    newest.map(l => `<li><strong>${esc(l.name)}</strong>${l.domain ? ' (' + esc(l.domain) + ')' : ''} &mdash; ${l.sector} sector, ${esc(l.economicSector)}; threat actor: ${esc(l.threatActor)}; date: ${esc(fmt(l.date))}${l.records ? '; records: ' + l.records.toLocaleString('en-US') : ''}</li>`).join('\n') +
    '\n</ul>\n</section>\n</noscript>\n<!-- SEO-LIST:END -->';
const hashOf = f => crypto.createHash('md5').update(fs.readFileSync(path.join(root, f))).digest('hex').slice(0, 8);
const assets = ['style.css', 'data.js', 'app.js'].map(f => [f, hashOf(f)]);
['index.html', 'statistics.html', 'about.html'].forEach(page => {
    const file = path.join(root, page);
    if (!fs.existsSync(file)) return;
    let html = fs.readFileSync(file, 'utf8');
    if (page === 'index.html') html = html.replace(/<!-- SEO-LIST:START -->[\s\S]*?<!-- SEO-LIST:END -->/, seoList);
    html = html.replace(/"dateModified": "[^"]*"/, `"dateModified": "${data.lastUpdated}"`);
    assets.forEach(([f, h]) => {
        html = html.replace(new RegExp(`(["'])${f.replace('.', '\\.')}(\\?v=[a-f0-9]+)?(["'])`), `$1${f}?v=${h}$3`);
    });
    fs.writeFileSync(file, html);
});
console.log(`Built data.js: ${leaks.length} leaks, lastUpdated ${data.lastUpdated}`);
