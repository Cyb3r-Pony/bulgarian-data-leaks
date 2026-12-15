#!/usr/bin/env node
// Saves each leak's source page to the Internet Archive (Wayback Machine) so the evidence survives
// when a forum thread / post is deleted.
//
//   node scripts/archive-sources.js --run [--max 20] [--retry]   look up / save snapshots -> archive-results.json
//   node scripts/archive-sources.js --apply                      merge archive-results.json into data.json
//
// Run + apply are separate so a long backfill can never conflict with data.json edits made meanwhile.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const dataPath = path.join(root, 'data.json');
const resultsPath = path.join(root, 'archive-results.json');
const args = process.argv.slice(2);
const flag = n => args.includes(n);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const UA = 'Mozilla/5.0 (compatible; BGDataLeaksArchiver/1.0; +https://bgdataleaks.xyz)';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const today = new Date().toISOString().slice(0, 10);
const SNAPSHOT = /^https:\/\/web\.archive\.org\/web\/\d{14}[a-z_]*\/.+/;

function archivable(url) {
    try {
        const u = new URL(url);
        if (!/^https?:$/.test(u.protocol)) return false;
        if (u.hostname.endsWith('.onion')) return false;        // Internet Archive cannot reach Tor
        if (u.pathname.length <= 1 && !u.search) return false;   // bare homepage (x.com, bf.st...) is not a source
        return true;
    } catch (e) { return false; }
}

async function closest(url) {
    const r = await fetch('https://archive.org/wayback/available?url=' + encodeURIComponent(url), { headers: { 'User-Agent': UA } });
    if (!r.ok) throw new Error('availability HTTP ' + r.status);
    const j = await r.json();
    const c = j.archived_snapshots && j.archived_snapshots.closest;
    return c && c.available && /^2/.test(String(c.status)) ? c.url.replace(/^http:/, 'https:') : null;
}

const IA_AUTH = process.env.IA_ACCESS_KEY && process.env.IA_SECRET_KEY
    ? `LOW ${process.env.IA_ACCESS_KEY}:${process.env.IA_SECRET_KEY}` : null;

// Authenticated Save Page Now API (much higher limits). Enabled when IA_ACCESS_KEY / IA_SECRET_KEY are set.
async function saveAuthenticated(url) {
    const headers = { 'User-Agent': UA, Accept: 'application/json', Authorization: IA_AUTH };
    const r = await fetch('https://web.archive.org/save', {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ url, skip_first_archive: '1' })
    });
    if (r.status === 429) throw new Error('rate limited');
    const job = await r.json().catch(() => ({}));
    if (!job.job_id) return null;
    for (let i = 0; i < 36; i++) {
        await sleep(5000);
        const st = await (await fetch('https://web.archive.org/save/status/' + job.job_id, { headers })).json().catch(() => ({}));
        if (st.status === 'success') return `https://web.archive.org/web/${st.timestamp}/${st.original_url || url}`;
        if (st.status === 'error') return null;
    }
    return null;
}

async function save(url) {
    if (IA_AUTH) return saveAuthenticated(url);
    // Anonymous "Save Page Now": the final URL after redirects is the new snapshot
    const r = await fetch('https://web.archive.org/save/' + url, { headers: { 'User-Agent': UA }, redirect: 'follow' });
    if (r.status === 429) throw new Error('rate limited');
    if (SNAPSHOT.test(r.url)) return r.url;
    const loc = r.headers.get('content-location');
    if (loc && /^\/web\/\d{14}/.test(loc)) return 'https://web.archive.org' + loc;
    return null;
}

async function withRetry(fn, tries = 2) {
    for (let i = 0; i < tries; i++) {
        try { return await fn(); }
        catch (e) { if (i === tries - 1) throw e; await sleep(/rate/.test(e.message) ? 65000 : 8000); }
    }
}

async function run() {
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    const max = parseInt(opt('--max', '20'), 10);
    const results = fs.existsSync(resultsPath) ? JSON.parse(fs.readFileSync(resultsPath, 'utf8')) : {};
    const todo = data.leaks.filter(l => !l.archiveUrl && !results[l.id] && archivable(l.sourceUrl) && (flag('--retry') || !l.archiveFailed));
    console.log(`${todo.length} sources need archiving, processing up to ${max}`);
    let done = 0;
    for (const l of todo.slice(0, max)) {
        done++;
        process.stdout.write(`[${done}] ${l.id}: `);
        try {
            let snap = await withRetry(() => closest(l.sourceUrl));
            let how = 'existing';
            if (!snap) {
                how = 'saved';
                snap = await withRetry(() => save(l.sourceUrl));
                if (!snap) { await sleep(10000); snap = await withRetry(() => closest(l.sourceUrl)); }
            }
            if (snap) { results[l.id] = { archiveUrl: snap }; console.log(how, snap); }
            else { results[l.id] = { failed: today }; console.log('FAILED (no snapshot)'); }
        } catch (e) {
            results[l.id] = { failed: today };
            console.log('FAILED', e.message);
        }
        fs.writeFileSync(resultsPath, JSON.stringify(results, null, 2));
        await sleep(8000); // be gentle: archive.org rate-limits anonymous saves
    }
    console.log('Done.');
}

function apply() {
    if (!fs.existsSync(resultsPath)) { console.log('No archive-results.json, nothing to apply'); return; }
    const results = JSON.parse(fs.readFileSync(resultsPath, 'utf8'));
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    let ok = 0, failed = 0;
    data.leaks.forEach(l => {
        const r = results[l.id];
        if (!r) return;
        if (r.archiveUrl) { l.archiveUrl = r.archiveUrl; delete l.archiveFailed; ok++; }
        else if (r.failed && !l.archiveUrl) { l.archiveFailed = r.failed; failed++; }
    });
    fs.writeFileSync(dataPath, JSON.stringify(data, null, 2) + '\n');
    fs.unlinkSync(resultsPath);
    console.log(`Applied ${ok} archive links, ${failed} failures`);
}

if (flag('--apply')) apply();
else if (flag('--run')) run().catch(e => { console.error(e); process.exit(1); });
else console.log('Usage: --run [--max N] [--retry]  |  --apply');
