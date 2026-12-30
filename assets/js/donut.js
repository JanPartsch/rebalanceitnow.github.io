(function (global) {
  'use strict';

  const SIZE = 180;
  const RADIUS = 70;
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
  const GAP = 1.5;

  function escape(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
  }

  // slices: [{ label, value, color, shareText, valueText }]
  // center: { label, value, sub }
  function markup(slices, center) {
    const total = slices.reduce((sum, slice) => sum + slice.value, 0);
    const gap = slices.length > 1 ? GAP : 0;
    const mid = SIZE / 2;
    let offset = 0;

    const circles = total > 0 ? slices.map((slice, index) => {
      const length = slice.value / total * CIRCUMFERENCE;
      const dash = Math.max(length - gap, 0.5);
      const circle =
        `<circle class="donut__slice" data-index="${index}" tabindex="0" cx="${mid}" cy="${mid}" r="${RADIUS}"` +
        ` style="stroke:${slice.color}" stroke-dasharray="${dash.toFixed(3)} ${(CIRCUMFERENCE - dash).toFixed(3)}"` +
        ` stroke-dashoffset="${(-offset).toFixed(3)}"` +
        ` data-label="${escape(slice.label)}" data-share="${escape(slice.shareText)}" data-value="${escape(slice.valueText)}">` +
        `<title>${escape(`${slice.label}: ${slice.shareText} · ${slice.valueText}`)}</title></circle>`;
      offset += length;
      return circle;
    }).join('') : '';

    const legend = slices.map((slice, index) =>
      `<li class="legend__item" data-index="${index}">` +
      `<span class="swatch" style="background:${slice.color}"></span>` +
      `<span class="legend__label" title="${escape(slice.label)}">${escape(slice.label)}</span>` +
      `<span class="legend__share">${escape(slice.shareText)}</span>` +
      `<span class="legend__value">${escape(slice.valueText)}</span>` +
      `</li>`
    ).join('');

    return (
      `<div class="donut">` +
      `<svg viewBox="0 0 ${SIZE} ${SIZE}">` +
      `<circle class="donut__track" cx="${mid}" cy="${mid}" r="${RADIUS}"></circle>` +
      `<g transform="rotate(-90 ${mid} ${mid})">${circles}</g>` +
      `</svg>` +
      `<div class="donut__center" data-label="${escape(center.label)}" data-value="${escape(center.value)}" data-sub="${escape(center.sub)}">` +
      `<span class="donut__label">${escape(center.label)}</span>` +
      `<span class="donut__value${center.value.length > 15 ? ' donut__value--long' : ''}">${escape(center.value)}</span>` +
      `<span class="donut__sub">${escape(center.sub)}</span>` +
      `</div>` +
      `</div>` +
      `<ul class="legend">${legend}</ul>`
    );
  }

  function setCenter(chart, source, emphasise) {
    const center = chart.querySelector('.donut__center');
    center.querySelector('.donut__label').textContent = source.label;
    center.querySelector('.donut__value').textContent = emphasise ? source.share : source.value;
    center.querySelector('.donut__sub').textContent = emphasise ? source.value : source.sub;
  }

  function highlight(chart, index) {
    chart.classList.toggle('is-focused', index !== null);
    chart.querySelectorAll('[data-index]').forEach((node) => {
      node.classList.toggle('is-active', node.dataset.index === index);
    });

    if (index === null) {
      setCenter(chart, chart.querySelector('.donut__center').dataset, false);
      return;
    }
    const slice = chart.querySelector(`.donut__slice[data-index="${index}"]`);
    if (slice) setCenter(chart, slice.dataset, true);
  }

  function attach(root, chartSelector) {
    const activate = (event) => {
      const item = event.target.closest('[data-index]');
      const chart = event.target.closest(chartSelector);
      if (item && chart) highlight(chart, item.dataset.index);
    };
    const deactivate = (event) => {
      if (event.pointerType === 'touch') return;
      const chart = event.target.closest(chartSelector);
      const next = event.relatedTarget instanceof Element ? event.relatedTarget.closest('[data-index]') : null;
      if (chart && !(next && chart.contains(next))) highlight(chart, null);
    };

    root.addEventListener('pointerover', activate);
    root.addEventListener('focusin', activate);
    root.addEventListener('pointerout', deactivate);
    root.addEventListener('focusout', deactivate);
  }

  global.Donut = { markup, attach };
})(window);
