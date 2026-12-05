// ========================================
// Charts: small hand-built SVG visuals
// ========================================

const SVG_NS = 'http://www.w3.org/2000/svg';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function svgEl(tag, attrs = {}, parent) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [key, value] of Object.entries(attrs)) {
        if (key === 'style') {
            // Custom properties (--name) need setProperty; the rest assign directly
            Object.entries(value).forEach(([k, v]) => {
                if (k.startsWith('--')) el.style.setProperty(k, v); else el.style[k] = v;
            });
        } else if (key === 'text') {
            el.textContent = value;
        } else {
            el.setAttribute(key, value);
        }
    }
    if (parent) parent.appendChild(el);
    return el;
}

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, ch => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
}

const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = t => 1 - Math.pow(1 - t, 3);

// ----------------------------------------
// Tween: animate a chart from its last drawn state to new data.
// items: [{ key, value, highlight?, dim }] - numeric fields are interpolated,
// and draw() is called every frame with the in-between values.
// ----------------------------------------

const tweens = new Map();

function snapshot(items, meta) {
    return {
        items: new Map(items.map(d => [d.key, { value: d.value, highlight: d.highlight, dim: d.dim || 0 }])),
        meta: { ...meta }
    };
}

function tween(key, items, draw, { meta = {}, from = null, duration = 600 } = {}) {
    const running = tweens.get(key);
    if (running?.raf) cancelAnimationFrame(running.raf);
    const prev = from || running?.current;

    if (!prev || reducedMotion) {
        draw(items, meta, true);
        tweens.set(key, { current: snapshot(items, meta) });
        return;
    }

    const record = { current: prev, raf: null };
    tweens.set(key, record);
    const start = performance.now();

    const frame = now => {
        const t = Math.min(1, Math.max(0, (now - start) / duration));
        const e = easeOut(t);
        let drawnItems = items;
        let drawnMeta = meta;

        if (t < 1) {
            drawnItems = items.map(d => {
                const p = prev.items.get(d.key) || { value: 0, highlight: undefined, dim: d.dim || 0 };
                const usesHighlight = d.highlight !== undefined || p.highlight !== undefined;
                return {
                    ...d,
                    value: lerp(p.value, d.value, e),
                    highlight: usesHighlight ? lerp(p.highlight ?? p.value, d.highlight ?? d.value, e) : undefined,
                    dim: lerp(p.dim, d.dim || 0, e)
                };
            });
            drawnMeta = Object.fromEntries(Object.entries(meta).map(([k, v]) => [k, lerp(prev.meta[k] ?? v, v, e)]));
        }

        draw(drawnItems, drawnMeta, t === 1);
        record.current = snapshot(drawnItems, drawnMeta);
        record.raf = t < 1 ? requestAnimationFrame(frame) : null;
    };
    record.raf = requestAnimationFrame(frame);
}

function resetTween(key) {
    const running = tweens.get(key);
    if (running?.raf) cancelAnimationFrame(running.raf);
    tweens.delete(key);
}

const dimOpacity = dim => 1 - 0.7 * dim;

// ----------------------------------------
// Tooltip
// ----------------------------------------

const tooltipEl = document.getElementById('tooltip');

function showTooltip(event, rows) {
    tooltipEl.innerHTML = rows.map(([label, value]) =>
        `<div class="tooltip-row"><span>${escapeHtml(label)}</span><span>${escapeHtml(value)}</span></div>`
    ).join('');
    tooltipEl.hidden = false;
    moveTooltip(event);
}

function moveTooltip(event) {
    let x;
    let y;
    if (event.clientX !== undefined && event.type.startsWith('mouse')) {
        x = event.clientX + 14;
        y = event.clientY + 14;
    } else {
        const box = event.target.getBoundingClientRect();
        x = box.right + 8;
        y = box.top;
    }
    const { offsetWidth: w, offsetHeight: h } = tooltipEl;
    if (x + w > window.innerWidth - 8) x = Math.max(8, x - w - 28);
    if (y + h > window.innerHeight - 8) y = Math.max(8, y - h - 28);
    tooltipEl.style.left = `${x}px`;
    tooltipEl.style.top = `${y}px`;
}

function hideTooltip() {
    tooltipEl.hidden = true;
}

// Wire hover, focus and click/keyboard selection onto a mark's hit target
function bindMark(el, { label, tooltip, onSelect }) {
    el.setAttribute('tabindex', '0');
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', label);
    el.addEventListener('mouseenter', e => showTooltip(e, tooltip));
    el.addEventListener('mousemove', moveTooltip);
    el.addEventListener('mouseleave', hideTooltip);
    el.addEventListener('focus', e => showTooltip(e, tooltip));
    el.addEventListener('blur', hideTooltip);
    el.addEventListener('click', e => {
        e.stopPropagation();
        onSelect();
    });
    el.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect();
        }
    });
}

// Keep keyboard focus on the same mark across a redraw
function focusedMarkLabel(container) {
    const active = document.activeElement;
    return active && container.contains(active) ? active.getAttribute('aria-label')?.split(':')[0] : null;
}

function restoreFocus(container, label) {
    if (!label) return;
    const match = [...container.querySelectorAll('[role="button"]')]
        .find(el => el.getAttribute('aria-label')?.split(':')[0] === label);
    match?.focus({ preventScroll: true });
}

// ----------------------------------------
// Bar geometry: square at the baseline, 4px rounded data end
// ----------------------------------------

function barPathH(x, y, w, h) {
    if (w <= 0.5) return '';
    const r = Math.min(4, w, h / 2);
    return `M${x},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h - r} Q${x + w},${y + h} ${x + w - r},${y + h} H${x} Z`;
}

function barPathV(x, y, w, h) {
    if (h <= 0.5) return '';
    const r = Math.min(4, h, w / 2);
    const base = y + h;
    return `M${x},${base} V${y + r} Q${x},${y} ${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${base} Z`;
}

function niceMax(value) {
    if (value <= 4) return Math.max(1, value);
    const step = value <= 8 ? 2 : value <= 20 ? 4 : 10;
    return Math.ceil(value / step) * step;
}

// ----------------------------------------
// Donut
// items: [{ key, label, color, value, dim }]; meta.sweep (0-1) draws the ring in
// ----------------------------------------

function donutChart(container, items, { onSelect, onClear, sweep = 1, totalLabel = 'projects' }) {
    const keepFocus = focusedMarkLabel(container);
    container.innerHTML = '';
    const total = items.reduce((sum, d) => sum + d.value, 0);

    const wrap = document.createElement('div');
    wrap.className = 'donut-wrap';
    container.appendChild(wrap);

    const size = 168;
    const r = 64;
    const stroke = 24;
    const circumference = 2 * Math.PI * r;
    const visible = items.filter(d => d.value > 0.01);
    const gap = visible.length > 1 ? 2 : 0;

    const svg = svgEl('svg', { viewBox: `0 0 ${size} ${size}`, class: 'chart donut', role: 'img', 'aria-label': `Projects by category, ${Math.round(total)} in total` }, wrap);
    svg.addEventListener('click', () => onClear());
    svgEl('circle', { cx: size / 2, cy: size / 2, r, fill: 'none', 'stroke-width': stroke, class: 'donut-track' }, svg);
    const ring = svgEl('g', { transform: `rotate(-90 ${size / 2} ${size / 2})` }, svg);

    let offset = 0;
    visible.forEach(d => {
        const length = total ? (d.value / total) * circumference * sweep : 0;
        const drawn = Math.max(0, length - gap);
        const seg = svgEl('circle', {
            cx: size / 2,
            cy: size / 2,
            r,
            fill: 'none',
            'stroke-width': stroke,
            'stroke-dasharray': `${drawn} ${circumference}`,
            'stroke-dashoffset': -offset,
            class: 'mark donut-seg',
            style: { stroke: d.color, opacity: dimOpacity(d.dim) }
        }, ring);
        const value = Math.round(d.value);
        const share = total ? Math.round((d.value / total) * 100) : 0;
        bindMark(seg, {
            label: `${d.label}: ${value} projects, ${share}%`,
            tooltip: [['Category', d.label], ['Projects', value], ['Share', `${share}%`]],
            onSelect: () => onSelect(d.key)
        });
        offset += length;
    });

    svgEl('text', { x: size / 2, y: size / 2 + 4, 'text-anchor': 'middle', class: 'donut-center-value', text: Math.round(total) }, svg);
    svgEl('text', { x: size / 2, y: size / 2 + 22, 'text-anchor': 'middle', text: totalLabel }, svg);

    // Legend doubles as the keyboard-friendly way to select a category
    const legend = document.createElement('ul');
    legend.className = 'legend';
    items.forEach(d => {
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('aria-pressed', String(d.dim < 0.5 && items.some(i => i.dim > 0.5)));
        btn.style.opacity = d.dim > 0.01 ? 1 - 0.55 * d.dim : '';
        btn.innerHTML = `<span class="swatch" style="background:${d.color}"></span><span>${escapeHtml(d.label)}</span><span class="legend-count">${Math.round(d.value)}</span>`;
        btn.addEventListener('click', () => onSelect(d.key));
        li.appendChild(btn);
        legend.appendChild(li);
    });
    wrap.appendChild(legend);
    restoreFocus(container, keepFocus);
}

// ----------------------------------------
// Horizontal bar chart
// items: [{ key, label, value, highlight?, dim }]
// highlight (when defined) draws the cross-highlighted share over a ghost bar
// ----------------------------------------

function barChart(container, items, { onSelect, onClear, maxValue, color = 'var(--series-1)', measure = 'Projects', dimension = 'Tool', format = v => Math.round(v) }) {
    const keepFocus = focusedMarkLabel(container);
    container.innerHTML = '';
    const width = container.clientWidth || 300;
    const height = container.clientHeight || 220;
    const labelW = Math.min(110, width * 0.38);
    const valueW = 36;
    const plotW = Math.max(40, width - labelW - valueW);
    const max = maxValue || niceMax(Math.max(1, ...items.map(d => d.value)));
    const band = height / Math.max(items.length, 1);
    const barH = Math.min(22, band * 0.62);

    const svg = svgEl('svg', { viewBox: `0 0 ${width} ${height}`, class: 'chart', role: 'img', 'aria-label': `${measure} by ${dimension.toLowerCase()}` }, container);
    svg.addEventListener('click', () => onClear());
    svgEl('line', { x1: labelW, x2: labelW, y1: 0, y2: height, class: 'axis-line' }, svg);

    items.forEach((d, i) => {
        const y = i * band + (band - barH) / 2;
        const full = (d.value / max) * plotW;
        const hasHighlight = d.highlight !== undefined;
        const shown = hasHighlight ? d.highlight : d.value;

        const group = svgEl('g', { class: 'mark bar-group', style: { opacity: dimOpacity(d.dim) } }, svg);
        const label = d.label.length > 16 ? `${d.label.slice(0, 15)}…` : d.label;
        svgEl('text', { x: labelW - 8, y: y + barH / 2 + 4, 'text-anchor': 'end', text: label }, group);

        if (hasHighlight) {
            svgEl('path', { d: barPathH(labelW, y, full, barH), class: 'ghost' }, group);
        }
        svgEl('path', { d: barPathH(labelW, y, (shown / max) * plotW, barH), class: 'bar', style: { fill: color } }, group);
        svgEl('text', {
            x: labelW + Math.max(full, (shown / max) * plotW) + 6,
            y: y + barH / 2 + 4,
            class: 'value-label',
            text: hasHighlight ? `${format(shown)}/${format(d.value)}` : format(shown)
        }, group);

        const hit = svgEl('rect', { x: 0, y: i * band, width, height: band, class: 'hit' }, group);
        const tip = [[dimension, d.label], [measure, format(d.value)]].concat(d.tip || []);
        if (hasHighlight) tip.push(['In selection', Math.round(d.highlight)]);
        bindMark(hit, {
            label: `${d.label}: ${format(d.value)} ${measure.toLowerCase()}`,
            tooltip: tip,
            onSelect: () => onSelect(d.key)
        });
    });
    restoreFocus(container, keepFocus);
}

// ----------------------------------------
// Column chart (vertical bars)
// ----------------------------------------

function columnChart(container, items, { onSelect, onClear, maxValue, color = 'var(--series-1)', measure = 'Projects', dimension = 'Year' }) {
    const keepFocus = focusedMarkLabel(container);
    container.innerHTML = '';
    const width = container.clientWidth || 300;
    const height = container.clientHeight || 220;
    const pad = { top: 22, right: 8, bottom: 26, left: 28 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;
    const max = maxValue || niceMax(Math.max(1, ...items.map(d => d.value)));
    const band = plotW / Math.max(items.length, 1);
    const barW = Math.min(64, band * 0.6);

    const svg = svgEl('svg', { viewBox: `0 0 ${width} ${height}`, class: 'chart', role: 'img', 'aria-label': `${measure} by ${dimension.toLowerCase()}` }, container);
    svg.addEventListener('click', () => onClear());

    // Whole-number ticks: these are counts
    const tickStep = Math.max(1, Math.ceil(max / 4));
    for (let value = 0; value <= max; value += tickStep) {
        const y = pad.top + plotH - (value / max) * plotH;
        svgEl('line', { x1: pad.left, x2: width - pad.right, y1: y, y2: y, class: value === 0 ? 'axis-line' : 'grid-line' }, svg);
        svgEl('text', { x: pad.left - 8, y: y + 4, 'text-anchor': 'end', text: value }, svg);
    }

    items.forEach((d, i) => {
        const x = pad.left + i * band + (band - barW) / 2;
        const fullH = (d.value / max) * plotH;
        const hasHighlight = d.highlight !== undefined;
        const shown = hasHighlight ? d.highlight : d.value;
        const shownH = (shown / max) * plotH;

        const group = svgEl('g', { class: 'mark bar-group', style: { opacity: dimOpacity(d.dim) } }, svg);
        if (hasHighlight) {
            svgEl('path', { d: barPathV(x, pad.top + plotH - fullH, barW, fullH), class: 'ghost' }, group);
        }
        svgEl('path', { d: barPathV(x, pad.top + plotH - shownH, barW, shownH), class: 'bar', style: { fill: color } }, group);
        svgEl('text', {
            x: x + barW / 2,
            y: pad.top + plotH - Math.max(fullH, shownH) - 6,
            'text-anchor': 'middle',
            class: 'value-label',
            text: hasHighlight ? `${Math.round(shown)}/${Math.round(d.value)}` : Math.round(shown)
        }, group);
        svgEl('text', { x: x + barW / 2, y: height - 8, 'text-anchor': 'middle', text: d.label }, group);

        const hit = svgEl('rect', { x: pad.left + i * band, y: 0, width: band, height, class: 'hit' }, group);
        const tip = [[dimension, d.label], [measure, Math.round(d.value)]];
        if (hasHighlight) tip.push(['In selection', Math.round(d.highlight)]);
        bindMark(hit, {
            label: `${d.label}: ${Math.round(d.value)} ${measure.toLowerCase()}`,
            tooltip: tip,
            onSelect: () => onSelect(d.key)
        });
    });
    restoreFocus(container, keepFocus);
}

// ----------------------------------------
// Sparkline for a KPI card
// ----------------------------------------

function sparkline(svg, values, { animate }) {
    svg.innerHTML = '';
    const w = 96;
    const h = 40;
    const max = Math.max(1, ...values);
    const step = values.length > 1 ? (w - 8) / (values.length - 1) : 0;
    const points = values.map((v, i) => [4 + i * step, h - 6 - (v / max) * (h - 12)]);
    const d = points.map(([x, y], i) => `${i ? 'L' : 'M'}${x},${y}`).join(' ');

    const area = svgEl('path', { d: `${d} L${points[points.length - 1][0]},${h} L${points[0][0]},${h} Z`, class: 'spark-area', style: { fill: 'var(--series-1)' } }, svg);
    const line = svgEl('path', { d, fill: 'none', 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', style: { stroke: 'var(--series-1)' } }, svg);
    const last = points[points.length - 1];
    svgEl('circle', { cx: last[0], cy: last[1], r: 6, class: 'spark-pulse', style: { fill: 'var(--series-1)' } }, svg);
    svgEl('circle', { cx: last[0], cy: last[1], r: 3, style: { fill: 'var(--series-1)' } }, svg);

    if (animate && !reducedMotion) {
        const length = line.getTotalLength();
        line.style.strokeDasharray = length;
        line.style.strokeDashoffset = length;
        line.style.transition = 'stroke-dashoffset 0.8s ease-out';
        area.style.opacity = 0;
        area.style.transition = 'opacity 0.8s ease-out';
        requestAnimationFrame(() => requestAnimationFrame(() => {
            line.style.strokeDashoffset = 0;
            area.style.opacity = '';
        }));
    }
}

// ----------------------------------------
// "Show as a table" view of a chart's data
// ----------------------------------------

function dataTable(container, columns, rows) {
    container.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.className = 'table-view';
    const head = columns.map(c => `<th${c.num ? ' class="num"' : ''}>${escapeHtml(c.label)}</th>`).join('');
    const body = rows.map(row =>
        `<tr>${columns.map((c, i) => `<td${c.num ? ' class="num"' : ''}>${escapeHtml(row[i])}</td>`).join('')}</tr>`
    ).join('');
    wrap.innerHTML = `<table class="data-table"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
    container.appendChild(wrap);
}

// ----------------------------------------
// Count a KPI number from its current value to a new one
// ----------------------------------------

function countUp(el, target, { animate, from }) {
    // A newer update cancels any count still running on this element
    const token = (el._countToken || 0) + 1;
    el._countToken = token;
    const startValue = from ?? (parseInt(el.textContent, 10) || 0);
    if (!animate || reducedMotion || startValue === target) {
        el.textContent = target;
        return;
    }
    const start = performance.now();
    const duration = 700;
    const tick = now => {
        if (el._countToken !== token) return;
        const t = Math.min(1, Math.max(0, (now - start) / duration));
        el.textContent = Math.round(lerp(startValue, target, easeOut(t)));
        if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
}

// ----------------------------------------
// Career timeline with a play axis
// Months are indexed from the start of the axis; update(month) moves the
// playhead and reveals everything dated on or before it.
// ----------------------------------------

function monthIndex(ym, origin) {
    const [y, m] = ym.split('-').map(Number);
    return (y - origin.y) * 12 + (m - origin.m);
}

function formatMonth(ym) {
    const [y, m] = ym.split('-').map(Number);
    return new Date(y, m - 1, 1).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
}

function timelineChart(container, { start, end, today, spans, points, dots, onSelectDot }) {
    container.innerHTML = '';
    const origin = { y: Number(start.slice(0, 4)), m: Number(start.slice(5, 7)) };
    const idx = ym => monthIndex(ym, origin);
    const total = idx(end);
    const todayIdx = idx(today);

    const width = container.clientWidth || 800;
    const narrow = width < 600;
    const pad = { left: 12, right: 16 };
    const plotW = width - pad.left - pad.right;
    const x = m => pad.left + (Math.max(0, Math.min(total, m)) / total) * plotW;

    // Projects stack upwards when several share a month
    const stacks = new Map();
    dots.forEach(d => {
        const k = idx(d.date);
        d.stack = stacks.get(k) || 0;
        stacks.set(k, d.stack + 1);
    });
    const maxStack = Math.max(1, ...stacks.values());
    const dotR = narrow ? 4.5 : 6;
    const dotStep = narrow ? 11 : 15;

    // Each lane sits on its own soft band
    const lanes = {};
    let y = 30;
    [
        ['career', 'CAREER', 62],
        ['certification', 'CERTIFICATION', 52],
        ['education', 'EDUCATION', 54],
        ['projects', 'PROJECTS', 30 + maxStack * dotStep]
    ].forEach(([key, label, h]) => {
        lanes[key] = { y, h, label, top: y + 24 };
        y += h + 8;
    });
    const height = y;
    container.style.height = `${height}px`;

    const svg = svgEl('svg', { viewBox: `0 0 ${width} ${height}`, class: 'chart timeline', role: 'img', 'aria-label': 'Career timeline' }, container);

    // Shared definitions: glossy sheen and a hatch for future validity
    const defs = svgEl('defs', {}, svg);
    const sheen = svgEl('linearGradient', { id: 'tlSheen', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    svgEl('stop', { offset: '0%', 'stop-color': '#fff', 'stop-opacity': 0.28 }, sheen);
    svgEl('stop', { offset: '55%', 'stop-color': '#fff', 'stop-opacity': 0 }, sheen);
    const hatch = svgEl('pattern', { id: 'tlHatch', width: 6, height: 6, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
    svgEl('rect', { width: 6, height: 6, class: 'tl-hatch-bg' }, hatch);
    svgEl('line', { x1: 0, y1: 0, x2: 0, y2: 6, class: 'tl-hatch-line' }, hatch);

    Object.values(lanes).forEach(lane => {
        svgEl('rect', { x: 0, y: lane.y, width, height: lane.h, rx: 8, class: 'tl-band' }, svg);
        svgEl('text', { x: pad.left, y: lane.y + 16, class: 'tl-lane-label', text: lane.label }, svg);
    });

    // Year grid and labels
    for (let yr = origin.y; yr <= Number(end.slice(0, 4)); yr++) {
        const m = idx(`${yr}-01`);
        if (m < 0 || m > total) continue;
        svgEl('line', { x1: x(m), x2: x(m), y1: 24, y2: height, class: 'tl-grid' }, svg);
        const nearToday = x(m) > x(todayIdx) - 44 && x(m) < x(todayIdx) + 4;
        if (!nearToday) svgEl('text', { x: x(m) + 4, y: 14, class: 'tl-year-tick', text: narrow ? `'${String(yr).slice(2)}` : yr }, svg);
    }

    // Shaded "already played" region behind the marks
    const played = svgEl('rect', { x: pad.left, y: 24, height: height - 24, class: 'tl-played' }, svg);

    svgEl('line', { x1: x(todayIdx), x2: x(todayIdx), y1: 20, y2: height, class: 'tl-today' }, svg);
    svgEl('text', { x: x(todayIdx) - 4, y: 14, 'text-anchor': 'end', class: 'tl-today-label', text: 'Today' }, svg);

    const updaters = [];

    spans.forEach(s => {
        const lane = lanes[s.lane];
        const isRole = s.lane === 'career';
        const barH = isRole ? 28 : 18;
        const by = lane.top + (isRole ? 2 : 4);
        const s0 = idx(s.start);
        // End months are inclusive, so a role ending in March runs to April
        const s1 = s.end === 'now' ? todayIdx : idx(s.end) + 1;
        const gap = isRole ? 3 : 0;
        const current = s.end === 'now';

        const group = svgEl('g', { class: `tl-span${isRole ? ' role' : ''}${current ? ' current' : ''}`, style: { '--glow': s.color } }, svg);
        const solid = svgEl('rect', { y: by, height: barH, rx: barH / 2, class: 'tl-bar', style: { fill: s.color } }, group);
        const gloss = svgEl('rect', { y: by, height: barH, rx: barH / 2, fill: 'url(#tlSheen)', class: 'tl-gloss' }, group);
        const future = svgEl('rect', { y: by, height: barH, rx: barH / 2, fill: 'url(#tlHatch)', class: 'tl-bar-future', style: { stroke: s.color } }, group);
        const text = svgEl('text', { y: by + barH / 2 + 4, class: `tl-bar-label lane-${s.lane}`, text: s.label }, group);
        if (s.textColor) text.style.fill = s.textColor;
        const pulse = current ? svgEl('circle', { cy: by + barH / 2, r: 5, class: 'tl-pulse', style: { fill: s.color } }, group) : null;

        const hit = svgEl('rect', { x: x(s0), y: by - 4, width: Math.max(8, x(s1) - x(s0)), height: barH + 8, class: 'hit' }, group);
        const period = `${formatMonth(s.start)} – ${s.end === 'now' ? 'Present' : formatMonth(s.end)}`;
        bindMark(hit, {
            label: `${s.label}: ${s.note || period}`,
            tooltip: s.tooltip || [[s.label, ''], ['Period', s.note || period]],
            onSelect: () => {
                if (s.onSelect) s.onSelect();
                else if (s.url) window.open(s.url, '_blank', 'noopener');
            }
        });

        updaters.push(play => {
            const until = Math.min(play, s1);
            const solidEnd = Math.min(until, todayIdx);
            const shown = until > s0;
            group.classList.toggle('tl-hidden', !shown);
            const w = Math.max(0, x(solidEnd) - x(s0) - (until >= s1 ? gap : 0));
            [solid, gloss].forEach(r => {
                r.setAttribute('x', x(s0));
                r.setAttribute('width', w);
            });
            const fw = Math.max(0, x(until) - x(todayIdx));
            future.setAttribute('x', x(todayIdx) - (fw ? barH / 2 : 0));
            future.setAttribute('width', fw ? fw + barH / 2 : 0);
            if (pulse) pulse.setAttribute('cx', x(s0) + w - barH / 2);

            const textW = text.getComputedTextLength();
            const inside = w > textW + 22;
            if (s.labelMode === 'inside') {
                text.setAttribute('x', x(s0) + 12);
                text.style.opacity = inside ? 1 : 0;
                return;
            }
            const fitsAfter = x(until) + 8 + textW <= width - 2;
            text.setAttribute('x', inside ? x(s0) + 12 : fitsAfter ? x(until) + 8 : x(s0) - 8);
            text.setAttribute('text-anchor', inside || fitsAfter ? 'start' : 'end');
            text.classList.toggle('outside', !inside);
        });
    });

    const capIcon = 'M-6,-1.5 L0,-4.5 L6,-1.5 L0,1.5 Z M-3.5,0 V3 C-1.5,4.8 1.5,4.8 3.5,3 V0';
    points.forEach(p => {
        const lane = lanes[p.lane];
        const m = idx(p.date);
        const cx = x(m);
        const cy = lane.top + 13;
        const group = svgEl('g', { class: 'tl-point' }, svg);
        svgEl('circle', { cx, cy, r: 13, class: 'tl-badge-ring', style: { fill: p.color } }, group);
        svgEl('circle', { cx, cy, r: 10, class: 'tl-badge', style: { fill: p.color } }, group);
        svgEl('path', { d: capIcon, transform: `translate(${cx} ${cy})`, class: 'tl-badge-icon' }, group);
        const label = svgEl('text', { x: cx - 20, y: cy + 4, 'text-anchor': 'end', class: 'tl-point-label', text: p.label }, group);
        // Near the left edge the label goes on the right of the badge instead
        if (cx - 20 - label.getComputedTextLength() < pad.left) {
            label.setAttribute('x', cx + 20);
            label.setAttribute('text-anchor', 'start');
        }
        const hit = svgEl('rect', { x: cx - 15, y: cy - 15, width: 30, height: 30, class: 'hit' }, group);
        bindMark(hit, {
            label: `${p.label}: ${p.when || formatMonth(p.date)}`,
            tooltip: [[p.label, ''], ['Date', p.when || formatMonth(p.date)]].concat(p.note ? [['', p.note]] : []),
            onSelect: () => {}
        });
        updaters.push(play => group.classList.toggle('tl-hidden', play < m));
    });

    dots.forEach(d => {
        const lane = lanes.projects;
        const m = idx(d.date);
        const cx = x(m);
        const cy = lane.y + lane.h - 12 - d.stack * dotStep;
        const group = svgEl('g', { class: 'tl-dot-group' }, svg);
        svgEl('circle', { cx, cy, r: dotR + 4, class: 'tl-dot-halo', style: { fill: d.color } }, group);
        const dot = svgEl('circle', { cx, cy, r: dotR, class: 'tl-dot', style: { fill: d.color } }, group);
        bindMark(dot, {
            label: `${d.title}: ${d.when}`,
            tooltip: [['Project', d.title], ['Category', d.category], ['Date', d.when]],
            onSelect: () => onSelectDot(d)
        });
        updaters.push(play => group.classList.toggle('tl-hidden', play < m));
    });

    // Playhead with a floating month bubble
    const head = svgEl('g', { class: 'tl-playhead' }, svg);
    const headLine = svgEl('line', { y1: 24, y2: height, class: 'tl-playhead-line' }, head);
    const bubble = svgEl('g', {}, head);
    const bubbleRect = svgEl('rect', { y: 0, height: 20, rx: 10, class: 'tl-bubble' }, bubble);
    const bubbleText = svgEl('text', { y: 14, 'text-anchor': 'middle', class: 'tl-bubble-text' }, bubble);
    const monthName = m => {
        const ym = new Date(origin.y, origin.m - 1 + Math.floor(m), 1);
        return ym.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
    };

    function update(play, { showHead }) {
        updaters.forEach(fn => fn(play));
        const hx = x(play);
        headLine.setAttribute('x1', hx);
        headLine.setAttribute('x2', hx);
        bubbleText.textContent = monthName(Math.min(play, todayIdx));
        const bw = bubbleText.getComputedTextLength() + 18;
        const bx = Math.max(pad.left, Math.min(width - pad.right - bw, hx - bw / 2));
        bubbleRect.setAttribute('x', bx);
        bubbleRect.setAttribute('width', bw);
        bubbleText.setAttribute('x', bx + bw / 2);
        head.style.opacity = showHead ? 1 : 0;
        played.setAttribute('width', showHead ? Math.max(0, hx - pad.left) : 0);
    }

    return { update, total, todayIdx, idx };
}
