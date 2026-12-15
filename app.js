let currentLang = (function () { try { return localStorage.getItem('bgdl-lang') === 'bg' ? 'bg' : 'en'; } catch (e) { return 'en'; } })();
let currentFilter = 'all';
let searchQuery = '';
let currentSort = 'date-desc';
let currentView = 'grid'; // 'grid' | 'timeline'

// Privacy-friendly analytics (GoatCounter): custom events; silently ignored if the script is blocked/not loaded
function trackEvent(path, title) {
    try {
        if (window.goatcounter && typeof window.goatcounter.count === 'function') {
            window.goatcounter.count({ path: path, title: title || path, event: true });
        }
    } catch (e) {}
}

function toggleSection(id) {
    const section = document.getElementById('section' + id.charAt(0).toUpperCase() + id.slice(1));
    if (!section) return;
    const collapsed = section.classList.toggle('collapsed');
    const btn = section.querySelector('.stats-toggle');
    if (btn) {
        btn.setAttribute('aria-expanded', String(!collapsed));
        btn.title = collapsed ? 'Expand section' : 'Collapse section';
    }
    try { localStorage.setItem('bgdl-section-' + id, collapsed ? '0' : '1'); } catch(e) {}
}

function restoreSections() {
    ['sector', 'actors', 'timeline'].forEach(id => {
        try {
            const val = localStorage.getItem('bgdl-section-' + id);
            if (val === '0') {
                const section = document.getElementById('section' + id.charAt(0).toUpperCase() + id.slice(1));
                if (section) {
                    section.classList.add('collapsed');
                    const btn = section.querySelector('.stats-toggle');
                    if (btn) { btn.setAttribute('aria-expanded', 'false'); btn.title = 'Expand section'; }
                }
            }
        } catch(e) {}
    });
}

function toggleTheme() {
    const isLight = document.body.classList.toggle('light');
    document.getElementById('themeToggle').textContent = isLight ? '☽' : '☀';
    document.documentElement.style.setProperty('--sb-track', isLight ? '#d0d6e4' : '#0d0f14');
    try { localStorage.setItem('bgdl-theme', isLight ? 'light' : 'dark'); } catch(e) {}
    trackEvent('theme/' + (isLight ? 'light' : 'dark'), 'Theme: ' + (isLight ? 'light' : 'dark'));
}

// Format date from YYYY-MM-DD / YYYY-MM / YYYY to DD/MM/YYYY
function formatDate(dateStr) {
    if (!dateStr || dateStr === 'Unknown') return dateStr;
    const parts = dateStr.trim().split('-');
    if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
    if (parts.length === 2) return `${parts[1]}/${parts[0]}`;
    return parts[0]; // year only
}

const translations = {
    en: {
        mainTitle: 'BULGARIAN DATA LEAKS',
        headerEyebrow: '// THREAT INTELLIGENCE DATABASE',
        headerStatus: 'LIVE MONITORING',
        description: 'Searchable database of data leaks in Bulgaria — tracking breaches, ransomware victims and leaked databases that expose the personal data of Bulgarian citizens and the internal documents of organisations',
        poweredBy: 'Powered by Claude Sonnet 4.5 by Anthropic',
        btnAll: 'All Leaks',
        btnPublic: 'Public Sector',
        btnPrivate: 'Private Sector',
        langBtn: 'БГ',
        public: 'Public',
        private: 'Private',
        threatActor: 'Threat Actor',
        date: 'Date',
        source: 'Source',
        evidence: 'Evidence',
        viewSource: 'View Source',
        evidencePlaceholder: 'Evidence Image',
        noLeaks: 'No leaks found in this category',
        statsTitle: 'Data Leaks by Economic Sector',
        statsEyebrow: '// SECTOR ANALYSIS',
        statsSubtitle: 'Distribution of tracked breaches across industries',
        sectorsTracked: 'sectors tracked',
        mostAffected: 'Most affected',
        disclaimerTitle: 'Legal Disclaimer',
        disclaimerText: 'This website does not engage in the acquisition, exfiltration, downloading, possession, hosting, access, consultation, redistribution, or disclosure of unlawfully obtained data. This platform indexes only publicly visible information posted by ransomware operators and open web sources without accessing or obtaining the underlying stolen content. The service is provided to support public awareness, legitimate research, and cyber-resilience. No stolen personal or confidential data is collected or distributed via this site.',
        totalLabel: 'Total Leaks',
        publicLabel: 'Public Sector',
        privateLabel: 'Private Sector',
        searchTitle: 'Search for Company',
        searchPlaceholder: 'Enter company name or domain...',
        searchResults: 'results found',
        noResults: 'No companies found matching your search',
        btnGrid: 'Grid',
        btnTimeline: 'Timeline',
        lastUpdated: 'Last updated',
        prevPage: '← Prev',
        nextPage: 'Next →',
        timelineEyebrow: '// BREACH TIMELINE',
        timelineTitle: 'Leaks per Month',
        timelineSubtitle: 'Monthly breach frequency over time',
        records: 'Records',
        dataTypes: 'Data',
        copyLink: 'Copy link',
        linkCopied: 'Link copied',
        reportLeak: 'Report a leak',
        sortBy: 'Sort by',
        sortNewest: 'Newest first',
        sortOldest: 'Oldest first',
        sortRecords: 'Most records',
        sortName: 'Name A–Z',
        actorsEyebrow: '// THREAT ACTORS',
        actorsTitle: 'Most Active Threat Actors',
        actorsSubtitle: 'Groups and forum members behind the most tracked leaks',
        actorsTracked: 'actors tracked',
        topActor: 'Most active',
        unattributed: 'unattributed',
        clickToSearch: 'Click to filter leaks',
        navLeaks: 'Leaks',
        navStats: 'Statistics',
        navAbout: 'About',
        archived: 'Archived',
        archivedTitle: 'Open the archived snapshot (archive.org)',
        feedLink: 'Open data (JSON)',
        footerNote: 'BG Data Leaks — for awareness, research and defence. See the Legal Disclaimer on the About page.',
        statsPageEyebrow: '// STATISTICS',
        statsPageTitle: 'LEAK STATISTICS',
        statsPageSubtitle: 'Sectors, threat actors and breach activity across all tracked Bulgarian data leaks',
        aboutEyebrow: '// ABOUT',
        aboutTitle: 'ABOUT BG DATA LEAKS',
        aboutSubtitle: 'A public, defensive threat-intelligence resource for Bulgaria',
        purposeTitle: 'Our purpose',
        purposeP1: 'BG Data Leaks exists to inform the Bulgarian cybersecurity community and to strengthen cyber threat intelligence (CTI) in the country. By collecting publicly reported breaches in one searchable database, we make it easier for security teams, researchers, journalists and students to see who is being targeted, by whom, and how.',
        purposeP2: 'Visibility drives defence: organisations can check whether they or their suppliers have been exposed, analysts can spot trends across sectors and threat actors, and citizens can better understand the risks to their personal data.',
        howTitle: 'How it works',
        howText: 'Every entry is curated by hand from publicly visible sources such as ransomware leak sites, underground forums and news reports. Each card links to its original source, lists the threat actor, date and, where known, the number of records and the types of data exposed. The full dataset is available as an open JSON feed.',
        contributeTitle: 'Contribute',
        contributeText: 'Know about a leak that is missing, or spotted a mistake? Report it through our public form. Please share only public information about the incident, never the stolen data itself.',
        contributeBtn: 'Report a leak',
        privacyTitle: 'Privacy',
        privacyText: 'This site uses GoatCounter, a free and open-source, privacy-friendly analytics tool. It sets no cookies, does not track you across sites and stores no personal data. We only see aggregate page views, referrers, countries and the search terms typed into the search box, which helps us improve the database.'
    },
    bg: {
        mainTitle: 'ИЗТИЧАНЕ НА ДАННИ В БЪЛГАРИЯ',
        headerEyebrow: '// БАЗА ДАННИ ЗА КИБЕРЗАПЛАХИ',
        headerStatus: 'НАБЛЮДЕНИЕ НА ЖИВО',
        description: 'База данни с изтичания на данни в България — проследяване на пробиви, жертви на рансъмуер и изтекли бази данни, които разкриват личните данни на български граждани и вътрешни документи на организации',
        poweredBy: 'Създадено с Claude Sonnet 4.5 от Anthropic',
        btnAll: 'Всички Изтичания',
        btnPublic: 'Публичен Сектор',
        btnPrivate: 'Частен Сектор',
        langBtn: 'EN',
        public: 'Публичен',
        private: 'Частен',
        threatActor: 'Заплаха',
        date: 'Дата',
        source: 'Източник',
        evidence: 'Доказателства',
        viewSource: 'Виж Източник',
        evidencePlaceholder: 'Доказателствена Снимка',
        noLeaks: 'Няма изтичания в тази категория',
        statsTitle: 'Изтичания по Икономически Сектор',
        statsEyebrow: '// АНАЛИЗ ПО СЕКТОРИ',
        statsSubtitle: 'Разпределение на проследените пробиви по индустрии',
        sectorsTracked: 'проследени сектора',
        mostAffected: 'Най-засегнат',
        disclaimerTitle: 'Правна Декларация',
        disclaimerText: 'Този уебсайт не се занимава с придобиване, изтичане, изтегляне, притежание, хостинг, достъп, консултиране, преразпространение або разкриване на незаконно получени данни. Тази платформа индексира само публично видима информация, публикувана от операторите на рансъмуер и отворени уеб източници, без да осъществява достъп или да получава основното откраднато съдържание. Услугата се предоставя в подкрепа на обществената осведоменост, легитимни изследвания и киберустойчивост. Никакви откраднати лични или поверителни данни не се събират или разпространяват чрез този сайт.',
        totalLabel: 'Всички Изтичания',
        publicLabel: 'Публичен Сектор',
        privateLabel: 'Частен Сектор',
        searchTitle: 'Търсене на Компания',
        searchPlaceholder: 'Въведете име или домейн...',
        searchResults: 'намерени резултата',
        noResults: 'Няма намерени компании',
        btnGrid: 'Решетка',
        btnTimeline: 'Времева линия',
        lastUpdated: 'Последна актуализация',
        prevPage: '← Предишна',
        nextPage: 'Следваща →',
        timelineEyebrow: '// ВРЕМЕВА ЛИНИЯ',
        timelineTitle: 'Изтичания по Месец',
        timelineSubtitle: 'Месечна честота на пробивите',
        records: 'Записи',
        dataTypes: 'Данни',
        copyLink: 'Копирай линк',
        linkCopied: 'Линкът е копиран',
        reportLeak: 'Подай изтичане',
        sortBy: 'Подреди по',
        sortNewest: 'Най-нови',
        sortOldest: 'Най-стари',
        sortRecords: 'Най-много записи',
        sortName: 'Име А–Я',
        actorsEyebrow: '// ЗАПЛАХИ',
        actorsTitle: 'Най-активни извършители',
        actorsSubtitle: 'Групи и форумни потребители зад най-много изтичания',
        actorsTracked: 'проследени извършители',
        topActor: 'Най-активен',
        unattributed: 'без извършител',
        clickToSearch: 'Кликни за филтриране',
        navLeaks: 'Изтичания',
        navStats: 'Статистика',
        navAbout: 'За проекта',
        archived: 'Архив',
        archivedTitle: 'Отвори архивирано копие (archive.org)',
        feedLink: 'Отворени данни (JSON)',
        footerNote: 'BG Data Leaks — за осведоменост, изследвания и защита. Вижте правната декларация на страницата „За проекта“.',
        statsPageEyebrow: '// СТАТИСТИКА',
        statsPageTitle: 'СТАТИСТИКА НА ИЗТИЧАНИЯТА',
        statsPageSubtitle: 'Сектори, извършители и активност на пробивите във всички проследени български изтичания',
        aboutEyebrow: '// ЗА ПРОЕКТА',
        aboutTitle: 'ЗА BG DATA LEAKS',
        aboutSubtitle: 'Публичен защитен ресурс за киберзаплахи в България',
        purposeTitle: 'Нашата цел',
        purposeP1: 'BG Data Leaks съществува, за да информира българската общност по киберсигурност и да подобри разузнаването на киберзаплахи (CTI) у нас. Като събира публично съобщени пробиви в една база данни с търсене, проектът улеснява екипите по сигурност, изследователите, журналистите и студентите да видят кои са целите, кой стои зад атаките и как се случват.',
        purposeP2: 'Прозрачността подпомага защитата: организациите могат да проверят дали те или техни доставчици са засегнати, анализаторите виждат тенденции по сектори и извършители, а гражданите по-добре разбират рисковете за личните си данни.',
        howTitle: 'Как работи',
        howText: 'Всеки запис се подготвя ръчно от публично достъпни източници — сайтове на рансъмуер групи, подземни форуми и новини. Всяка карта води към оригиналния източник и показва извършителя, датата и, когато е известно, броя записи и вида изложени данни. Целият набор от данни е достъпен като отворен JSON файл.',
        contributeTitle: 'Участвай',
        contributeText: 'Знаете за изтичане, което липсва, или сте открили грешка? Подайте сигнал чрез публичната форма. Моля, споделяйте само публична информация за инцидента, никога самите откраднати данни.',
        contributeBtn: 'Подай изтичане',
        privacyTitle: 'Поверителност',
        privacyText: 'Този сайт използва GoatCounter — безплатен инструмент с отворен код за анализ, съобразен с поверителността. Не използва бисквитки, не ви проследява между сайтове и не съхранява лични данни. Виждаме само обобщени посещения, източници, държави и термините, търсени в полето за търсене, което ни помага да подобряваме базата данни.'
    }
};

// Leaks data - now loaded from data.js
// The leaks array is defined globally in data.js and contains all leak data

/**
 * Normalize and expand economic sector strings into an array of standardized sector labels.
 * Handles single sectors, multi-sector strings (separated by &), and special cases.
 * 
 * @param {string} rawSectorString - The raw economic sector field from data
 * @returns {string[]} - Array of normalized sector labels
 */
function normalizeAndExpandSectors(rawSectorString) {
    // Handle null/undefined/empty cases
    if (!rawSectorString || rawSectorString.trim() === '') {
        return ['Other'];
    }

    const raw = rawSectorString.trim();

    // Special case: domain list pattern - starts with [ and contains .bg domains
    if (raw.startsWith('[') && raw.includes('.bg')) {
        // This represents multiple Bulgarian e-commerce/media sites
        return ['Commerce', 'Media'];
    }

    // Split on & to handle multi-sector fields
    const parts = raw.split('&').map(part => part.trim()).filter(part => part);

    // Normalize each part
    const normalized = parts.map(part => {
        const lower = part.toLowerCase();

        // Normalize Public variations to "Public administration"
        if (lower === 'public' || lower === 'public sector' || lower === 'public sector ') {
            return 'Public administration';
        }

        // Normalize Energy variations to "Energy"
        if (lower === 'energy' || lower === 'energy sector') {
            return 'Energy';
        }

        // Combine E-commerce + Retail → Commerce
        if (lower === 'e-commerce' || lower === 'ecommerce' || lower === 'retail') {
            return 'Commerce';
        }

        // Combine IT + Telecom + Technology variations → IT & Telecom
        if (lower === 'it' || lower === 'telecommunication' || lower === 'telecom' ||
            lower === 'technology' || lower === 'technology & telecom' ||
            lower === 'it & telecom') {
            return 'IT & Telecom';
        }

        // Combine Pharmaceutical + Healthcare + Pharma → Healthcare & Pharma
        if (lower === 'pharmaceutical' || lower === 'healthcare' || lower === 'pharma') {
            return 'Healthcare & Pharma';
        }

        // Combine Logistics + Manufacturing → Industrial & Supply Chain
        if (lower === 'logistics' || lower === 'manufacturing') {
            return 'Industrial & Supply Chain';
        }

        // Rename Services → General Services
        if (lower === 'services' || lower === 'tourism') {
            return 'General Services';
        }

        // Return trimmed version with first letter capitalized for consistency
        return part.trim();
    });

    // Remove duplicates and return
    return [...new Set(normalized)];
}

// NOTE: The old loadLeaksData() and processLeak() functions have been removed.
// Data is now loaded directly from data.js which defines the global leaks array.
// The text file data/data.txt is no longer used.

function toggleLanguage() {
    currentLang = currentLang === 'en' ? 'bg' : 'en';
    try { localStorage.setItem('bgdl-lang', currentLang); } catch (e) {}
    trackEvent('lang/' + currentLang, 'Language: ' + currentLang);
    updateTranslations();
}

const TEXT_KEYS = [
    'mainTitle', 'headerEyebrow', 'headerStatus', 'description', 'btnAll', 'btnPublic', 'btnPrivate', 'langBtn',
    'statsTitle', 'statsEyebrow', 'statsSubtitle', 'totalLabel', 'publicLabel', 'privateLabel', 'searchTitle',
    'btnGrid', 'btnTimeline', 'timelineEyebrow', 'timelineTitle', 'timelineSubtitle',
    'actorsEyebrow', 'actorsTitle', 'actorsSubtitle',
    'navLeaks', 'navStats', 'navAbout', 'footerNote',
    'statsPageEyebrow', 'statsPageTitle', 'statsPageSubtitle',
    'aboutEyebrow', 'aboutTitle', 'aboutSubtitle', 'purposeTitle', 'purposeP1', 'purposeP2',
    'howTitle', 'howText', 'contributeTitle', 'contributeText', 'contributeBtn', 'privacyTitle', 'privacyText',
    'disclaimerTitle', 'disclaimerText'
];
// element id -> translation key, where they differ
const TEXT_ALIASES = {
    btnReport: 'reportLeak', sortLabel: 'sortBy',
    optNewest: 'sortNewest', optOldest: 'sortOldest', optRecords: 'sortRecords', optName: 'sortName'
};

function setText(id, value) {
    const el = document.getElementById(id);
    if (!el || value === undefined) return;
    el.textContent = value;
    if (el.hasAttribute('data-text')) el.setAttribute('data-text', value);
}

function updateTranslations() {
    const t = translations[currentLang];
    TEXT_KEYS.forEach(k => setText(k, t[k]));
    Object.keys(TEXT_ALIASES).forEach(id => setText(id, t[TEXT_ALIASES[id]]));
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const v = t[el.getAttribute('data-i18n')];
        if (v !== undefined) el.textContent = v;
    });
    const search = document.getElementById('searchInput');
    if (search) search.placeholder = t.searchPlaceholder;
    document.documentElement.lang = currentLang;
    if (typeof leaks !== 'undefined') {
        setLastUpdated();
        renderLeaks();
        renderChart();
        renderActorsChart();
    }
}

function animateCounter(element, target, duration = 2000) {
    let start = 0;
    const increment = target / (duration / 16);
    const timer = setInterval(() => {
        start += increment;
        if (start >= target) {
            element.textContent = target;
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(start);
        }
    }, 16);
}

function updateCounters() {
    if (!document.getElementById('totalCounter')) return;
    const total = leaks.length;
    const publicCount = leaks.filter(l => l.sector === 'public').length;
    const privateCount = leaks.filter(l => l.sector === 'private').length;

    animateCounter(document.getElementById('totalCounter'), total);
    animateCounter(document.getElementById('publicCounter'), publicCount);
    animateCounter(document.getElementById('privateCounter'), privateCount);
}

function handleSearch() {
    searchQuery = document.getElementById('searchInput').value.toLowerCase();
    clearTimeout(handleSearch._t);
    handleSearch._t = setTimeout(function () {
        if (searchQuery.length >= 3) trackEvent('search/' + searchQuery.slice(0, 60), 'Search: ' + searchQuery.slice(0, 60));
    }, 1500);
    renderLeaks();
}

function filterLeaks(filter) {
    currentFilter = filter;
    const buttons = document.querySelectorAll('.filter-group .btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.closest('.btn').classList.add('active');
    renderLeaks();
}

function toggleView(view) {
    currentView = view;
    document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
    const target = document.getElementById(view === 'grid' ? 'viewGrid' : 'viewTimeline');
    if (target) target.classList.add('active');
    renderLeaks();
}

function thumbPath(p) {
    return p.replace(/(^|\/)([^\/]+)$/, '$1thumbs/$2');
}

function fmtNum(n) {
    return Number(n).toLocaleString('en-US');
}

const MAX_THUMBS = 3;

function buildLeakCard(leak, t) {
    const imgs = (leak.evidenceImages || []).filter(Boolean);
    const thumbs = imgs.slice(0, MAX_THUMBS).map((p, i) => {
        const more = (i === MAX_THUMBS - 1 && imgs.length > MAX_THUMBS)
            ? `<span class="ev-more">+${imgs.length - MAX_THUMBS}</span>` : '';
        return `<button type="button" class="ev-thumb" data-leak="${leak.id}" data-i="${i}" aria-label="${t.evidence} ${i + 1}">
                    <img src="${thumbPath(p)}" alt="" loading="lazy" decoding="async">${more}<span class="ev-zoom" aria-hidden="true">⤢</span>
                </button>`;
    }).join('');
    const recordsRow = leak.records ? `
                <div class="info-row">
                    <span class="info-label">${t.records}:</span>
                    <span class="info-value records-value">${fmtNum(leak.records)}</span>
                </div>` : '';
    const dataRow = (leak.dataTypes && leak.dataTypes.length) ? `
                <div class="info-row">
                    <span class="info-label">${t.dataTypes}:</span>
                    <span class="info-value data-chips">${leak.dataTypes.map(d => `<span class="data-chip">${escapeHtml(d)}</span>`).join('')}</span>
                </div>` : '';
    return `
        <div class="leak-card" id="leak-${leak.id}">
            <div class="leak-header">
                <div>
                    <div class="leak-title">${leak.name}</div>
                    ${leak.domain ? `<div class="leak-domain">${leak.domain}</div>` : ''}
                </div>
                <div>
                    <div class="sector-badge ${leak.sector}">${t[leak.sector]}</div>
                    <div class="economic-sector">${leak.economicSector}</div>
                </div>
            </div>
            <div class="leak-info">
                <div class="info-row">
                    <span class="info-label">${t.threatActor}:</span>
                    <span class="info-value threat-actor">${leak.threatActor}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">${t.date}:</span>
                    <span class="info-value">${formatDate(leak.date)}</span>
                </div>${recordsRow}${dataRow}
            </div>
            ${imgs.length ? `
            <div class="evidence-section">
                <div class="evidence-title">${t.evidence} <span class="evidence-count">${imgs.length}</span></div>
                <div class="ev-thumbs">${thumbs}</div>
            </div>` : ''}
            <div class="leak-actions">
                <div class="leak-actions-main">
                    <a href="${leak.sourceUrl}" target="_blank" rel="noopener noreferrer" class="source-link">${t.viewSource} →</a>
                    ${leak.archiveUrl ? `<a href="${leak.archiveUrl}" target="_blank" rel="noopener noreferrer" class="archive-link" title="${t.archivedTitle}">↺ ${t.archived}</a>` : ''}
                </div>
                <button type="button" class="share-btn" data-id="${leak.id}" title="${t.copyLink}" aria-label="${t.copyLink}">
                    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
                </button>
            </div>
        </div>
    `;
}

function hasDate(l) { return l.date && l.date !== 'Unknown' && l.date.trim() !== ''; }

function getFilteredSorted() {
    let filtered = currentFilter === 'all' ? [...leaks] : leaks.filter(l => l.sector === currentFilter);
    if (searchQuery) {
        filtered = filtered.filter(l =>
            l.name.toLowerCase().includes(searchQuery) ||
            (l.domain || '').toLowerCase().includes(searchQuery) ||
            (l.threatActor || '').toLowerCase().includes(searchQuery) ||
            (l.dataTypes || []).some(d => d.toLowerCase().includes(searchQuery))
        );
    }
    const byDateDesc = (a, b) => {
        if (!hasDate(a) && !hasDate(b)) return 0;
        if (!hasDate(a)) return 1;
        if (!hasDate(b)) return -1;
        return new Date(b.date) - new Date(a.date);
    };
    const byDateAsc = (a, b) => {
        if (!hasDate(a) && !hasDate(b)) return 0;
        if (!hasDate(a)) return 1;
        if (!hasDate(b)) return -1;
        return new Date(a.date) - new Date(b.date);
    };
    if (currentSort === 'date-asc') filtered.sort(byDateAsc);
    else if (currentSort === 'records-desc') filtered.sort((a, b) => (b.records || 0) - (a.records || 0) || byDateDesc(a, b));
    else if (currentSort === 'name-asc') filtered.sort((a, b) => a.name.localeCompare(b.name));
    else filtered.sort(byDateDesc);
    return filtered;
}

function setSort(value) {
    currentSort = value;
    renderLeaks();
}

function renderLeaks() {
    const t = translations[currentLang];
    const container = document.getElementById('leaksContainer');
    if (!container) return;
    const filtered = getFilteredSorted();

    // Update search results count
    const resultsElement = document.getElementById('searchResults');
    if (searchQuery) {
        resultsElement.innerHTML = `<span>${filtered.length}</span> ${t.searchResults}`;
    } else {
        resultsElement.textContent = '';
    }

    if (filtered.length === 0) {
        container.innerHTML = `<div class="no-leaks">${searchQuery ? t.noResults : t.noLeaks}</div>`;
        return;
    }

    if (currentView === 'timeline') {
        container.classList.remove('leak-grid');
        container.classList.add('leak-timeline-host');
        renderTimelineView(filtered, container, t);
        updateURL();
        return;
    }
    // Grid mode
    container.classList.add('leak-grid');
    container.classList.remove('leak-timeline-host');

    // Grid view: show all cards
    container.innerHTML = filtered.map(leak => buildLeakCard(leak, t)).join('');
    updateURL();
}

function renderTimelineView(filtered, container, t) {
    const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const monthNamesFull = ['January','February','March','April','May','June','July','August','September','October','November','December'];

    // Group by year-month key
    const groups = {};
    filtered.forEach(leak => {
        const d = leak.date || '';
        const parts = d.split('-');
        const year = parts[0] || 'Unknown';
        const month = parts[1] ? parts[1].padStart(2, '0') : '00';
        const key = `${year}-${month}`;
        if (!groups[key]) groups[key] = { year, month, leaks: [] };
        groups[key].leaks.push(leak);
    });

    // Sort newest first (left-to-right: newest on left)
    const sortedKeys = Object.keys(groups).sort((a, b) => b.localeCompare(a));
    if (!sortedKeys.length) { container.innerHTML = '<div class="no-leaks">No data</div>'; return; }

    const maxCount = Math.max(...sortedKeys.map(k => groups[k].leaks.length));
    const BAR_MAX_PX = 110; // max bar height in pixels

    // Build columns HTML
    const cols = sortedKeys.map((key, idx) => {
        const g = groups[key];
        const mIdx = parseInt(g.month, 10) - 1;
        const mShort = g.month === '00' ? '?' : (monthNames[mIdx] || g.month).toUpperCase();
        const mFull  = g.month === '00' ? 'Unknown' : (monthNamesFull[mIdx] || g.month);
        const barH = maxCount ? Math.max(6, Math.round((g.leaks.length / maxCount) * BAR_MAX_PX)) : 6;
        const isBig = g.leaks.length === maxCount;

        const MAX_VISIBLE = 7;
        const extra = g.leaks.length - MAX_VISIBLE;
        const leaksHtml = g.leaks.map((l, i) => `
            <div class="htl-leak-item${i >= MAX_VISIBLE ? ' htl-extra' : ''}">
                <span class="htl-leak-dot sector-${l.sector}"></span>
                <span class="htl-leak-name" title="${l.name}">${l.name}</span>
            </div>`).join('') + (extra > 0
            ? `<button class="htl-more" onclick="toggleTimelineMore(this)" data-extra="${extra}">+ ${extra} more</button>`
            : '');

        return `
        <div class="htl-col${isBig ? ' htl-col--peak' : ''}" data-key="${key}">
            <div class="htl-upper">
                <div class="htl-month-label"><span class="htl-mon">${mShort}</span><span class="htl-yr">${g.year}</span></div>
                <div class="htl-count-badge">${g.leaks.length}</div>
                <div class="htl-bar-wrap">
                    <div class="htl-bar" style="height:${barH}px" data-count="${g.leaks.length}"></div>
                </div>
            </div>
            <div class="htl-node-row">
                <div class="htl-connector htl-connector--left"></div>
                <div class="htl-dot" title="${mFull} ${g.year} · ${g.leaks.length} breach${g.leaks.length !== 1 ? 'es' : ''}"></div>
                <div class="htl-connector htl-connector--right"></div>
            </div>
            <div class="htl-lower">
                <div class="htl-leaks-list">${leaksHtml}</div>
            </div>
        </div>`;
    }).join('');

    container.innerHTML = `
        <div class="htl-wrapper">
            <div class="htl-scroll-area">
                <div class="htl-cols">${cols}</div>
            </div>
            <div class="htl-scroll-hint" aria-hidden="true">
                <span>← scroll</span>
            </div>
        </div>`;
}

function toggleTimelineMore(btn) {
    const list = btn.closest('.htl-leaks-list');
    const open = list.classList.toggle('expanded');
    btn.textContent = open ? 'Show less' : `+ ${btn.dataset.extra} more`;
}

function getLastUpdated() {
    if (typeof LAST_UPDATED !== 'undefined' && LAST_UPDATED) return LAST_UPDATED;
    const dates = leaks
        .filter(l => l.date && l.date !== 'Unknown' && l.date.trim() !== '' && /^\d{4}/.test(l.date))
        .map(l => l.date);
    if (!dates.length) return null;
    dates.sort();
    return dates[dates.length - 1];
}

function updateURL() {
    const params = new URLSearchParams();
    if (currentFilter !== 'all') params.set('filter', currentFilter);
    if (searchQuery) params.set('search', searchQuery);
    if (currentSort !== 'date-desc') params.set('sort', currentSort);
    if (currentView !== 'grid') params.set('view', currentView);
    const qs = params.toString();
    try {
        history.replaceState({}, '', window.location.pathname + (qs ? '?' + qs : '') + window.location.hash);
    } catch(e) {}
}

function setActiveButtons() {
    document.querySelectorAll('.filter-group .btn').forEach(btn => btn.classList.remove('active'));
    const ids = { all: 'btnAll', public: 'btnPublic', private: 'btnPrivate' };
    const el = document.getElementById(ids[currentFilter]);
    if (el) el.closest('.btn').classList.add('active');
    document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
    const vb = document.getElementById(currentView === 'timeline' ? 'viewTimeline' : 'viewGrid');
    if (vb) vb.classList.add('active');
    const sel = document.getElementById('sortSelect');
    if (sel) sel.value = currentSort;
    const inp = document.getElementById('searchInput');
    if (inp) inp.value = searchQuery;
}

function readURLParams() {
    try {
        const params = new URLSearchParams(window.location.search);
        if (['all','public','private'].includes(params.get('filter'))) currentFilter = params.get('filter');
        if (params.get('search')) searchQuery = params.get('search').toLowerCase();
        if (['date-desc','date-asc','records-desc','name-asc'].includes(params.get('sort'))) currentSort = params.get('sort');
        if (params.get('view') === 'timeline') currentView = 'timeline';
        setActiveButtons();
    } catch(e) {}
}

function resetFilters() {
    currentFilter = 'all';
    searchQuery = '';
    currentView = 'grid';
    setActiveButtons();
}

function setLastUpdated() {
    const lastDate = getLastUpdated();
    const el = document.getElementById('lastUpdated');
    if (lastDate && el) el.textContent = `${translations[currentLang].lastUpdated}: ${formatDate(lastDate)}`;
}

function renderBreachTimeline() {
    const chart = document.getElementById('breachTimelineChart');
    if (!chart) return;

    const counts = {};
    leaks.forEach(l => {
        if (!l.date || l.date === 'Unknown') return;
        const parts = l.date.split('-');
        if (parts.length < 2) return;
        const key = `${parts[0]}-${parts[1].padStart(2, '0')}`;
        counts[key] = (counts[key] || 0) + 1;
    });

    const sorted = Object.keys(counts).sort().slice(-24);
    if (!sorted.length) { chart.innerHTML = ''; return; }

    const maxCount = Math.max(...sorted.map(k => counts[k]));
    const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

    chart.innerHTML = sorted.map((key, i) => {
        const [y, m] = key.split('-');
        const label = `${monthNames[parseInt(m, 10) - 1] || m} ${y}`;
        const count = counts[key];
        const pct = maxCount ? (count / maxCount) * 100 : 0;
        const delay = Math.min(i * 40, 700);
        const tier = pct > 60 ? 'high' : pct > 30 ? 'medium' : 'low';
        return `
            <div class="sector-bar" style="--bar-delay:${delay}ms">
                <div class="sector-bar-label" title="${label}">${label}</div>
                <div class="sector-bar-track">
                    <div class="sector-bar-fill ${tier}" style="width:${pct}%">
                        <span class="sector-bar-tip"></span>
                    </div>
                    <span class="sector-bar-count">${count}</span>
                </div>
            </div>`;
    }).join('');
}

function normalizeActor(raw) {
    let a = (raw || '').replace(/\[[^\]]*\]/g, '').replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
    if (!a) return null;
    const low = a.toLowerCase();
    if (['unknown', 'unidentified', 'n/a', 'raidforums member'].includes(low)) return null;
    const alias = { 'lockbit ransomware': 'LockBit', 'ransomed.vc affiliate': 'RansomedVC' };
    return alias[low] || a;
}

function renderActorsChart() {
    const t = translations[currentLang];
    const chart = document.getElementById('actorsChart');
    if (!chart) return;
    const counts = {};
    let unattributed = 0;
    leaks.forEach(l => {
        const a = normalizeActor(l.threatActor);
        if (!a) { unattributed++; return; }
        counts[a] = (counts[a] || 0) + 1;
    });
    const all = Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    const top = all.slice(0, 10);
    const max = top.length ? top[0][1] : 0;
    chart.innerHTML = top.map(([name, count], i) => {
        const pct = max ? (count / max) * 100 : 0;
        const ratio = max ? count / max : 0;
        const tier = ratio > 0.6 ? 'high' : ratio > 0.3 ? 'medium' : 'low';
        const delay = Math.min(i * 60, 700);
        return `
            <button type="button" class="sector-bar actor-bar" style="--bar-delay:${delay}ms" data-actor="${escapeHtml(name)}" title="${t.clickToSearch}">
                <div class="sector-bar-label" title="${escapeHtml(name)}">${escapeHtml(name)}</div>
                <div class="sector-bar-track">
                    <div class="sector-bar-fill ${tier}" style="width:${pct}%"><span class="sector-bar-tip"></span></div>
                    <span class="sector-bar-count">${count}</span>
                </div>
            </button>`;
    }).join('') || `<div class="sector-bars-empty">${t.noLeaks}</div>`;
    const legend = document.getElementById('actorsLegend');
    if (legend && top.length) {
        legend.innerHTML = `
            <div class="chart-summary">
                <div class="chart-summary-item">
                    <span class="chart-summary-value">${all.length}</span>
                    <span class="chart-summary-label">${t.actorsTracked}</span>
                </div>
                <div class="chart-summary-divider"></div>
                <div class="chart-summary-item">
                    <span class="chart-summary-label">${t.topActor}</span>
                    <span class="chart-summary-top">${escapeHtml(top[0][0])} · ${top[0][1]}</span>
                </div>
                <div class="chart-summary-divider"></div>
                <div class="chart-summary-item">
                    <span class="chart-summary-value">${unattributed}</span>
                    <span class="chart-summary-label">${t.unattributed}</span>
                </div>
            </div>`;
    }
}

function searchActor(name) {
    const inp = document.getElementById('searchInput');
    if (!inp) { window.location.href = 'index.html?search=' + encodeURIComponent(name); return; }
    inp.value = name;
    handleSearch();
    inp.closest('.search-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Escape HTML to safely inject sector labels
function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function renderChart() {
    const t = translations[currentLang];

    // Count leaks by economic sector using normalized and expanded sectors
    const sectorCounts = {};
    leaks.forEach(leak => {
        // Get normalized sectors for this leak (may be multiple)
        const normalizedSectors = normalizeAndExpandSectors(leak.economicSector);

        // Increment count for each normalized sector
        normalizedSectors.forEach(sector => {
            sectorCounts[sector] = (sectorCounts[sector] || 0) + 1;
        });
    });

    // Convert to array of [sector, count] pairs and sort by count descending (highest first)
    const sortedSectorPairs = Object.entries(sectorCounts).sort((a, b) => b[1] - a[1]);

    // Extract sorted sectors and counts
    const sectors = sortedSectorPairs.map(pair => pair[0]);
    const counts = sortedSectorPairs.map(pair => pair[1]);
    const maxCount = counts.length ? Math.max(...counts) : 0;

    // Intensity tier by share of the most-affected sector:
    // high = bright red, medium = warm coral, low = deep crimson.
    const getTier = (count) => {
        const ratio = maxCount ? count / maxCount : 0;
        if (ratio > 0.6) return 'high';
        if (ratio > 0.3) return 'medium';
        return 'low';
    };

    const chart = document.getElementById('sectorChart');
    if (!chart) return;

    // Build the animated horizontal bars. Width is driven by count/maxCount;
    // a CSS scaleX animation grows each bar from the left with a staggered delay.
    const barsHTML = sectors.map((sector, index) => {
        const count = counts[index];
        const pct = maxCount ? (count / maxCount) * 100 : 0;
        const tier = getTier(count);
        const delay = Math.min(index * 60, 700);
        return `
            <div class="sector-bar" style="--bar-delay: ${delay}ms">
                <div class="sector-bar-label" title="${escapeHtml(sector)}">${escapeHtml(sector)}</div>
                <div class="sector-bar-track">
                    <div class="sector-bar-fill ${tier}" style="width: ${pct}%;">
                        <span class="sector-bar-tip"></span>
                    </div>
                    <span class="sector-bar-count">${count}</span>
                </div>
            </div>
        `;
    }).join('');

    chart.innerHTML = barsHTML || `<div class="sector-bars-empty">${t.noLeaks}</div>`;

    // Compact summary strip in place of the old legend.
    const legend = document.getElementById('chartLegend');
    if (legend) {
        if (sectors.length) {
            legend.innerHTML = `
                <div class="chart-summary">
                    <div class="chart-summary-item">
                        <span class="chart-summary-value">${sectors.length}</span>
                        <span class="chart-summary-label">${t.sectorsTracked}</span>
                    </div>
                    <div class="chart-summary-divider"></div>
                    <div class="chart-summary-item">
                        <span class="chart-summary-label">${t.mostAffected}</span>
                        <span class="chart-summary-top">${escapeHtml(sectors[0])} · ${counts[0]}</span>
                    </div>
                </div>
            `;
        } else {
            legend.innerHTML = '';
        }
    }
}

// Evidence Lightbox (gallery)
let lbImages = [];
let lbIndex = 0;

function showLightboxImage() {
    const image = document.getElementById('lightboxImage');
    image.src = lbImages[lbIndex];
    image.alt = 'Evidence ' + (lbIndex + 1);
    const multi = lbImages.length > 1;
    document.querySelectorAll('.lb-nav').forEach(b => b.style.display = multi ? 'flex' : 'none');
    const counter = document.getElementById('lbCounter');
    counter.style.display = multi ? 'block' : 'none';
    counter.textContent = `${lbIndex + 1} / ${lbImages.length}`;
}

function openEvidenceOverlay(images, index) {
    lbImages = images;
    lbIndex = index || 0;
    showLightboxImage();
    document.getElementById('evidenceLightbox').classList.add('active');
    document.body.classList.add('lightbox-active');
}

function stepLightbox(d) {
    if (lbImages.length < 2) return;
    lbIndex = (lbIndex + d + lbImages.length) % lbImages.length;
    showLightboxImage();
}

function closeEvidenceOverlay() {
    document.getElementById('evidenceLightbox').classList.remove('active');
    document.body.classList.remove('lightbox-active');
}

// Click outside image to close
const lightboxEl = document.getElementById('evidenceLightbox');
if (lightboxEl) lightboxEl.addEventListener('click', function(e) {
    if (e.target === this) closeEvidenceOverlay();
});

// Keyboard: ESC closes, arrows browse
document.addEventListener('keydown', function(e) {
    const lb = document.getElementById('evidenceLightbox');
    if (!lb || !lb.classList.contains('active')) return;
    if (e.key === 'Escape' || e.key === 'Esc') closeEvidenceOverlay();
    else if (e.key === 'ArrowLeft') stepLightbox(-1);
    else if (e.key === 'ArrowRight') stepLightbox(1);
});

// Share: copy a direct link to a card
function showToast(msg) {
    let el = document.getElementById('toast');
    if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; document.body.appendChild(el); }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 1800);
}

function copyLeakLink(id, btn) {
    const url = window.location.href.split('#')[0].split('?')[0] + '#' + id;
    const done = () => {
        showToast(translations[currentLang].linkCopied);
        trackEvent('share/' + id, 'Share: ' + id);
        if (btn) { btn.classList.add('copied'); setTimeout(() => btn.classList.remove('copied'), 1500); }
    };
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(url).then(done).catch(() => fallbackCopy(url, done));
    } else {
        fallbackCopy(url, done);
    }
}

function fallbackCopy(text, cb) {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); cb(); } catch(e) {}
    document.body.removeChild(ta);
}

function focusHashCard(id) {
    const el = id && document.getElementById('leak-' + id);
    if (!el) return;
    el.scrollIntoView({ block: 'center' });
    el.classList.add('flash');
    setTimeout(() => el.classList.remove('flash'), 2600);
}

// Initialize the page when DOM is ready (shared by Leaks, Statistics and About pages)
// Data is loaded from data.js (generated from data.json)
document.addEventListener('DOMContentLoaded', function() {
    // Theme: light is the default; dark only if the visitor chose it
    try {
        if (localStorage.getItem('bgdl-theme') === 'dark') document.body.classList.remove('light');
    } catch(e) {}
    const isLight = document.body.classList.contains('light');
    const themeBtn = document.getElementById('themeToggle');
    if (themeBtn) themeBtn.textContent = isLight ? '☽' : '☀';
    document.documentElement.style.setProperty('--sb-track', isLight ? '#d0d6e4' : '#0d0f14');

    const hasLeaks = !!document.getElementById('leaksContainer');
    const hasStats = !!document.getElementById('sectorChart');

    // Apply URL params before first render; a #card link always shows that card
    let hashId = '';
    if (hasLeaks) {
        readURLParams();
        try { hashId = decodeURIComponent(window.location.hash.slice(1)); } catch(e) {}
        if (hashId && leaks.some(l => l.id === hashId)) resetFilters(); else hashId = '';
    }
    restoreSections();
    if (typeof leaks !== 'undefined') {
        setLastUpdated();
        updateCounters();
        if (hasLeaks) renderLeaks();
        if (hasStats) { renderChart(); renderActorsChart(); renderBreachTimeline(); }
    }
    if (currentLang !== 'en') updateTranslations();
    if (hashId) setTimeout(() => focusHashCard(hashId), 80);

    // Delegated clicks: evidence thumbnails, share buttons, actor bars
    const grid = document.getElementById('leaksContainer');
    if (grid) grid.addEventListener('click', function(e) {
        const th = e.target.closest('.ev-thumb');
        if (th) {
            const l = leaks.find(x => x.id === th.dataset.leak);
            if (l) openEvidenceOverlay(l.evidenceImages, parseInt(th.dataset.i, 10));
            return;
        }
        const out = e.target.closest('.source-link, .archive-link');
        if (out) {
            const card = out.closest('.leak-card');
            const id = card ? card.id.replace('leak-', '') : '';
            trackEvent((out.classList.contains('archive-link') ? 'archive-click/' : 'source-click/') + id, 'Outbound: ' + id);
            return;
        }
        const sh = e.target.closest('.share-btn');
        if (sh) copyLeakLink(sh.dataset.id, sh);
    });
    const actors = document.getElementById('actorsChart');
    if (actors) actors.addEventListener('click', function(e) {
        const bar = e.target.closest('.actor-bar');
        if (bar) searchActor(bar.dataset.actor);
    });

    document.addEventListener('click', function(e) {
        if (e.target.closest('.report-btn')) trackEvent('report-leak', 'Click: Report a leak');
    });

    // Back to top button visibility
    const backToTop = document.getElementById('backToTop');
    if (backToTop) window.addEventListener('scroll', function() {
        backToTop.classList.toggle('visible', window.scrollY > 300);
    });
});
