// ========================================
// Report: state, filters, cross-filtering and page navigation
// ========================================

const categoryByKey = Object.fromEntries(categories.map(c => [c.key, c]));
const allYears = [...new Set(projects.map(p => p.year))].sort((a, b) => a - b);
const allTools = [...new Set(projects.flatMap(p => p.tools))].sort((a, b) => a.localeCompare(b));

// Timeline axis: from the start of the career to a little past today
const now = new Date();
const todayYM = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
const timelineAxis = { start: '2019-01', end: '2027-06', today: todayYM };
const timelineOrigin = { y: 2019, m: 1 };
// Projects without a recorded month sit mid-year
const projectYM = p => p.date || `${p.year}-06`;
const projectMonth = p => monthIndex(projectYM(p), timelineOrigin);
const todayMonth = monthIndex(todayYM, timelineOrigin);

const state = {
    // Slicers in the Filters pane remove data from every visual
    filters: {
        categories: new Set(categories.map(c => c.key)),
        years: new Set(allYears),
        tool: ''
    },
    // Clicking a mark cross-filters the other visuals: { field, value, source }
    selection: null,
    tableViews: new Set(),
    rendered: new Set(),
    pageShown: false,
    // While the timeline plays, only work dated up to this month is shown
    playMonth: null
};

const fieldLabels = { category: 'Category', tool: 'Tool', year: 'Year' };

// ----------------------------------------
// Data queries
// ----------------------------------------

function filteredProjects() {
    const { categories: cats, years, tool } = state.filters;
    return projects.filter(p =>
        cats.has(p.category) && years.has(p.year) && (!tool || p.tools.includes(tool)) &&
        (state.playMonth === null || projectMonth(p) <= state.playMonth)
    );
}

function matchesSelection(project, selection) {
    if (!selection) return true;
    if (selection.field === 'category') return project.category === selection.value;
    if (selection.field === 'tool') return project.tools.includes(selection.value);
    if (selection.field === 'year') return project.year === selection.value;
    return true;
}

function selectedProjects() {
    return filteredProjects().filter(p => matchesSelection(p, state.selection));
}

function countBy(list, keyFn) {
    const counts = new Map();
    list.forEach(p => [].concat(keyFn(p)).forEach(k => counts.set(k, (counts.get(k) || 0) + 1)));
    return counts;
}

function selectionLabel(selection) {
    if (!selection) return '';
    return selection.field === 'category' ? categoryByKey[selection.value].label : String(selection.value);
}

function filtersActive() {
    const { categories: cats, years, tool } = state.filters;
    return cats.size !== categories.length || years.size !== allYears.length || Boolean(tool) || state.playMonth !== null;
}

// ----------------------------------------
// Selection (cross-filter)
// ----------------------------------------

function select(field, value) {
    finishPlayback();
    const same = state.selection && state.selection.field === field && state.selection.value === value;
    state.selection = same ? null : { field, value };
    renderAll();
}

function clearSelection(field) {
    if (!state.selection || (field && state.selection.field !== field)) return;
    state.selection = null;
    renderAll();
}

// ----------------------------------------
// Experience helpers
// ----------------------------------------

// White or near-black text, whichever reads better on a brand colour
function textOn(hex) {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
        .map(v => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return lum > 0.4 ? '#1b1a19' : '#ffffff';
}

function roleMonths(role) {
    const end = role.end === 'now' ? todayYM : role.end;
    return monthIndex(end, timelineOrigin) - monthIndex(role.start, timelineOrigin) + 1;
}

function roleDuration(role) {
    const months = roleMonths(role);
    const years = Math.floor(months / 12);
    const rest = months % 12;
    const parts = [];
    if (years) parts.push(`${years} yr${years > 1 ? 's' : ''}`);
    if (rest) parts.push(`${rest} mo${rest > 1 ? 's' : ''}`);
    return parts.join(' ');
}

function rolePeriod(role) {
    return `${formatMonth(role.start)} – ${role.end === 'now' ? 'Present' : formatMonth(role.end)}`;
}

// Drill through from the timeline to a role's card
function openRole(key) {
    finishPlayback();
    if (location.hash !== '#experience') history.pushState(null, '', '#experience');
    showPage('experience');
    const card = document.getElementById(`role-${key}`);
    if (!card) return;
    card.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
    card.classList.remove('flash');
    void card.offsetWidth;
    card.classList.add('flash');
}

// ----------------------------------------
// Content pages built from the CV
// ----------------------------------------

const icon = {
    grad: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10 12 5 2 10l10 5 10-5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg>',
    badge: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="6"></circle><path d="M15.5 12.9 17 22l-5-3-5 3 1.5-9.1"></path></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"></path></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>'
};

function renderExperiencePage() {
    const kpis = impact.map(k => `
        <section class="visual kpi span-3">
            <h2 class="visual-title">${escapeHtml(k.label)}</h2>
            <div class="visual-body"><div>
                <div class="kpi-value">${escapeHtml(k.value)}</div>
                <div class="kpi-label">${escapeHtml(k.detail)}</div>
            </div></div>
        </section>`).join('');

    const roles = experience.map((r, i) => {
        const shown = r.bullets.slice(0, 3);
        const more = r.bullets.slice(3);
        return `
        <article class="role${r.end === 'now' ? ' current' : ''}" id="role-${r.key}" style="--i:${i}; --brand:${r.brand}">
            <div class="role-rail" aria-hidden="true"><span class="role-dot"></span></div>
            <div class="role-body">
                <header class="role-head">
                    <div>
                        <h3 class="role-org">${escapeHtml(r.org)}${r.end === 'now' ? '<span class="now-pill">Current</span>' : ''}</h3>
                        <p class="role-title">${escapeHtml(r.title)}${r.team ? `<span class="role-team"> · ${escapeHtml(r.team)}</span>` : ''}</p>
                    </div>
                    <div class="role-when">
                        <div>${rolePeriod(r)}</div>
                        <div class="role-duration">${roleDuration(r)}</div>
                    </div>
                </header>
                <p class="role-meta">${icon.pin}${escapeHtml(r.location)}</p>
                <div class="chips">${r.tags.map(t => `<span class="chip">${escapeHtml(t)}</span>`).join('')}</div>
                <ul class="role-points">${shown.map(b => `<li>${escapeHtml(b)}</li>`).join('')}</ul>
                ${more.length ? `
                <ul class="role-points role-more" id="more-${r.key}" hidden>${more.map(b => `<li>${escapeHtml(b)}</li>`).join('')}</ul>
                <button type="button" class="role-toggle" aria-expanded="false" aria-controls="more-${r.key}" data-more="${more.length}">Show ${more.length} more</button>` : ''}
            </div>
        </article>`;
    }).join('');

    document.getElementById('experienceGrid').innerHTML = `
        ${kpis}
        <section class="visual span-12">
            <h2 class="visual-title">Work Experience</h2>
            <p class="visual-subtitle">${experience.length} roles across a global education network and USAID, FCDO and UNICEF-funded programmes</p>
            <div class="roles">${roles}</div>
        </section>`;

    document.getElementById('experienceGrid').addEventListener('click', e => {
        const btn = e.target.closest('.role-toggle');
        if (!btn) return;
        const list = document.getElementById(btn.getAttribute('aria-controls'));
        const open = list.hidden;
        list.hidden = !open;
        btn.setAttribute('aria-expanded', String(open));
        btn.textContent = open ? 'Show less' : `Show ${btn.dataset.more} more`;
    });
}

// Tool usage across roles, computed from the tools each role names
function toolUsage() {
    const usage = new Map();
    experience.forEach(r => r.tools.forEach(t => {
        const u = usage.get(t) || { tool: t, months: 0, roles: [] };
        u.months += roleMonths(r);
        u.roles.push(r.key);
        usage.set(t, u);
    }));
    // Ties keep the headline tools in a sensible order, Power BI first
    const lead = ['Power BI', 'DAX', 'Power Query', 'SQL', 'Python', 'Excel'];
    const rank = t => (lead.includes(t) ? lead.indexOf(t) : lead.length);
    return [...usage.values()].sort((a, b) => b.months - a.months || rank(a.tool) - rank(b.tool) || a.tool.localeCompare(b.tool));
}

const skillsState = { tool: null };
const groupIcons = [
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"></path><path d="M7 15v2M11 11v6M15 7v10M19 12v5"></path></svg>',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="8" ry="3"></ellipse><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"></path><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"></path></svg>',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m8 9-3 3 3 3M16 9l3 3-3 3M13.5 6l-3 12"></path></svg>',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8"></path><path d="M14 7h7v7"></path></svg>',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2"></rect><path d="M9 8h6M9 12h6M9 16h4"></path></svg>',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"></rect><rect x="14" y="3" width="7" height="7" rx="1.5"></rect><rect x="3" y="14" width="7" height="7" rx="1.5"></rect><rect x="14" y="14" width="7" height="7" rx="1.5"></rect></svg>',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"></path><path d="M19 17l.8 2.2L22 20l-2.2.8L19 23l-.8-2.2L16 20l2.2-.8z"></path></svg>'
];

function renderSkillsPage() {
    const usage = toolUsage();
    const allSkills = new Set(skillGroups.flatMap(g => g.items));
    const top = usage[0];
    const kpis = [
        { value: `${allSkills.size}+`, label: 'Tools & methods', detail: `Across ${skillGroups.length} skill areas` },
        { value: `${(top.months / 12).toFixed(1)}`, label: `Years using ${top.tool}`, detail: `In ${top.roles.length} of ${experience.length} roles` },
        { value: String(usage.length), label: 'Tools used on the job', detail: `Across ${experience.length} roles since 2020` },
        { value: 'PL-300', label: 'Certified', detail: 'Power BI Data Analyst' }
    ].map(k => `
        <section class="visual kpi span-3">
            <h2 class="visual-title">${escapeHtml(k.label)}</h2>
            <div class="visual-body"><div>
                <div class="kpi-value">${escapeHtml(k.value)}</div>
                <div class="kpi-label">${escapeHtml(k.detail)}</div>
            </div></div>
        </section>`).join('');

    const compIcons = { 'Data & BI': icon.badge, 'Monitoring, Evaluation & Learning': icon.globe };
    const comp = Object.entries(competencies).map(([title, items]) => `
        <section class="visual span-6 comp-card">
            <div class="comp-head"><span class="comp-icon">${compIcons[title] || icon.badge}</span><h2 class="visual-title">${escapeHtml(title)}</h2></div>
            <ol class="comp-list">${items.map(i => `<li>${escapeHtml(i)}</li>`).join('')}</ol>
        </section>`).join('');

    const groups = skillGroups.map((g, i) => `
        <section class="visual span-4 skill-group" style="--i:${i}">
            <div class="group-head">
                <span class="group-icon" aria-hidden="true">${groupIcons[i] || '•'}</span>
                <h2 class="visual-title">${escapeHtml(g.title)}</h2>
                <span class="group-count">${g.items.length}</span>
            </div>
            <div class="chips">${g.items.map(t => `<span class="chip${usage.some(u => u.tool === t) ? ' chip-used' : ''}">${escapeHtml(t)}</span>`).join('')}</div>
        </section>`).join('');

    document.getElementById('skillsGrid').innerHTML = `
        ${kpis}
        <section class="visual span-5">
            <h2 class="visual-title">Hands-on Years by Tool</h2>
            <p class="visual-subtitle">Total time in the roles where I used each tool. Click a bar.</p>
            <div class="visual-body" id="toolYearsChart" style="height:340px"></div>
        </section>
        <section class="visual span-7">
            <h2 class="visual-title">Where I Used Each Tool</h2>
            <p class="visual-subtitle">Tool by role, oldest role on the left</p>
            <div class="visual-body heatmap-wrap" id="toolHeatmap"></div>
        </section>
        ${comp}
        <section class="visual span-12 skills-legend">
            <h2 class="visual-title">Full Toolkit</h2>
            <p class="visual-subtitle"><span class="chip chip-used">Highlighted</span> tools are ones I have used on the job</p>
        </section>
        ${groups}`;
    renderSkillCharts();
}

function renderSkillCharts() {
    const chart = document.getElementById('toolYearsChart');
    const heat = document.getElementById('toolHeatmap');
    if (!chart || !chart.clientWidth) return;
    const usage = toolUsage().slice(0, 12);
    const sel = skillsState.tool;
    const toggle = tool => {
        skillsState.tool = sel === tool ? null : tool;
        renderSkillCharts();
    };

    const items = usage.map(u => ({
        key: u.tool,
        label: u.tool,
        value: u.months / 12,
        dim: sel && sel !== u.tool ? 1 : 0,
        tip: [['Roles', String(u.roles.length)]]
    }));
    tween('skillYears', items, drawn => barChart(chart, drawn, {
        measure: 'Years',
        format: v => v.toFixed(1),
        maxValue: Math.ceil(usage[0].months / 12),
        onSelect: toggle,
        onClear: () => { if (skillsState.tool) toggle(skillsState.tool); }
    }), { from: tweens.has('skillYears') ? null : snapshot(items.map(d => ({ ...d, value: 0 })), {}), duration: 900 });

    const roles = experience.slice().reverse();
    const head = roles.map(r => `<th scope="col" title="${escapeHtml(r.org)}"><span><i style="background:${r.brand}"></i>${escapeHtml(r.short)}</span></th>`).join('');
    const body = usage.map((u, ri) => `
        <tr class="${sel && sel !== u.tool ? 'dim' : ''}${sel === u.tool ? ' on' : ''}">
            <th scope="row"><button type="button" data-tool="${escapeHtml(u.tool)}">${escapeHtml(u.tool)}</button></th>
            ${roles.map((r, ci) => {
                const used = u.roles.includes(r.key);
                return `<td>${used
                    ? `<span class="hm-cell" style="--d:${(ri + ci) * 22}ms" title="${escapeHtml(u.tool)} at ${escapeHtml(r.org)} (${roleDuration(r)})" aria-label="Used at ${escapeHtml(r.org)}"></span>`
                    : '<span class="hm-empty" aria-label="Not used"></span>'}</td>`;
            }).join('')}
        </tr>`).join('');
    heat.innerHTML = `<table class="heatmap"><thead><tr><td></td>${head}</tr></thead><tbody>${body}</tbody></table>`;
    heat.querySelectorAll('[data-tool]').forEach(b => b.addEventListener('click', () => toggle(b.dataset.tool)));
}

function renderCredentialsPage() {
    const edu = education.map(e => `
        <section class="visual span-6 cred-card">
            <div class="cred-icon">${icon.grad}</div>
            <div>
                <h2 class="visual-title">Education · ${e.year}</h2>
                <p class="cred-title">${escapeHtml(e.degree)}</p>
                <p class="cred-sub">${escapeHtml(e.school)}</p>
            </div>
        </section>`).join('');
    const certs = certifications.map(c => `
        <li class="cert">
            <span class="cert-icon">${icon.badge}</span>
            <div>
                <p class="cred-title">${escapeHtml(c.title)}</p>
                <p class="cred-sub">${escapeHtml(c.issuer)}${c.note ? ` · ${escapeHtml(c.note)}` : ''}</p>
            </div>
            ${c.url ? `<a class="cert-verify" href="${c.url}" target="_blank" rel="noopener noreferrer">Verify ↗</a>` : ''}
        </li>`).join('');
    const langs = languages.map(l => `
        <li><span>${escapeHtml(l.name)}</span><span class="lang-level ${l.level === 'Fluent' ? 'fluent' : ''}">${escapeHtml(l.level)}</span></li>`).join('');
    document.getElementById('credentialsGrid').innerHTML = `
        ${edu}
        <section class="visual span-8">
            <h2 class="visual-title">Professional Certifications</h2>
            <ul class="cert-list">${certs}</ul>
        </section>
        <section class="visual span-4">
            <h2 class="visual-title">Languages</h2>
            <ul class="lang-list">${langs}</ul>
        </section>`;
}

// ----------------------------------------
// Visual renderers
// ----------------------------------------

const renderers = {
    'kpi-years'(animate) {
        const el = document.querySelector('[data-visual="kpi-years"] .kpi-value');
        // During playback the experience counter follows the playhead
        const years = state.playMonth === null
            ? profile.yearsExperience
            : Math.min(profile.yearsExperience, Math.floor((state.playMonth + 1) / 12));
        countUp(el, years, { animate: animate || state.playMonth === null, from: animate ? 0 : undefined });
    },

    'kpi-projects'(animate) {
        const shown = selectedProjects().length;
        countUp(document.getElementById('kpiProjects'), shown, { animate: true, from: animate ? 0 : undefined });
        const narrowed = state.selection || filtersActive();
        document.getElementById('kpiProjectsLabel').textContent = narrowed
            ? `of ${projects.length} delivered`
            : 'Delivered';
        const perYear = countBy(selectedProjects(), p => p.year);
        sparkline(document.getElementById('kpiSpark'), allYears.map(y => perYear.get(y) || 0), { animate: true });
    },

    'kpi-degree'() {},
    'kpi-cert'() {},

    category(animate) {
        const container = document.getElementById('categoryChart');
        const isSource = state.selection?.field === 'category';
        const counts = countBy(isSource ? filteredProjects() : selectedProjects(), p => p.category);
        const selectedKey = isSource ? state.selection.value : null;
        const items = categories
            .filter(c => state.filters.categories.has(c.key))
            .map(c => ({
                key: c.key,
                label: c.label,
                color: c.color,
                value: counts.get(c.key) || 0,
                dim: selectedKey && selectedKey !== c.key ? 1 : 0
            }));

        if (state.tableViews.has('category')) {
            resetTween('category');
            const total = items.reduce((s, d) => s + d.value, 0) || 1;
            dataTable(container,
                [{ label: 'Category' }, { label: 'Projects', num: true }, { label: 'Share', num: true }],
                items.map(d => [d.label, d.value, `${Math.round((d.value / total) * 100)}%`]));
            return;
        }
        if (!items.some(d => d.value)) {
            resetTween('category');
            container.innerHTML = '<p class="empty-state">No projects match the current filters.</p>';
            return;
        }
        tween('category', items, (drawn, meta) => donutChart(container, drawn, {
            sweep: meta.sweep,
            onSelect: key => select('category', key),
            onClear: () => clearSelection('category')
        }), {
            meta: { sweep: 1 },
            // The intro sweeps the ring round from twelve o'clock
            from: animate ? snapshot(items, { sweep: 0 }) : null,
            duration: animate ? 1100 : 600
        });
    },

    tool(animate) {
        const container = document.getElementById('toolChart');
        const isSource = state.selection?.field === 'tool';
        const totals = countBy(filteredProjects(), p => p.tools);
        const top = [...totals.entries()]
            .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
            .slice(0, 8);
        const highlighted = state.selection && !isSource ? countBy(selectedProjects(), p => p.tools) : null;
        const selectedKey = isSource ? state.selection.value : null;
        const items = top.map(([tool, value]) => ({
            key: tool,
            label: tool,
            value,
            highlight: highlighted ? (highlighted.get(tool) || 0) : undefined,
            dim: selectedKey && selectedKey !== tool ? 1 : 0
        }));

        if (state.tableViews.has('tool')) {
            resetTween('tool');
            dataTable(container,
                [{ label: 'Tool' }, { label: 'Projects', num: true }].concat(highlighted ? [{ label: 'In selection', num: true }] : []),
                items.map(d => [d.label, d.value].concat(highlighted ? [d.highlight] : [])));
            return;
        }
        if (!items.length) {
            resetTween('tool');
            container.innerHTML = '<p class="empty-state">No projects match the current filters.</p>';
            return;
        }
        const maxValue = niceMax(Math.max(...items.map(d => d.value)));
        tween('tool', items, drawn => barChart(container, drawn, {
            maxValue,
            onSelect: key => select('tool', key),
            onClear: () => clearSelection('tool')
        }), {
            from: animate ? snapshot(items.map(d => ({ ...d, value: 0, highlight: undefined })), {}) : null,
            duration: animate ? 1000 : 600
        });
    },

    year(animate) {
        const container = document.getElementById('yearChart');
        const isSource = state.selection?.field === 'year';
        const totals = countBy(filteredProjects(), p => p.year);
        const highlighted = state.selection && !isSource ? countBy(selectedProjects(), p => p.year) : null;
        const items = allYears
            .filter(y => state.filters.years.has(y))
            .map(y => ({
                key: y,
                label: String(y),
                value: totals.get(y) || 0,
                highlight: highlighted ? (highlighted.get(y) || 0) : undefined,
                dim: isSource && state.selection.value !== y ? 1 : 0
            }));

        if (state.tableViews.has('year')) {
            resetTween('year');
            dataTable(container,
                [{ label: 'Year' }, { label: 'Projects', num: true }].concat(highlighted ? [{ label: 'In selection', num: true }] : []),
                items.map(d => [d.label, d.value].concat(highlighted ? [d.highlight] : [])));
            return;
        }
        if (!items.length) {
            resetTween('year');
            container.innerHTML = '<p class="empty-state">No projects match the current filters.</p>';
            return;
        }
        const maxValue = niceMax(Math.max(...items.map(d => d.value)));
        tween('year', items, drawn => columnChart(container, drawn, {
            maxValue,
            onSelect: key => select('year', key),
            onClear: () => clearSelection('year')
        }), {
            from: animate ? snapshot(items.map(d => ({ ...d, value: 0, highlight: undefined })), {}) : null,
            duration: animate ? 1000 : 600
        });
    },

    timeline() {
        const container = document.getElementById('timelineChart');
        const width = container.clientWidth;
        const theme = document.documentElement.getAttribute('data-theme');
        if (!timeline.chart || timeline.width !== width || timeline.theme !== theme) {
            timeline.width = width;
            timeline.theme = theme;
            timeline.chart = timelineChart(container, {
                ...timelineAxis,
                spans: experience.slice().reverse().map(r => ({
                    key: r.key,
                    lane: 'career',
                    label: r.short,
                    start: r.start,
                    end: r.end,
                    labelMode: 'inside',
                    color: r.brand,
                    textColor: textOn(r.brand),
                    tooltip: [
                        [r.org, ''],
                        ['Role', r.title],
                        ['Period', `${formatMonth(r.start)} – ${r.end === 'now' ? 'Present' : formatMonth(r.end)}`],
                        ['Duration', roleDuration(r)],
                        ['', 'Click for details']
                    ],
                    onSelect: () => openRole(r.key)
                })).concat(milestones.filter(m => m.type === 'span').map(m => ({
                    ...m,
                    color: 'var(--tl-cert)'
                }))),
                points: milestones.filter(m => m.type === 'point').map(m => ({ ...m, color: 'var(--tl-cert)' })),
                dots: projects
                    .slice()
                    .sort((a, b) => projectMonth(a) - projectMonth(b) || a.id - b.id)
                    .map(p => ({
                        id: p.id,
                        title: p.title,
                        date: projectYM(p),
                        when: p.date ? formatMonth(p.date) : String(p.year),
                        category: categoryByKey[p.category].label,
                        categoryKey: p.category,
                        color: categoryByKey[p.category].color
                    })),
                onSelectDot: d => select('category', d.categoryKey)
            });
            const slider = document.getElementById('tlSlider');
            slider.max = todayMonth;
        }
        updateTimeline();
    },

    table() {
        overviewGallery.render();
    }
};

function renderVisual(key, animate = false) {
    if (renderers[key]) renderers[key](animate);
}

function renderAll() {
    hideTooltip();
    state.rendered.forEach(key => renderVisual(key));
    projectsGallery.render();
    renderFilterPane();
}

// ----------------------------------------
// Filters pane
// ----------------------------------------

function renderFilterPane() {
    const all = projects;
    const catCounts = countBy(all, p => p.category);
    const yearCounts = countBy(all, p => p.year);
    const { categories: cats, years, tool } = state.filters;

    const checkboxCard = (id, title, options, selected, total) => {
        const isFiltered = selected.size !== total;
        const summary = isFiltered
            ? `is ${options.filter(o => selected.has(o.value)).map(o => o.label).join(', ') || '(none)'}`
            : 'is (All)';
        return `<div class="filter-card${isFiltered ? ' active' : ''}">
            <div class="filter-card-head">
                <h3>${title}</h3>
                <button class="filter-clear" data-clear="${id}" ${isFiltered ? '' : 'hidden'}>Clear</button>
            </div>
            <div class="filter-summary">${escapeHtml(summary)}</div>
            <div class="filter-options">
                ${options.map(o => `<label>
                    <input type="checkbox" data-filter="${id}" value="${o.value}" ${selected.has(o.value) ? 'checked' : ''}>
                    ${o.swatch ? `<span class="cat-dot" style="background:${o.swatch}"></span>` : ''}
                    <span>${escapeHtml(o.label)}</span>
                    <span class="opt-count">${o.count}</span>
                </label>`).join('')}
            </div>
        </div>`;
    };

    const html = [
        checkboxCard('category', 'Category',
            categories.map(c => ({ value: c.key, label: c.label, swatch: c.color, count: catCounts.get(c.key) || 0 })),
            cats, categories.length),
        checkboxCard('year', 'Year',
            allYears.slice().reverse().map(y => ({ value: y, label: String(y), count: yearCounts.get(y) || 0 })),
            years, allYears.length),
        `<div class="filter-card${tool ? ' active' : ''}">
            <div class="filter-card-head">
                <h3>Tool</h3>
                <button class="filter-clear" data-clear="tool" ${tool ? '' : 'hidden'}>Clear</button>
            </div>
            <div class="filter-summary">${tool ? `is ${escapeHtml(tool)}` : 'is (All)'}</div>
            <select class="filter-select" data-filter="tool" aria-label="Filter by tool">
                <option value="">All tools</option>
                ${allTools.map(t => `<option value="${escapeHtml(t)}" ${t === tool ? 'selected' : ''}>${escapeHtml(t)}</option>`).join('')}
            </select>
        </div>`
    ].join('');

    const cardsEl = document.getElementById('filterCards');
    cardsEl.innerHTML = html;

    const note = document.getElementById('selectionNote');
    if (state.selection) {
        note.hidden = false;
        note.innerHTML = `Cross-filtered by <strong>${fieldLabels[state.selection.field]}: ${escapeHtml(selectionLabel(state.selection))}</strong>. <button type="button" id="clearSelectionBtn">Clear selection</button>`;
        document.getElementById('clearSelectionBtn').addEventListener('click', () => clearSelection());
    } else {
        note.hidden = true;
    }
}

function setupFilterPane() {
    const cardsEl = document.getElementById('filterCards');

    cardsEl.addEventListener('change', e => {
        const input = e.target;
        const field = input.dataset.filter;
        if (field === 'category') {
            input.checked ? state.filters.categories.add(input.value) : state.filters.categories.delete(input.value);
        } else if (field === 'year') {
            const year = Number(input.value);
            input.checked ? state.filters.years.add(year) : state.filters.years.delete(year);
        } else if (field === 'tool') {
            state.filters.tool = input.value;
        }
        // A selection that the new filters exclude no longer makes sense
        if (state.selection && !filteredProjects().some(p => matchesSelection(p, state.selection))) {
            state.selection = null;
        }
        renderAll();
    });

    cardsEl.addEventListener('click', e => {
        const field = e.target.dataset?.clear;
        if (!field) return;
        if (field === 'category') state.filters.categories = new Set(categories.map(c => c.key));
        if (field === 'year') state.filters.years = new Set(allYears);
        if (field === 'tool') state.filters.tool = '';
        renderAll();
    });

    document.getElementById('clearAll').addEventListener('click', () => {
        state.filters = { categories: new Set(categories.map(c => c.key)), years: new Set(allYears), tool: '' };
        state.selection = null;
        renderAll();
    });

    // Drawer behaviour on narrow screens
    const pane = document.getElementById('filtersPane');
    const toggle = document.getElementById('filtersToggle');
    const backdrop = document.getElementById('focusBackdrop');
    const setOpen = open => {
        pane.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', String(open));
        backdrop.hidden = !open && !document.querySelector('.visual.focused');
    };
    toggle.addEventListener('click', () => setOpen(!pane.classList.contains('open')));
    document.getElementById('paneClose').addEventListener('click', () => setOpen(false));
    backdrop.addEventListener('click', () => {
        setOpen(false);
        unfocusVisual();
    });
}

// ----------------------------------------
// Visual header: focus mode and "show as a table"
// ----------------------------------------

const icons = {
    focus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"></path></svg>',
    more: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"></circle><circle cx="12" cy="12" r="1.8"></circle><circle cx="19" cy="12" r="1.8"></circle></svg>',
    back: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7"></path></svg>'
};

function setupVisualHeaders() {
    document.querySelectorAll('[data-chart], [data-visual="table"]').forEach(visual => {
        const key = visual.dataset.visual;
        const isChart = visual.hasAttribute('data-chart');

        const header = document.createElement('div');
        header.className = 'visual-header';
        header.innerHTML = `
            <button class="vh-btn" data-action="focus" aria-label="Focus mode" title="Focus mode">${icons.focus}</button>
            ${isChart ? `<button class="vh-btn" data-action="menu" aria-label="More options" title="More options" aria-haspopup="true" aria-expanded="false">${icons.more}</button>
            <div class="vh-menu" role="menu" hidden>
                <button role="menuitem" data-action="table">Show as a table</button>
                <button role="menuitem" data-action="clear">Clear selection</button>
            </div>` : ''}`;
        visual.appendChild(header);

        const focusBar = document.createElement('div');
        focusBar.className = 'focus-bar';
        focusBar.innerHTML = `<button type="button" data-action="unfocus">${icons.back} Back to report</button>`;
        visual.appendChild(focusBar);

        visual.addEventListener('click', e => {
            const btn = e.target.closest('[data-action]');
            if (!btn || !visual.contains(btn)) return;
            const action = btn.dataset.action;
            const menu = visual.querySelector('.vh-menu');
            const menuBtn = visual.querySelector('[data-action="menu"]');

            if (action === 'focus') {
                visual.classList.contains('focused') ? unfocusVisual() : focusVisual(visual);
            } else if (action === 'unfocus') {
                unfocusVisual();
            } else if (action === 'menu') {
                const open = menu.hidden;
                closeMenus();
                menu.hidden = !open;
                menuBtn.setAttribute('aria-expanded', String(open));
                if (open) menu.querySelector('button').focus();
            } else if (action === 'table') {
                state.tableViews.has(key) ? state.tableViews.delete(key) : state.tableViews.add(key);
                btn.textContent = state.tableViews.has(key) ? 'Show as a chart' : 'Show as a table';
                closeMenus();
                renderVisual(key);
            } else if (action === 'clear') {
                closeMenus();
                clearSelection();
            }
        });
    });

    document.addEventListener('click', e => {
        if (!e.target.closest('.visual-header')) closeMenus();
    });
}

function closeMenus() {
    document.querySelectorAll('.vh-menu').forEach(m => { m.hidden = true; });
    document.querySelectorAll('[data-action="menu"]').forEach(b => b.setAttribute('aria-expanded', 'false'));
}

function focusVisual(visual) {
    unfocusVisual();
    visual.classList.add('focused');
    document.getElementById('focusBackdrop').hidden = false;
    visual.querySelector('[data-action="unfocus"]').focus();
}

function unfocusVisual() {
    const focused = document.querySelector('.visual.focused');
    if (!focused) return;
    focused.classList.remove('focused');
    if (!document.getElementById('filtersPane').classList.contains('open')) {
        document.getElementById('focusBackdrop').hidden = true;
    }
    focused.querySelector('[data-action="focus"]')?.focus();
}

// ----------------------------------------
// Pages
// ----------------------------------------

const pages = ['overview', 'experience', 'projects', 'skills', 'credentials', 'contact'];
// The Filters pane only applies to pages with project visuals
const pagesWithFilters = ['overview', 'projects'];

function showPage(route) {
    // Routes look like "projects" or "projects/11" (a project's drill-through)
    let [name, sub] = String(route || '').split('/');
    if (!pages.includes(name)) name = 'overview';
    unfocusVisual();
    document.querySelectorAll('.page').forEach(p => {
        const active = p.dataset.page === name;
        const wasActive = p.classList.contains('active');
        p.classList.toggle('active', active);
        if (active && !wasActive && state.pageShown) {
            // Replay the entrance animation for this page's visuals
            p.classList.remove('entering');
            void p.offsetWidth;
            p.classList.add('entering');
        }
    });
    state.pageShown = true;
    document.body.classList.toggle('no-filters', !pagesWithFilters.includes(name));
    if (name === 'skills') requestAnimationFrame(renderSkillCharts);
    document.querySelectorAll('.page-tab').forEach(t => {
        const active = t.dataset.goto === name;
        t.setAttribute('aria-selected', String(active));
        t.tabIndex = active ? 0 : -1;
        if (active) t.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
    document.getElementById('canvas').scrollTop = 0;
    if (name === 'projects' && sub) renderProjectDetail(sub);
    else closeProjectDetail();
}

function setupPages() {
    document.querySelectorAll('[data-goto]').forEach(el => {
        el.addEventListener('click', e => {
            e.preventDefault();
            const name = el.dataset.goto;
            if (location.hash !== `#${name}`) history.pushState(null, '', `#${name}`);
            showPage(name);
        });
    });

    // Arrow keys move between tabs
    const tabs = [...document.querySelectorAll('.page-tab')];
    tabs.forEach((tab, i) => {
        tab.addEventListener('keydown', e => {
            const forward = e.key === 'ArrowDown' || e.key === 'ArrowRight';
            const back = e.key === 'ArrowUp' || e.key === 'ArrowLeft';
            if (!forward && !back) return;
            e.preventDefault();
            const next = tabs[(i + (forward ? 1 : tabs.length - 1)) % tabs.length];
            next.focus();
            next.click();
        });
    });

    // Collapse the navigation to an icon rail (remembered per browser)
    const collapse = document.getElementById('navCollapse');
    const setCollapsed = collapsed => {
        document.body.classList.toggle('nav-collapsed', collapsed);
        collapse.setAttribute('aria-expanded', String(!collapsed));
        collapse.setAttribute('aria-label', collapsed ? 'Expand page navigation' : 'Collapse page navigation');
    };
    try { setCollapsed(localStorage.getItem('report-nav') === 'collapsed'); } catch (e) {}
    collapse.addEventListener('click', () => {
        const collapsed = !document.body.classList.contains('nav-collapsed');
        setCollapsed(collapsed);
        try { localStorage.setItem('report-nav', collapsed ? 'collapsed' : 'open'); } catch (e) {}
    });

    window.addEventListener('popstate', () => showPage(location.hash.slice(1)));
    showPage(location.hash.slice(1));
}

// ----------------------------------------
// Load sequence: visuals "refresh" one after another
// ----------------------------------------

function loadVisuals() {
    let firstVisit = true;
    try {
        firstVisit = !sessionStorage.getItem('report-loaded');
        sessionStorage.setItem('report-loaded', '1');
    } catch (e) {}

    const quick = reducedMotion || !firstVisit;
    const visuals = [...document.querySelectorAll('.visual[data-visual]')];

    visuals.forEach((visual, i) => {
        const delay = quick ? 0 : 450 + i * 140;
        setTimeout(() => {
            visual.classList.remove('loading');
            if (!quick) visual.classList.add('rendered');
            state.rendered.add(visual.dataset.visual);
            renderVisual(visual.dataset.visual, !reducedMotion);
        }, delay);
    });

    const done = quick ? 0 : 450 + visuals.length * 140;
    setTimeout(() => {
        const status = document.getElementById('refreshStatus');
        status.classList.add('done');
        document.getElementById('loadProgress').classList.add('done');
        startTyper();
        // The career replays once on arrival; the play button repeats it
        if (firstVisit && !reducedMotion) setTimeout(startPlayback, 700);
        const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
        document.getElementById('refreshText').innerHTML = `<span class="status-text-long">Last refreshed: </span>${date}`;
    }, done);
}

// Re-draw charts when their tile changes size (window resize, focus mode)
function setupResize() {
    const chartKeys = new Map([['categoryChart', 'category'], ['toolChart', 'tool'], ['yearChart', 'year'], ['timelineChart', 'timeline']]);
    const widths = new Map();
    const observer = new ResizeObserver(entries => {
        entries.forEach(entry => {
            const key = chartKeys.get(entry.target.id);
            const size = `${Math.round(entry.contentRect.width)}x${Math.round(entry.contentRect.height)}`;
            if (widths.get(key) === size) return;
            const first = !widths.has(key);
            widths.set(key, size);
            if (!first && state.rendered.has(key)) requestAnimationFrame(() => renderVisual(key));
        });
    });
    chartKeys.forEach((_, id) => observer.observe(document.getElementById(id)));
    let skillWidth = 0;
    new ResizeObserver(entries => {
        const w = Math.round(entries[0].contentRect.width);
        if (w && w !== skillWidth) {
            skillWidth = w;
            requestAnimationFrame(renderSkillCharts);
        }
    }).observe(document.getElementById('toolYearsChart'));
}

// ----------------------------------------
// Role line that types itself out
// ----------------------------------------

function startTyper() {
    const el = document.getElementById('roleTyper');
    if (!el || reducedMotion) return;
    const phrases = [
        'Business Intelligence Analyst',
        'Data Analytics & Automation Manager, Teach For All',
        'Monitoring, Evaluation & Learning',
        'Microsoft Certified: PL-300',
        'MSc Data Analytics'
    ];
    let phrase = 0;
    let chars = phrases[0].length;
    let deleting = true;
    let wait = 2600;

    const step = () => {
        const text = phrases[phrase];
        if (deleting) {
            chars--;
            if (chars === 0) {
                deleting = false;
                phrase = (phrase + 1) % phrases.length;
            }
        } else {
            chars++;
        }
        el.textContent = phrases[phrase].slice(0, chars);
        let delay = deleting ? 28 : 55;
        if (!deleting && chars === phrases[phrase].length) {
            deleting = true;
            delay = 2600;
        }
        setTimeout(step, delay);
    };
    setTimeout(step, wait);
}

// ----------------------------------------
// Timeline playback: the whole report replays the career month by month
// ----------------------------------------

const timeline = { chart: null, width: 0, theme: '', raf: null, playing: false, position: 0 };

function updateTimeline() {
    if (!timeline.chart) return;
    const playing = state.playMonth !== null;
    const position = playing ? timeline.position : timeline.chart.total;
    timeline.chart.update(position, { showHead: playing });

    const slider = document.getElementById('tlSlider');
    slider.value = playing ? Math.floor(timeline.position) : todayMonth;
    const ym = playing ? Math.floor(timeline.position) : todayMonth;
    const year = timelineOrigin.y + Math.floor(ym / 12);
    const readout = document.getElementById('tlReadout');
    readout.textContent = year;
    readout.classList.toggle('live', playing);

    const btn = document.getElementById('tlPlay');
    btn.setAttribute('aria-label', timeline.playing ? 'Pause timeline' : 'Play timeline');
    btn.classList.toggle('playing', timeline.playing);
    btn.querySelector('.tl-play-text').textContent = timeline.playing ? 'Pause' : (playing ? 'Resume' : 'Play my career');
}

// Quiet years move quickly; years with work in them slow down
const monthDuration = m => (m < monthIndex('2024-01', timelineOrigin) ? 28 : 120);

function startPlayback() {
    if (reducedMotion) return;
    if (state.playMonth === null) {
        timeline.position = 0;
        state.playMonth = 0;
        renderAll();
    }
    timeline.playing = true;
    let last = performance.now();

    const frame = t => {
        if (!timeline.playing) return;
        const elapsed = Math.max(0, t - last);
        last = t;
        const before = Math.floor(timeline.position);
        timeline.position = Math.min(todayMonth, timeline.position + elapsed / monthDuration(before));
        const after = Math.floor(timeline.position);

        if (after !== before) {
            state.playMonth = after;
            // Only redraw the report when something new comes into range
            const changed = projects.some(p => projectMonth(p) === after) || after % 12 === 0;
            if (changed) renderAll(); else updateTimeline();
        } else {
            updateTimeline();
        }

        if (timeline.position >= todayMonth) {
            finishPlayback();
            return;
        }
        timeline.raf = requestAnimationFrame(frame);
    };
    updateTimeline();
    timeline.raf = requestAnimationFrame(frame);
}

function pausePlayback() {
    timeline.playing = false;
    cancelAnimationFrame(timeline.raf);
    updateTimeline();
}

// Jump to the full picture (end of playback, or the visitor took over)
function finishPlayback() {
    timeline.playing = false;
    cancelAnimationFrame(timeline.raf);
    if (state.playMonth === null) return;
    state.playMonth = null;
    renderAll();
}

function setupTimelineControls() {
    document.getElementById('tlPlay').addEventListener('click', () => {
        if (timeline.playing) pausePlayback(); else startPlayback();
    });
    document.getElementById('tlSlider').addEventListener('input', e => {
        timeline.playing = false;
        cancelAnimationFrame(timeline.raf);
        const value = Number(e.target.value);
        if (value >= todayMonth) {
            state.playMonth = null;
        } else {
            timeline.position = value;
            state.playMonth = value;
        }
        renderAll();
    });
}

// ----------------------------------------
// Theme picker
// ----------------------------------------

const themes = [
    { key: 'executive', label: 'Executive Dark', swatches: ['#14171c', '#118dff', '#e66c37', '#f2c811'] },
    { key: 'navy', label: 'Navy & Gold', swatches: ['#0a1a33', '#c09305', '#2b9be0', '#e0662e'] },
    { key: 'classic', label: 'Classic Light', swatches: ['#eef0f3', '#118dff', '#e66c37', '#8a63d2'] }
];

function setupThemePicker() {
    const button = document.getElementById('themeButton');
    const menu = document.getElementById('themeMenu');
    const render = () => {
        const current = document.documentElement.getAttribute('data-theme');
        menu.innerHTML = themes.map(t => `<button type="button" role="menuitemradio" aria-checked="${t.key === current}" data-theme-key="${t.key}">
            <span class="theme-swatches">${t.swatches.map(c => `<span style="background:${c}"></span>`).join('')}</span>
            <span>${t.label}</span>
            <span class="theme-check" aria-hidden="true">${t.key === current ? '✓' : ''}</span>
        </button>`).join('');
    };
    const setOpen = open => {
        menu.hidden = !open;
        button.setAttribute('aria-expanded', String(open));
        if (open) {
            render();
            menu.querySelector('[aria-checked="true"]')?.focus();
        }
    };

    button.addEventListener('click', e => {
        e.stopPropagation();
        setOpen(menu.hidden);
    });
    menu.addEventListener('click', e => {
        const choice = e.target.closest('[data-theme-key]');
        if (!choice) return;
        document.documentElement.setAttribute('data-theme', choice.dataset.themeKey);
        try {
            localStorage.setItem('report-theme', choice.dataset.themeKey);
        } catch (err) {}
        setOpen(false);
        button.focus();
        if (state.rendered.has('timeline')) renderVisual('timeline');
    });
    document.addEventListener('click', e => {
        if (!menu.hidden && !e.target.closest('#themeMenu')) setOpen(false);
    });
    menu.addEventListener('keydown', e => {
        if (e.key === 'Escape') {
            e.stopPropagation();
            setOpen(false);
            button.focus();
        }
    });
}

// ----------------------------------------
// Live preview of a published Power BI report
// ----------------------------------------

function setupPreview() {
    const modal = document.getElementById('previewModal');
    const frame = document.getElementById('previewFrame');
    let opener = null;
    frame.addEventListener('load', () => {
        if (frame.src !== 'about:blank') modal.classList.add('loaded');
    });

    document.getElementById('projectTable').addEventListener('click', e => {
        const btn = e.target.closest('[data-preview]');
        if (!btn) return;
        const project = projects.find(p => String(p.id) === btn.dataset.preview);
        opener = btn;
        document.getElementById('previewTitle').textContent = project.title;
        document.getElementById('previewOpen').href = project.link;
        modal.classList.remove('loaded');
        frame.src = project.link;
        modal.hidden = false;
        document.getElementById('focusBackdrop').hidden = false;
        document.getElementById('previewClose').focus();
    });

    const close = () => {
        if (modal.hidden) return;
        modal.hidden = true;
        frame.src = 'about:blank';
        document.getElementById('focusBackdrop').hidden = true;
        opener?.focus();
    };
    document.getElementById('previewClose').addEventListener('click', close);
    document.getElementById('focusBackdrop').addEventListener('click', close);
    return close;
}

document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (!document.getElementById('previewModal').hidden) return closePreview();
    if (document.querySelector('.vh-menu:not([hidden])')) return closeMenus();
    if (document.querySelector('.visual.focused')) return unfocusVisual();
    if (document.getElementById('filtersPane').classList.contains('open')) {
        return document.getElementById('paneClose').click();
    }
    clearSelection();
});

renderExperiencePage();
renderProjectsPage();
renderSkillsPage();
renderCredentialsPage();
renderContactPage();
setupProjectNavigation();
setupThemePicker();
setupPages();
setupFilterPane();
setupVisualHeaders();
setupTimelineControls();
const closePreview = setupPreview();
renderFilterPane();
setupResize();
loadVisuals();
