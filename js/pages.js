// ========================================
// Pages: project gallery, project drill-through and contact form
// (loaded before report.js; everything here runs once both are loaded)
// ========================================

const categoryIcons = {
    bi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"></path></svg>',
    ml: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="5" cy="6" r="2"></circle><circle cx="5" cy="18" r="2"></circle><circle cx="19" cy="12" r="2"></circle><circle cx="12" cy="12" r="2"></circle><path d="M7 6.8 10.3 11M7 17.2l3.3-4.2M14 12h3"></path></svg>',
    analysis: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 17l6-6 4 4 8-8"></path><path d="M14 7h7v7"></path></svg>',
    fullstack: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="14" rx="2"></rect><path d="M8 22h8M12 18v4"></path></svg>'
};

const uiIcons = {
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"></path></svg>',
    code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m16 18 6-6-6-6M8 6l-6 6 6 6"></path></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 18l-6-6 6-6"></path></svg>',
    open: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"></path></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"></rect><path d="m22 7-10 6L2 7"></path></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"></rect><path d="M5 15V5a2 2 0 0 1 2-2h10"></path></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/></svg>',
    github: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0c-6.6 0-12 5.4-12 12 0 5.3 3.4 9.8 8.2 11.4.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.5-1.4-1.3-1.8-1.3-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.6 3.3-1.2 3.3-1.2.7 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 24 12C24 5.4 18.6 0 12 0z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>',
    briefcase: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="14" rx="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>',
    check: '<svg viewBox="0 0 52 52" aria-hidden="true"><circle class="tick-circle" cx="26" cy="26" r="24" fill="none"></circle><path class="tick-mark" fill="none" d="M15 27l7 7 15-15"></path></svg>'
};

const isPowerBi = p => p.link.includes('app.powerbi.com');
const isRepoLink = p => p.link.includes('github.com');
const firstSentence = text => text.split(/(?<=\.)\s/)[0];

// ----------------------------------------
// Project cards
// drill = true: the card opens the project's detail page instead of an external link
// ----------------------------------------

function buildProjectCard(p, { drill }) {
    const cat = categoryByKey[p.category];
    const li = document.createElement('li');
    li.className = 'pcard';
    li.dataset.id = p.id;
    li.style.setProperty('--cat', cat.color);

    // The primary action covers the whole card; the code link sits above it
    let primary;
    if (drill) {
        primary = `<button type="button" class="pcard-primary" data-drill="${p.id}"><span>View details</span>${uiIcons.arrow}</button>`;
    } else if (isPowerBi(p)) {
        primary = `<button type="button" class="pcard-primary" data-preview="${p.id}">${uiIcons.play}<span>Preview live report</span></button>`;
    } else {
        primary = `<a class="pcard-primary" href="${p.link}" target="_blank" rel="noopener noreferrer"><span>${isRepoLink(p) ? 'View source' : 'View project'}</span>${uiIcons.arrow}</a>`;
    }
    const code = p.repo
        ? `<a class="pcard-code" href="${p.repo}" target="_blank" rel="noopener noreferrer" aria-label="Source code for ${escapeHtml(p.title)}" title="Source code">${uiIcons.code}</a>`
        : '';

    li.innerHTML = `
        <div class="pcard-top">
            <span class="pcard-icon" aria-hidden="true">${categoryIcons[p.category]}</span>
            <span class="pcard-cat">${escapeHtml(cat.label)}</span>
            ${isPowerBi(p) && drill ? '<span class="pcard-live">Live report</span>' : ''}
            <span class="pcard-year">${p.year}</span>
        </div>
        <h3 class="pcard-title">${escapeHtml(p.title)}</h3>
        <p class="pcard-sub">${escapeHtml(firstSentence(p.description))}</p>
        <div class="pcard-foot">${primary}${code}</div>`;
    return li;
}

// ----------------------------------------
// Gallery: category pills (+ optional search) and cards that glide into place
// ----------------------------------------

function makeGallery({ containerId, limit = Infinity, drill = false, search = false }) {
    const gallery = { built: false, cards: new Map(), showAll: false, query: '' };

    function build(container) {
        container.innerHTML = `
            <div class="gallery-bar">
                <div class="pills" role="group" aria-label="Filter projects by category"></div>
                ${search ? `<label class="gallery-search">${uiIcons.search}<input type="search" placeholder="Search projects or tools" aria-label="Search projects or tools"></label>` : ''}
            </div>
            <ul class="pgrid"></ul>
            <p class="empty-state" hidden>No projects match. Try another category or search.</p>
            <div class="pgrid-more"><button type="button" class="more-btn"></button></div>`;

        container.querySelector('.pills').addEventListener('click', e => {
            const pill = e.target.closest('[data-cat]');
            if (!pill) return;
            if (pill.dataset.cat === 'all') clearSelection();
            else if (state.selection?.field !== 'category' || state.selection.value !== pill.dataset.cat) select('category', pill.dataset.cat);
        });
        container.querySelector('.more-btn').addEventListener('click', () => {
            gallery.showAll = !gallery.showAll;
            render();
            if (!gallery.showAll) container.closest('.visual').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
        });
        container.querySelector('.gallery-search input')?.addEventListener('input', e => {
            gallery.query = e.target.value.trim().toLowerCase();
            render();
        });
        gallery.built = true;
    }

    function render() {
        const container = document.getElementById(containerId);
        if (!container) return;
        if (!gallery.built) build(container);

        // Category pills reflect (and drive) the report's category selection
        const active = state.selection?.field === 'category' ? state.selection.value : 'all';
        const available = filteredProjects();
        const counts = countBy(available, p => p.category);
        container.querySelector('.pills').innerHTML =
            `<button type="button" data-cat="all" aria-pressed="${active === 'all'}">All<span>${available.length}</span></button>` +
            categories.filter(c => counts.get(c.key)).map(c =>
                `<button type="button" data-cat="${c.key}" aria-pressed="${active === c.key}" style="--cat:${c.color}"><i></i>${escapeHtml(c.label)}<span>${counts.get(c.key)}</span></button>`
            ).join('');

        const q = gallery.query;
        const all = selectedProjects()
            .filter(p => !q || p.title.toLowerCase().includes(q) || p.tools.some(t => t.toLowerCase().includes(q)))
            .sort((a, b) => projectMonth(b) - projectMonth(a) || a.title.localeCompare(b.title));
        const rows = gallery.showAll ? all : all.slice(0, limit);

        container.querySelector('.empty-state').hidden = all.length > 0;
        const more = container.querySelector('.more-btn');
        more.hidden = all.length <= limit;
        more.textContent = gallery.showAll ? 'Show fewer' : `Show all ${all.length} projects`;

        // FLIP: remember where cards were, re-order, then glide them to their new place
        const grid = container.querySelector('.pgrid');
        const before = new Map();
        gallery.cards.forEach((li, id) => {
            const r = li.getBoundingClientRect();
            before.set(id, { x: r.left, y: r.top });
        });
        const keep = new Set(rows.map(p => p.id));
        gallery.cards.forEach((li, id) => {
            if (!keep.has(id)) {
                li.remove();
                gallery.cards.delete(id);
            }
        });

        let entering = 0;
        rows.forEach(p => {
            let li = gallery.cards.get(p.id);
            if (!li) {
                li = buildProjectCard(p, { drill });
                gallery.cards.set(p.id, li);
                li.classList.add('entering');
                li.style.setProperty('--i', entering++);
                li.addEventListener('animationend', () => li.classList.remove('entering'), { once: true });
            }
            grid.appendChild(li);
        });

        if (reducedMotion) return;
        rows.forEach(p => {
            const li = gallery.cards.get(p.id);
            const old = before.get(p.id);
            if (!old) return;
            const r = li.getBoundingClientRect();
            const dx = old.x - r.left;
            const dy = old.y - r.top;
            if (!dx && !dy) return;
            li.style.transition = 'none';
            li.style.transform = `translate(${dx}px, ${dy}px)`;
            requestAnimationFrame(() => {
                li.style.transition = 'transform 0.55s cubic-bezier(0.2, 0.8, 0.2, 1)';
                li.style.transform = '';
            });
        });
    }

    return { render };
}

const overviewGallery = makeGallery({ containerId: 'projectTable', limit: 6 });
const projectsGallery = makeGallery({ containerId: 'allProjects', drill: true, search: true });

// ----------------------------------------
// Projects page: headline numbers, featured work and the full gallery
// ----------------------------------------

const featuredIds = [11, 10];

function renderProjectsPage() {
    const live = projects.filter(p => !isRepoLink(p)).length;
    const kpis = [
        { value: projects.length, label: 'Projects', detail: 'Built since 2024' },
        { value: projects.filter(p => p.category === 'bi').length, label: 'Power BI dashboards', detail: `${projects.filter(isPowerBi).length} with live previews` },
        { value: projects.filter(p => p.category === 'ml').length, label: 'Machine learning', detail: 'Models, pipelines and evaluation' },
        { value: live, label: 'Live demos', detail: 'Open in the browser' }
    ].map(k => `
        <section class="visual kpi span-3">
            <h2 class="visual-title">${escapeHtml(k.label)}</h2>
            <div class="visual-body"><div>
                <div class="kpi-value">${k.value}</div>
                <div class="kpi-label">${escapeHtml(k.detail)}</div>
            </div></div>
        </section>`).join('');

    const featured = featuredIds.map(id => projects.find(p => p.id === id)).map(p => {
        const cat = categoryByKey[p.category];
        return `
        <section class="visual span-6 feature" style="--cat:${cat.color}">
            <div class="feature-top">
                <span class="pcard-icon" aria-hidden="true">${categoryIcons[p.category]}</span>
                <span class="feature-tag">Featured</span>
                <span class="pcard-cat">${escapeHtml(cat.label)} · ${p.date ? formatMonth(p.date) : p.year}</span>
            </div>
            <h2 class="feature-title">${escapeHtml(p.title)}</h2>
            <p class="feature-desc">${escapeHtml(p.description)}</p>
            <div class="chips">${p.tools.map(t => `<span class="chip">${escapeHtml(t)}</span>`).join('')}</div>
            <div class="feature-actions">
                <button type="button" class="btn-solid" data-drill="${p.id}">View details ${uiIcons.arrow}</button>
                <a class="btn-ghost" href="${p.link}" target="_blank" rel="noopener noreferrer">${uiIcons.open} Open live</a>
                ${p.repo ? `<a class="btn-ghost" href="${p.repo}" target="_blank" rel="noopener noreferrer">${uiIcons.code} Source</a>` : ''}
            </div>
        </section>`;
    }).join('');

    document.getElementById('projectsGrid').innerHTML = `
        ${kpis}
        ${featured}
        <section class="visual span-12">
            <h2 class="visual-title">All Projects</h2>
            <p class="visual-subtitle">Newest first. Open any project for the full write-up${projects.some(isPowerBi) ? ' and live Power BI reports' : ''}.</p>
            <div class="visual-body" id="allProjects"></div>
        </section>`;
    projectsGallery.render();
}

// ----------------------------------------
// Project drill-through
// ----------------------------------------

function renderProjectDetail(id) {
    const p = projects.find(x => String(x.id) === String(id));
    const listing = document.getElementById('projectsGrid');
    const detail = document.getElementById('projectDetail');
    if (!p) {
        closeProjectDetail();
        return;
    }
    const cat = categoryByKey[p.category];
    const ordered = projects.slice().sort((a, b) => projectMonth(b) - projectMonth(a) || a.title.localeCompare(b.title));
    const at = ordered.indexOf(p);
    const prev = ordered[at - 1];
    const next = ordered[at + 1];
    const related = ordered.filter(x => x.category === p.category && x.id !== p.id).slice(0, 3);

    const primary = isPowerBi(p)
        ? `<a class="btn-solid" href="#live-report">${uiIcons.play} Explore the live report</a>`
        : `<a class="btn-solid" href="${p.link}" target="_blank" rel="noopener noreferrer">${isRepoLink(p) ? uiIcons.code : uiIcons.open} ${isRepoLink(p) ? 'View source code' : 'Open the live project'}</a>`;

    detail.innerHTML = `
        <div class="detail-bar span-12">
            <button type="button" class="back-btn" data-goto-projects>${uiIcons.back} All projects</button>
            <span class="crumbs">Projects <b>/</b> ${escapeHtml(p.title)}</span>
        </div>
        <section class="visual span-12 detail-hero" style="--cat:${cat.color}">
            <div class="feature-top">
                <span class="pcard-icon" aria-hidden="true">${categoryIcons[p.category]}</span>
                <span class="pcard-cat">${escapeHtml(cat.label)}</span>
            </div>
            <h1 class="detail-title">${escapeHtml(p.title)}</h1>
            ${firstSentence(p.description) !== p.description ? `<p class="detail-lede">${escapeHtml(firstSentence(p.description))}</p>` : ''}
            <div class="feature-actions">
                ${primary}
                ${isPowerBi(p) ? `<a class="btn-ghost" href="${p.link}" target="_blank" rel="noopener noreferrer">${uiIcons.open} Open in Power BI</a>` : ''}
                ${p.repo ? `<a class="btn-ghost" href="${p.repo}" target="_blank" rel="noopener noreferrer">${uiIcons.code} Source code</a>` : ''}
            </div>
        </section>
        <section class="visual span-8">
            <h2 class="visual-title">About this project</h2>
            <p class="detail-body">${escapeHtml(p.description)}</p>
            <h2 class="visual-title detail-sub">Built with</h2>
            <div class="chips">${p.tools.map(t => `<span class="chip">${escapeHtml(t)}</span>`).join('')}</div>
        </section>
        <section class="visual span-4">
            <h2 class="visual-title">Project facts</h2>
            <dl class="facts">
                <div><dt>Category</dt><dd><span class="cat-dot" style="background:${cat.color}"></span>${escapeHtml(cat.label)}</dd></div>
                <div><dt>Date</dt><dd>${p.date ? formatMonth(p.date) : p.year}</dd></div>
                <div><dt>Tools</dt><dd>${p.tools.length}</dd></div>
                <div><dt>Format</dt><dd>${isPowerBi(p) ? 'Live Power BI report' : isRepoLink(p) ? 'Code repository' : 'Live web project'}</dd></div>
            </dl>
        </section>
        ${isPowerBi(p) ? `
        <section class="visual span-12 live-report" id="live-report">
            <h2 class="visual-title">Live report</h2>
            <p class="visual-subtitle">Fully interactive. Click, filter and drill as you would in Power BI.</p>
            <div class="embed-wrap">
                <div class="preview-loading" aria-hidden="true"><span class="refresh-spinner"></span>Loading live Power BI report…</div>
                <iframe title="${escapeHtml(p.title)} (live Power BI report)" src="${p.link}" loading="lazy" allowfullscreen></iframe>
            </div>
        </section>` : ''}
        ${related.length ? `
        <section class="visual span-12">
            <h2 class="visual-title">More ${escapeHtml(cat.label)}</h2>
            <ul class="pgrid related"></ul>
        </section>` : ''}
        <nav class="detail-nav span-12" aria-label="Other projects">
            ${prev ? `<button type="button" data-drill="${prev.id}"><span>${uiIcons.back} Newer</span><b>${escapeHtml(prev.title)}</b></button>` : '<span></span>'}
            ${next ? `<button type="button" class="next" data-drill="${next.id}"><span>Older ${uiIcons.arrow}</span><b>${escapeHtml(next.title)}</b></button>` : '<span></span>'}
        </nav>`;

    const relatedList = detail.querySelector('.related');
    related.forEach((r, i) => {
        const li = buildProjectCard(r, { drill: true });
        li.classList.add('entering');
        li.style.setProperty('--i', i);
        relatedList.appendChild(li);
    });
    const frame = detail.querySelector('.live-report iframe');
    frame?.addEventListener('load', () => frame.closest('.embed-wrap').classList.add('loaded'));

    listing.hidden = true;
    detail.hidden = false;
    // Replay the entrance animation for the drill-through
    detail.classList.remove('entering');
    void detail.offsetWidth;
    detail.classList.add('entering');
    document.body.classList.add('no-filters');
    document.getElementById('canvas').scrollTop = 0;
    document.title = `${p.title} | Desmond Bature`;
    detail.querySelector('.back-btn').focus({ preventScroll: true });
}

function closeProjectDetail() {
    const listing = document.getElementById('projectsGrid');
    const detail = document.getElementById('projectDetail');
    if (detail.hidden) return;
    detail.hidden = true;
    detail.innerHTML = '';
    listing.hidden = false;
    document.title = defaultTitle;
}

const defaultTitle = document.title;

function openProject(id) {
    finishPlayback();
    const hash = `#projects/${id}`;
    if (location.hash !== hash) history.pushState(null, '', hash);
    showPage(`projects/${id}`);
}

function setupProjectNavigation() {
    document.addEventListener('click', e => {
        const drill = e.target.closest('[data-drill]');
        if (drill) {
            e.preventDefault();
            openProject(drill.dataset.drill);
            return;
        }
        if (e.target.closest('[data-goto-projects]')) {
            e.preventDefault();
            history.pushState(null, '', '#projects');
            showPage('projects');
        }
        const live = e.target.closest('a[href="#live-report"]');
        if (live) {
            e.preventDefault();
            document.getElementById('live-report')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
        }
    });
}

// ----------------------------------------
// Contact page
// ----------------------------------------

const EMAIL = 'desbature@gmail.com';
const contactTopics = ['Job opportunity', 'Consulting', 'Collaboration', 'Something else'];

function renderContactPage() {
    document.getElementById('contactGrid').innerHTML = `
        <section class="visual span-12 contact-hero">
            <h1>Let's work together</h1>
            <p>Hiring for business intelligence, analytics or MEL? Need a Power BI model or dashboard built properly? Send a message and I'll reply by email.</p>
        </section>
        <section class="visual span-7 contact-card">
            <h2 class="visual-title">Send a message</h2>
            <form id="contactForm" class="contact-form" novalidate>
                <fieldset class="topics">
                    <legend>What's this about?</legend>
                    ${contactTopics.map((t, i) => `<label><input type="radio" name="topic" value="${t}" ${i === 0 ? 'checked' : ''}><span>${t}</span></label>`).join('')}
                </fieldset>
                <div class="field-row">
                    <div class="field">
                        <label for="cName">Your name</label>
                        <input id="cName" name="user_name" type="text" autocomplete="name" required>
                        <span class="field-error" aria-live="polite"></span>
                    </div>
                    <div class="field">
                        <label for="cEmail">Email</label>
                        <input id="cEmail" name="user_email" type="email" autocomplete="email" required>
                        <span class="field-error" aria-live="polite"></span>
                    </div>
                </div>
                <div class="field">
                    <label for="cMessage">Message <span class="counter" id="cCount">0 / 2000</span></label>
                    <textarea id="cMessage" name="message" rows="6" maxlength="2000" required></textarea>
                    <span class="field-error" aria-live="polite"></span>
                </div>
                <!-- Spam trap: people never see or fill this -->
                <div class="trap" aria-hidden="true"><label>Leave this empty <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
                <button type="submit" class="btn-solid send-btn">
                    <span class="send-label">Send message</span>
                    <span class="send-busy"><span class="refresh-spinner"></span>Sending…</span>
                    ${uiIcons.arrow}
                </button>
                <p class="form-status" id="formStatus" role="status"></p>
            </form>
            <div class="sent" id="formSent" hidden>
                ${uiIcons.check}
                <h3>Message sent</h3>
                <p>Thanks for reaching out. I'll reply to <b id="sentEmail"></b> as soon as I can.</p>
                <button type="button" class="btn-ghost" id="sendAnother">Send another message</button>
            </div>
        </section>
        <section class="visual span-5 contact-side">
            <h2 class="visual-title">Reach me directly</h2>
            <ul class="reach">
                <li>
                    <span class="reach-icon">${uiIcons.mail}</span>
                    <a href="mailto:${EMAIL}"><small>Email</small>${EMAIL}</a>
                    <button type="button" class="copy-btn" id="copyEmail" aria-label="Copy email address">${uiIcons.copy}<span>Copy</span></button>
                </li>
                <li>
                    <span class="reach-icon">${uiIcons.linkedin}</span>
                    <a href="${profile.links.linkedin}" target="_blank" rel="noopener noreferrer"><small>LinkedIn</small>linkedin.com/in/desbature</a>
                    <span class="reach-go">${uiIcons.open}</span>
                </li>
                <li>
                    <span class="reach-icon">${uiIcons.github}</span>
                    <a href="${profile.links.github}" target="_blank" rel="noopener noreferrer"><small>GitHub</small>github.com/dbature</a>
                    <span class="reach-go">${uiIcons.open}</span>
                </li>
            </ul>
            <ul class="about-me">
                <li>${uiIcons.briefcase}<span><b>Currently</b>Data Analytics and Automation Manager, Teach For All</span></li>
                <li>${uiIcons.pin}<span><b>Based in</b>Nigeria · open to international relocation</span></li>
            </ul>
        </section>`;
    setupContactForm();
}

function setupContactForm() {
    const form = document.getElementById('contactForm');
    const status = document.getElementById('formStatus');
    const message = document.getElementById('cMessage');
    const counter = document.getElementById('cCount');

    message.addEventListener('input', () => {
        counter.textContent = `${message.value.length} / 2000`;
    });

    const rules = {
        user_name: v => (v.trim().length >= 2 ? '' : 'Please enter your name.'),
        user_email: v => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Please enter a valid email address.'),
        message: v => (v.trim().length >= 10 ? '' : 'Please write a little more (at least 10 characters).')
    };
    const check = input => {
        const error = rules[input.name](input.value);
        input.closest('.field').querySelector('.field-error').textContent = error;
        input.setAttribute('aria-invalid', String(Boolean(error)));
        return !error;
    };
    Object.keys(rules).forEach(name => {
        const input = form.elements[name];
        input.addEventListener('blur', () => input.value && check(input));
        input.addEventListener('input', () => input.getAttribute('aria-invalid') === 'true' && check(input));
    });

    form.addEventListener('submit', async e => {
        e.preventDefault();
        status.textContent = '';
        status.className = 'form-status';
        const fields = Object.keys(rules).map(n => form.elements[n]);
        const valid = fields.map(check).every(Boolean);
        if (!valid) {
            fields.find(f => f.getAttribute('aria-invalid') === 'true').focus();
            form.classList.remove('shake');
            void form.offsetWidth;
            form.classList.add('shake');
            return;
        }
        // Bots fill the hidden field; quietly pretend to succeed
        if (form.elements.website.value) {
            showSent(form.elements.user_email.value);
            return;
        }

        form.classList.add('busy');
        form.querySelector('.send-btn').disabled = true;
        try {
            if (typeof emailjs === 'undefined') throw new Error('Email service unavailable');
            // Same template fields as before: user_name, user_email, message
            await emailjs.send('service_s1jwzb1', 'template_drj6tkk', {
                user_name: form.elements.user_name.value.trim(),
                user_email: form.elements.user_email.value.trim(),
                message: `Topic: ${form.elements.topic.value}\n\n${message.value.trim()}`
            });
            showSent(form.elements.user_email.value.trim());
            form.reset();
            counter.textContent = '0 / 2000';
        } catch (err) {
            status.className = 'form-status error';
            status.innerHTML = `Sorry, the message could not be sent. Please email me directly at <a href="mailto:${EMAIL}">${EMAIL}</a>.`;
        } finally {
            form.classList.remove('busy');
            form.querySelector('.send-btn').disabled = false;
        }
    });

    function showSent(email) {
        document.getElementById('sentEmail').textContent = email;
        form.hidden = true;
        document.getElementById('formSent').hidden = false;
    }
    document.getElementById('sendAnother').addEventListener('click', () => {
        document.getElementById('formSent').hidden = true;
        form.hidden = false;
        form.elements.user_name.focus();
    });

    document.getElementById('copyEmail').addEventListener('click', async e => {
        const btn = e.currentTarget;
        try {
            await navigator.clipboard.writeText(EMAIL);
            btn.classList.add('copied');
            btn.querySelector('span').textContent = 'Copied';
            setTimeout(() => {
                btn.classList.remove('copied');
                btn.querySelector('span').textContent = 'Copy';
            }, 1800);
        } catch (err) {
            location.href = `mailto:${EMAIL}`;
        }
    });

    if (typeof emailjs !== 'undefined') emailjs.init({ publicKey: '4KOnHFTQtDmrMx698' });
}
