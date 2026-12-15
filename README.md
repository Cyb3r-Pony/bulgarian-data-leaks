# Bulgarian Data Leaks — Threat Intelligence Dashboard

## Overview

This project is a publicly available, open-source threat intelligence and awareness dashboard that tracks publicly reported data leaks affecting Bulgarian citizens, organisations and institutions.

The goal is NOT to distribute, trade, store, or expose personally identifiable information (PII), but to:

- Raise awareness of real cyber threats in Bulgaria
- Visualise trends and sectors most affected by breaches
- Provide material for education, research, and CTI training
- Support students and professionals in cybersecurity, OSINT, and incident response fields

This platform is for **educational, research, and defensive cybersecurity purposes only**.

**You can find the website here: https://cyb3r-pony.github.io/bulgarian-data-leaks/**

---

## Project Functionality

- All data is manually curated and reviewed before being added
- Collects publicly available information about data breach incidents
- Categorises them by economic sector
- Visualises:
  - Number of total leaks
  - Public vs private sector
  - Most-targeted industries
- Provides reference links to original sources (forums, news, disclosures)
- Displays visual evidence only if it is publicly accessible elsewhere

No leaked databases, passwords, or private personal data are hosted, distributed, or stored here.

---

## Disclaimer

This project is intended for **defensive cybersecurity research and awareness only**.

It does NOT:
- Host leaked databases
- Sell data
- Distribute personal information
- Facilitate exploitation

All information is derived from **public sources** and is presented for analytical and educational use.

If you believe any content should be removed, contact the repository owner.

---

## Author

Created by a cybersecurity enthusiast with a focus on:
- Threat Intelligence
- OSINT
- Digital forensics
- Incident analysis

Built for learning, awareness, and professional portfolio demonstration.

---

**The project is inspired by: https://bg-leaks.xyz/**


---

## Pages

- `index.html` — Leaks (search, filters, sort, grid / timeline view)
- `statistics.html` — leaks by sector, most active threat actors, leaks per month
- `about.html` — purpose, method, legal disclaimer

## Adding or editing leaks

`data.json` is the **single source of truth**. Edit it (new entries need `name`, `sector`, `economicSector`, `threatActor`, `date`, `sourceUrl`; optional: `domain`, `records`, `dataTypes`, `evidenceImages`), then:

```bash
node scripts/build-data.js --touch   # validates, regenerates data.js + SEO list, stamps "last updated"
```

Evidence screenshots: put a WebP (max ~1800px wide) in `images/` and a ~480px-wide copy in `images/thumbs/` with the same file name.

On every push that changes `data.json`, GitHub Actions re-runs the build and adds archive.org snapshots (`archiveUrl`) for new sources.

### Archiving sources (archive.org)

- Automatic for new entries (workflow **Archive sources**).
- Backfill: *Actions → Archive sources → Run workflow* (set `max` to e.g. `300`).
- Optional: add repository secrets `IA_ACCESS_KEY` / `IA_SECRET_KEY` (from https://archive.org/account/s3.php) to use the authenticated API with far higher limits.
