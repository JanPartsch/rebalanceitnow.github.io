(function () {
  'use strict';

  const STORAGE_KEY = 'rebalanceit.v1';
  const DEFAULT_LANG = 'en';
  const LOCALES = { en: 'en-US', de: 'de-DE' };
  const CURRENCIES = ['CHF', 'EUR', 'GBP', 'USD'];
  const MODES = ['full', 'buy'];
  // The colors are defined in main.css so that they can adapt to the dark mode.
  const PALETTE = Array.from({ length: 8 }, (_, index) => `var(--asset-${index + 1})`);
  const CASH_COLOR = 'var(--asset-cash)';
  const SETTING_LIMITS = {
    cashFlow: { min: -Infinity, max: Infinity },
    fixedFee: { min: 0, max: Infinity },
    percentFee: { min: 0, max: 99 },
    minTrade: { min: 0, max: Infinity }
  };

  const EXAMPLE = {
    current: [
      { name: 'MSCI World ETF', value: 42500 },
      { name: 'MSCI Emerging Markets ETF', value: 6200 },
      { name: 'Global Government Bonds ETF', value: 14800 },
      { name: 'Gold ETC', value: 3900 },
      { name: 'Money Market Fund', value: 2600 }
    ],
    target: [
      { name: 'MSCI World ETF', weight: 60 },
      { name: 'MSCI Emerging Markets ETF', weight: 15 },
      { name: 'Global Government Bonds ETF', weight: 20 },
      { name: 'Gold ETC', weight: 5 }
    ],
    settings: { mode: 'full', cashFlow: 1000, fixedFee: 1, percentFee: 0, minTrade: 25 }
  };

  const tables = {
    current: { field: 'value', format: formatAmountInput },
    target: { field: 'weight', format: formatWeightInput }
  };

  let nextId = 1;
  let formats = null;
  let ready = false;
  let state = loadState();

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  /* State */

  function createRow(fields) {
    return Object.assign({ id: nextId++ }, fields);
  }

  function defaultSettings() {
    return {
      currency: 'CHF',
      mode: 'full',
      cashFlow: 0,
      fixedFee: 0,
      percentFee: 0,
      minTrade: 0
    };
  }

  function defaultState(lang = DEFAULT_LANG) {
    return {
      lang,
      current: [createRow({ name: '', value: 0 })],
      target: [createRow({ name: '', weight: 0 })],
      settings: defaultSettings()
    };
  }

  function exampleState(lang = DEFAULT_LANG, currency = defaultSettings().currency) {
    return sanitizeState(Object.assign({}, EXAMPLE, {
      lang,
      settings: Object.assign({}, EXAMPLE.settings, { currency })
    }));
  }

  function finiteNumber(value, fallback = 0) {
    const number = Number(value);
    return Number.isFinite(number) ? number : fallback;
  }

  function clamp(value, limits) {
    return Math.min(Math.max(value, limits.min), limits.max);
  }

  function sanitizeState(raw) {
    if (!raw || typeof raw !== 'object') return null;

    const lang = raw.lang in LOCALES ? raw.lang : DEFAULT_LANG;
    const rows = (list, field) => (Array.isArray(list) ? list : [])
      .filter((row) => row && typeof row === 'object')
      .map((row) => createRow({
        name: String(row.name || '').slice(0, 80),
        [field]: Math.max(0, finiteNumber(row[field]))
      }));

    const settings = defaultSettings();
    const source = raw.settings && typeof raw.settings === 'object' ? raw.settings : {};
    if (CURRENCIES.includes(source.currency)) settings.currency = source.currency;
    if (MODES.includes(source.mode)) settings.mode = source.mode;
    Object.keys(SETTING_LIMITS).forEach((key) => {
      settings[key] = clamp(finiteNumber(source[key]), SETTING_LIMITS[key]);
    });

    const current = rows(raw.current, 'value');
    const target = rows(raw.target, 'weight');

    return {
      lang,
      current: current.length ? current : [createRow({ name: '', value: 0 })],
      target: target.length ? target : [createRow({ name: '', weight: 0 })],
      settings
    };
  }

  function serializeState() {
    return {
      app: 'rebalanceit',
      version: 1,
      lang: state.lang,
      current: state.current.map(({ name, value }) => ({ name, value })),
      target: state.target.map(({ name, weight }) => ({ name, weight })),
      settings: state.settings
    };
  }

  // The first visit starts with the example. After a reset the empty state is stored and kept.
  function loadState() {
    try {
      return sanitizeState(JSON.parse(localStorage.getItem(STORAGE_KEY))) || exampleState();
    } catch (error) {
      return exampleState();
    }
  }

  // Nothing is stored until the visitor changes something, as stated in the privacy policy.
  function saveState() {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(serializeState()));
    } catch (error) {
      // Storage can be unavailable in private mode; the tool keeps working without it.
    }
  }

  /* Translation and formatting */

  function t(key, params) {
    const dictionary = I18N[state.lang] || I18N.en;
    const text = key in dictionary ? dictionary[key] : (I18N.en[key] || key);
    if (!params) return text;
    return text.replace(/\{(\w+)\}/g, (match, name) => (name in params ? params[name] : match));
  }

  function updateFormats() {
    const locale = LOCALES[state.lang];
    formats = {
      money: new Intl.NumberFormat(locale, { style: 'currency', currency: state.settings.currency }),
      amount: new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      weight: new Intl.NumberFormat(locale, { maximumFractionDigits: 2, useGrouping: false }),
      percent: new Intl.NumberFormat(locale, { style: 'percent', minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      points: new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: 'exceptZero' }),
      integer: new Intl.NumberFormat(locale)
    };
  }

  function withoutNegativeZero(value) {
    return Math.abs(value) < 0.005 ? 0 : value;
  }

  function formatMoney(value) {
    return formats.money.format(withoutNegativeZero(value));
  }

  function formatSignedMoney(value) {
    const text = formatMoney(Math.abs(value));
    if (withoutNegativeZero(value) > 0) return '+' + text;
    if (withoutNegativeZero(value) < 0) return '−' + text;
    return text;
  }

  function formatPercent(fraction) {
    return formats.percent.format(Math.abs(fraction) < 0.00005 ? 0 : fraction);
  }

  function formatPoints(fraction, signed = true) {
    const points = Math.abs(fraction) < 0.00005 ? 0 : fraction * 100;
    const text = signed ? formats.points.format(points).replace('-', '−') : formats.amount.format(points);
    return `${text} ${t('unit.pp')}`;
  }

  function formatAmountInput(value) {
    return value ? formats.amount.format(value) : '';
  }

  function formatWeightInput(value) {
    return value ? formats.weight.format(value) : '';
  }

  // Accepts both the locale's own notation and plain numbers, e.g. "1.234,5", "1234.5", "1,234".
  function parseNumber(text) {
    let input = String(text)
      .replace(/−/g, '-')
      .replace(/[\s  '€$£%]|CHF|EUR|USD|GBP/gi, '');
    if (!input) return 0;
    if (!/^[+-]?[\d.,]+$/.test(input)) return NaN;

    const decimal = state.lang === 'de' ? ',' : '.';
    const group = decimal === ',' ? '.' : ',';

    if (input.includes(decimal)) {
      input = input.split(group).join('').replace(decimal, '.');
    } else if (input.includes(group)) {
      const thousands = new RegExp(`^[+-]?\\d{1,3}(\\${group}\\d{3})+$`);
      input = thousands.test(input) ? input.split(group).join('') : input.replace(group, '.');
    }

    const value = Number(input);
    return Number.isFinite(value) ? value : NaN;
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
  }

  function icon(name) {
    return `<svg class="icon" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
  }

  function applyLanguage() {
    document.documentElement.lang = state.lang;
    document.title = t('meta.title');
    $('meta[name="description"]').setAttribute('content', t('meta.description'));

    $$('[data-i18n]').forEach((node) => { node.textContent = t(node.dataset.i18n); });
    $$('[data-i18n-html]').forEach((node) => { node.innerHTML = t(node.dataset.i18nHtml); });
    $$('[data-i18n-label]').forEach((node) => { 
      node.setAttribute('aria-label', t(node.dataset.i18nLabel));
      if (node.title) node.title = t(node.dataset.i18nLabel);
    });
    $$('[data-lang]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.lang === state.lang));
    });
  }

  /* Input tables */

  function renderRows(kind) {
    const { field, format } = tables[kind];
    const valueLabel = kind === 'current' ? t('col.value') : t('col.weight');

    $(`#${kind}-rows`).innerHTML = state[kind].map((row) => `
      <tr data-id="${row.id}">
        <td><input class="input" type="text" name="name" value="${escapeHtml(row.name)}" maxlength="80" autocomplete="off"
          placeholder="${escapeHtml(t('placeholder.asset'))}" aria-label="${escapeHtml(t('col.asset'))}"${kind === 'target' ? ' list="asset-names"' : ''}></td>
        <td><input class="input input--number" type="text" name="${field}" value="${format(row[field])}" inputmode="decimal"
          autocomplete="off" placeholder="0" aria-label="${escapeHtml(valueLabel)}"></td>
        <td class="cell-action"><button type="button" class="btn btn--icon" data-action="remove-row"
          aria-label="${escapeHtml(t('table.remove'))}" title="${escapeHtml(t('table.remove'))}">${icon('trash')}</button></td>
      </tr>`).join('');
  }

  function renderAssetSuggestions() {
    const names = new Set(state.current.map((row) => row.name.trim()).filter(Boolean));
    $('#asset-names').innerHTML = Array.from(names, (name) => `<option value="${escapeHtml(name)}"></option>`).join('');
  }

  function addRow(kind) {
    const { field } = tables[kind];
    state[kind].push(createRow({ name: '', [field]: 0 }));
    renderRows(kind);
    $(`#${kind}-rows tr:last-child input[name="name"]`).focus();
    update();
  }

  function removeRow(kind, id) {
    const { field } = tables[kind];
    state[kind] = state[kind].filter((row) => row.id !== id);
    if (!state[kind].length) state[kind].push(createRow({ name: '', [field]: 0 }));
    renderRows(kind);
    renderAssetSuggestions();
    update();
  }

  function bindTable(kind) {
    const body = $(`#${kind}-rows`);
    const { field, format } = tables[kind];
    const rowFor = (node) => {
      const id = Number(node.closest('tr').dataset.id);
      return state[kind].find((row) => row.id === id);
    };

    body.addEventListener('input', (event) => {
      const input = event.target;
      const row = rowFor(input);
      if (input.name === 'name') {
        row.name = input.value;
        if (kind === 'current') renderAssetSuggestions();
      } else {
        const value = parseNumber(input.value);
        const valid = !Number.isNaN(value) && value >= 0;
        input.setAttribute('aria-invalid', String(!valid));
        row[field] = valid ? value : 0;
      }
      update();
    });

    body.addEventListener('change', (event) => {
      const input = event.target;
      if (input.name === field && input.getAttribute('aria-invalid') !== 'true') {
        input.value = format(rowFor(input)[field]);
      }
    });

    body.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' || event.target.tagName !== 'INPUT') return;
      event.preventDefault();
      const row = event.target.closest('tr');
      if (event.target.name === 'name') {
        row.querySelector(`input[name="${field}"]`).focus();
      } else if (row.nextElementSibling) {
        row.nextElementSibling.querySelector('input').focus();
      } else {
        addRow(kind);
      }
    });

    body.addEventListener('click', (event) => {
      const button = event.target.closest('[data-action="remove-row"]');
      if (button) removeRow(kind, rowFor(button).id);
    });
  }

  function copyAssetsToTarget() {
    const existing = new Set(state.target.map((row) => row.name.trim().toLocaleLowerCase()).filter(Boolean));
    const additions = [];

    state.current.forEach((row) => {
      const name = row.name.trim();
      const key = name.toLocaleLowerCase();
      if (name && !existing.has(key)) {
        existing.add(key);
        additions.push(createRow({ name, weight: 0 }));
      }
    });

    if (!additions.length) return;
    state.target = state.target.filter((row) => row.name.trim() || row.weight).concat(additions);
    renderRows('target');
    update();
  }

  function normalizeWeights() {
    const rows = state.target.filter((row) => row.weight > 0);
    const total = rows.reduce((sum, row) => sum + row.weight, 0);
    if (!total) return;

    rows.forEach((row) => { row.weight = Math.round(row.weight / total * 10000) / 100; });
    const remainder = Math.round((100 - rows.reduce((sum, row) => sum + row.weight, 0)) * 100) / 100;
    if (remainder) {
      const largest = rows.reduce((max, row) => (row.weight > max.weight ? row : max));
      largest.weight = Math.round((largest.weight + remainder) * 100) / 100;
    }

    renderRows('target');
    update();
  }

  function renderTotals(result) {
    $('#current-total').textContent = formatMoney(result.totals.current);

    const weightSum = state.target.reduce((sum, row) => sum + row.weight, 0);
    const difference = Math.round((100 - weightSum) * 100) / 100;
    const status = $('#weight-status');
    const meter = $('#weight-meter');

    $('#weight-total').textContent = formatPercent(weightSum / 100);
    meter.style.width = `${Math.min(weightSum, 100)}%`;

    let level = 'ok';
    let message = t('weights.ok');
    if (difference > 0) {
      level = 'pending';
      message = t('weights.missing', { diff: formatPercent(difference / 100) });
    } else if (difference < 0) {
      level = 'error';
      message = t('weights.excess', { diff: formatPercent(-difference / 100) });
    }

    meter.dataset.level = level;
    status.dataset.level = level;
    status.textContent = message;
  }

  /* Settings */

  function renderSettings() {
    const settings = state.settings;
    $('#setting-currency').value = settings.currency;
    $$('input[name="mode"]').forEach((radio) => { radio.checked = radio.value === settings.mode; });
    $('#setting-cashFlow').value = formatAmountInput(settings.cashFlow);
    $('#setting-fixedFee').value = formatAmountInput(settings.fixedFee);
    $('#setting-percentFee').value = formatWeightInput(settings.percentFee);
    $('#setting-minTrade').value = formatAmountInput(settings.minTrade);
    $$('[data-currency]').forEach((node) => { node.textContent = settings.currency; });
  }

  function bindSettings() {
    $('#setting-currency').addEventListener('change', (event) => {
      state.settings.currency = event.target.value;
      updateFormats();
      renderSettings();
      update();
    });

    $$('input[name="mode"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        state.settings.mode = radio.value;
        update();
      });
    });

    Object.keys(SETTING_LIMITS).forEach((key) => {
      const input = $(`#setting-${key}`);
      const limits = SETTING_LIMITS[key];

      input.addEventListener('input', () => {
        const value = parseNumber(input.value);
        const valid = !Number.isNaN(value) && value >= limits.min && value <= limits.max;
        input.setAttribute('aria-invalid', String(!valid));
        state.settings[key] = valid ? value : 0;
        update();
      });

      input.addEventListener('change', () => {
        if (input.getAttribute('aria-invalid') === 'true') return;
        input.value = key === 'percentFee'
          ? formatWeightInput(state.settings[key])
          : formatAmountInput(state.settings[key]);
      });
    });
  }

  /* Result */

  function colorFor(index) {
    return PALETTE[index % PALETTE.length];
  }

  function renderKpis(result) {
    const { totals } = result;
    const tiles = [
      { label: t('kpi.current'), value: formatMoney(totals.current), note: t('kpi.currentNote') },
      { label: t('kpi.cashFlow'), value: formatSignedMoney(totals.cashFlow), note: t('kpi.cashFlowNote') },
      {
        label: t('kpi.fees'),
        value: result.ok ? formatMoney(totals.fees) : '–',
        note: t('kpi.feesNote')
      },
      {
        label: t('kpi.after'),
        value: result.ok ? formatMoney(totals.after) : '–',
        note: t('kpi.afterNote'),
        primary: true
      }
    ];

    $('#kpis').innerHTML = tiles.map((tile) => `
      <div class="kpi${tile.primary ? ' kpi--primary' : ''}">
        <span class="kpi__label">${escapeHtml(tile.label)}</span>
        <span class="kpi__value">${escapeHtml(tile.value)}</span>
        <span class="kpi__note">${escapeHtml(tile.note)}</span>
      </div>`).join('');

    const stats = $('#stats');
    stats.hidden = !result.ok;
    if (!result.ok) return;

    const items = [
      { label: t('stat.orders'), value: formats.integer.format(totals.orders), note: t('stat.ordersNote') },
      { label: t('stat.volume'), value: formatMoney(totals.volume), note: t('stat.volumeNote') },
      { label: t('stat.devBefore'), value: formatPoints(result.maxDeviationBefore, false), note: t('stat.devNote') },
      { label: t('stat.devAfter'), value: formatPoints(result.maxDeviationAfter, false), note: t('stat.devNote') }
    ];

    stats.innerHTML = items.map((item) => `
      <div class="stat">
        <dt>${escapeHtml(item.label)}</dt>
        <dd>${escapeHtml(item.value)}</dd>
        <dd class="stat__note">${escapeHtml(item.note)}</dd>
      </div>`).join('');
  }

  function renderNotices(result) {
    const icons = { error: 'alert', warning: 'alert', info: 'info' };
    const seen = new Set();

    $('#notices').innerHTML = result.issues.map((issue) => {
      const params = Object.assign({}, issue.params);
      if (issue.key === 'notice.weights') params.sum = formatPercent(params.sum / 100);
      if (issue.key === 'notice.residual') params.amount = formatMoney(params.amount);
      const text = t(issue.key, params);
      if (seen.has(text)) return '';
      seen.add(text);
      const action = issue.key === 'notice.empty'
        ? `<button type="button" class="btn btn--secondary" data-action="example">${icon('file')}<span>${escapeHtml(t('action.example'))}</span></button>`
        : '';
      return `<div class="notice notice--${issue.level}" role="${issue.level === 'error' ? 'alert' : 'status'}">
        ${icon(icons[issue.level])}<div class="notice__body"><p>${escapeHtml(text)}</p>${action}</div></div>`;
    }).join('');
  }

  // Sales first, then the largest orders. "balance" is the cash balance after each order.
  function listTrades(result) {
    let balance = result.totals.cashFlow;
    return result.assets
      .map((asset, index) => Object.assign({ color: colorFor(index) }, asset))
      .filter((asset) => asset.trade)
      .sort((a, b) => Math.sign(a.trade) - Math.sign(b.trade) || Math.abs(b.trade) - Math.abs(a.trade))
      .map((asset) => {
        balance -= asset.trade + asset.fee;
        return Object.assign(asset, { balance });
      });
  }

  function renderTrades(result) {
    const trades = listTrades(result);
    $('#save-pdf').hidden = !trades.length;

    if (!trades.length) {
      $('#trades').innerHTML = `<div class="empty">${icon('check')}<p>${escapeHtml(t('trades.none'))}</p></div>`;
      return;
    }

    const balance = trades[trades.length - 1].balance;
    const rows = trades.map((asset, index) => {
      const sell = asset.trade < 0;
      return `
        <tr>
          <td class="cell-step num muted">${index + 1}</td>
          <td class="cell-order"><span class="badge badge--${sell ? 'sell' : 'buy'}">${escapeHtml(t(sell ? 'order.sell' : 'order.buy'))}</span></td>
          <td class="cell-asset"><span class="asset"><span class="swatch" style="background:${asset.color}"></span>${escapeHtml(asset.name)}</span></td>
          <td class="cell-amount num strong">${escapeHtml(formatMoney(Math.abs(asset.trade)))}</td>
          <td class="cell-fee num muted" data-label="${escapeHtml(t('trades.fee'))}">${escapeHtml(formatMoney(asset.fee))}</td>
          <td class="cell-balance num" data-label="${escapeHtml(t('trades.balance'))}">${escapeHtml(formatMoney(asset.balance))}</td>
        </tr>`;
    }).join('');

    $('#trades').innerHTML = `
      <div class="table-scroll">
        <table class="data-table trades-table">
          <thead>
            <tr>
              <th scope="col" class="num">${escapeHtml(t('trades.step'))}</th>
              <th scope="col">${escapeHtml(t('trades.order'))}</th>
              <th scope="col">${escapeHtml(t('col.asset'))}</th>
              <th scope="col" class="num">${escapeHtml(t('trades.amount'))}</th>
              <th scope="col" class="num">${escapeHtml(t('trades.fee'))}</th>
              <th scope="col" class="num">${escapeHtml(t('trades.balance'))}</th>
            </tr>
          </thead>
          <tbody>
            <tr class="row-muted">
              <td class="cell-step"></td>
              <td class="cell-label" colspan="4">${escapeHtml(t('trades.opening'))}</td>
              <td class="cell-balance num">${escapeHtml(formatMoney(result.totals.cashFlow))}</td>
            </tr>
            ${rows}
          </tbody>
          <tfoot>
            <tr>
              <td class="cell-step"></td>
              <th class="cell-label" scope="row" colspan="2">${escapeHtml(t('trades.closing'))}</th>
              <td class="cell-amount num">${escapeHtml(formatMoney(result.totals.volume))}</td>
              <td class="cell-fee num" data-label="${escapeHtml(t('trades.fee'))}">${escapeHtml(formatMoney(result.totals.fees))}</td>
              <td class="cell-balance num" data-label="${escapeHtml(t('trades.balance'))}">${escapeHtml(formatMoney(balance))}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      <p class="footnote">${icon('info')}<span>${escapeHtml(t('trades.note'))}</span></p>`;
  }

  function chartFigure(title, entries, total) {
    const slices = entries
      .filter((entry) => entry.value > 0.005)
      .map((entry) => ({
        label: entry.label,
        value: entry.value,
        color: entry.color,
        shareText: formatPercent(total > 0 ? entry.value / total : 0),
        valueText: formatMoney(entry.value)
      }));

    const assetCount = entries.filter((entry) => entry.value > 0.005 && !entry.cash).length;
    const center = slices.length
      ? { label: t('chart.total'), value: formatMoney(total), sub: assetCount === 1 ? t('chart.oneAsset') : t('chart.assets', { n: assetCount }) }
      : { label: t('chart.total'), value: formatMoney(0), sub: t('chart.empty') };

    return `<figure class="chart"><figcaption class="chart__title">${escapeHtml(title)}</figcaption>${Donut.markup(slices, center)}</figure>`;
  }

  function renderCharts(result) {
    const { assets, totals } = result;
    const entries = (pick) => assets.map((asset, index) => ({ label: asset.name, value: pick(asset), color: colorFor(index) }));
    const afterEntries = entries((asset) => asset.after);
    if (totals.cash) afterEntries.push({ label: t('asset.cash'), value: totals.cash, color: CASH_COLOR, cash: true });

    $('#charts').innerHTML =
      chartFigure(t('chart.current'), entries((asset) => asset.current), totals.current) +
      chartFigure(t('chart.target'), entries((asset) => asset.targetValue), totals.after) +
      chartFigure(t('chart.after'), afterEntries, totals.after);
  }

  function renderDetails(result) {
    const { assets, totals } = result;
    const row = (cells) => `<tr>${cells.join('')}</tr>`;
    const num = (text, extra = '') => `<td class="num${extra}">${escapeHtml(text)}</td>`;

    const body = assets.map((asset, index) => row([
      `<td><span class="asset"><span class="swatch" style="background:${colorFor(index)}"></span>${escapeHtml(asset.name)}</span></td>`,
      num(formatMoney(asset.current)),
      num(formatPercent(asset.currentShare)),
      num(formatPercent(asset.weight)),
      num(asset.trade ? formatSignedMoney(asset.trade) : '–', asset.trade > 0 ? ' positive' : asset.trade < 0 ? ' negative' : ' muted'),
      num(formatMoney(asset.after)),
      num(formatPercent(asset.afterShare)),
      num(formatPoints(asset.afterShare - asset.weight), ' muted')
    ]));

    if (totals.cash) {
      body.push(row([
        `<td><span class="asset"><span class="swatch" style="background:${CASH_COLOR}"></span>${escapeHtml(t('asset.cash'))}</span></td>`,
        num('–', ' muted'), num('–', ' muted'), num('–', ' muted'), num('–', ' muted'),
        num(formatMoney(totals.cash)),
        num(formatPercent(totals.cash / totals.after)),
        num('–', ' muted')
      ]));
    }

    const tradeSum = assets.reduce((sum, asset) => sum + asset.trade, 0);
    const head = ['col.asset', 'col.currentValue', 'col.currentShare', 'col.targetShare', 'col.order', 'col.afterValue', 'col.afterShare', 'col.deviation']
      .map((key, index) => `<th scope="col"${index ? ' class="num"' : ''}>${escapeHtml(t(key))}</th>`).join('');

    $('#details').innerHTML = `
      <thead><tr>${head}</tr></thead>
      <tbody>${body.join('')}</tbody>
      <tfoot>${row([
        `<th scope="row">${escapeHtml(t('table.total'))}</th>`,
        num(formatMoney(totals.current)),
        num(formatPercent(totals.current > 0 ? 1 : 0)),
        num(formatPercent(1)),
        num(formatSignedMoney(tradeSum)),
        num(formatMoney(totals.after)),
        num(formatPercent(1)),
        num('')
      ])}</tfoot>`;
  }

  function computeResult() {
    return Rebalance.compute({
      holdings: state.current,
      targets: state.target,
      settings: state.settings
    });
  }

  function update() {
    const result = computeResult();

    renderTotals(result);
    renderKpis(result);
    renderNotices(result);

    $$('[data-requires-result]').forEach((section) => { section.hidden = !result.ok; });
    if (result.ok) {
      renderTrades(result);
      renderCharts(result);
      renderDetails(result);
    }

    saveState();
  }

  function renderAll() {
    updateFormats();
    applyLanguage();
    renderRows('current');
    renderRows('target');
    renderAssetSuggestions();
    renderSettings();
    update();
  }

  /* Toolbar */

  function hasEntries() {
    return state.current.some((row) => row.name.trim() || row.value) ||
      state.target.some((row) => row.name.trim() || row.weight);
  }

  function loadExample() {
    if (hasEntries() && !window.confirm(t('confirm.example'))) return;
    state = exampleState(state.lang, state.settings.currency);
    renderAll();
  }

  function resetAll() {
    if (!window.confirm(t('confirm.reset'))) return;
    state = defaultState(state.lang);
    renderAll();
  }

  function saveTradesPdf() {
    const result = computeResult();
    const trades = result.ok ? listTrades(result) : [];
    if (!trades.length) return;

    const { totals } = result;
    const left = 48;
    const right = Pdf.PAGE_WIDTH - left;
    const bottom = Pdf.PAGE_HEIGHT - 60;
    const muted = '#5d6775';
    const date = new Intl.DateTimeFormat(LOCALES[state.lang], { dateStyle: 'long' }).format(new Date());
    const pdf = Pdf.create(`rebalanceItnow - ${t('trades.title')}`);
    const amounts = [totals.cashFlow, totals.volume, totals.fees]
      .concat(...trades.map((trade) => [trade.trade, trade.fee, trade.balance]))
      .map((value) => Pdf.width(formatMoney(value), 9, true));
    // Wide amounts get more room, at the expense of the asset name.
    const column = Math.min(Math.max(82, ...amounts.map((value) => value + 12)), 120);
    const columns = { order: left + 26, asset: left + 88, amount: right - 2 * column - 8, fee: right - column - 8, balance: right - 8 };
    let y = 0;

    const cells = (values, options) => {
      ['amount', 'fee', 'balance'].forEach((key) => {
        if (values[key]) pdf.text(values[key], columns[key], y, Object.assign({ size: 9, align: 'right' }, options));
      });
    };
    const tableHead = () => {
      pdf.rect(left, y, right - left, 22, '#f0f2f5');
      y += 14;
      const head = { size: 8, bold: true, fill: muted };
      pdf.text(t('trades.order'), columns.order, y, head);
      pdf.text(t('col.asset'), columns.asset, y, head);
      cells({ amount: t('trades.amount'), fee: t('trades.fee'), balance: t('trades.balance') }, head);
      y += 22;
    };
    const ensureSpace = (height, withHead) => {
      if (y + height <= bottom) return;
      pdf.addPage();
      y = 48;
      if (withHead) tableHead();
    };
    const paragraph = (text, options) => {
      Pdf.wrap(text, right - left, 8).forEach((textLine) => {
        ensureSpace(12, false);
        pdf.text(textLine, left, y, Object.assign({ size: 8, fill: muted }, options));
        y += 12;
      });
      y += 4;
    };

    pdf.addPage();
    const logo = $('.brand__logo--light');
    if (logo.complete && logo.naturalWidth) {
      const logoWidth = 160;
      pdf.image(logo, left, 40, logoWidth, logoWidth * logo.naturalHeight / logo.naturalWidth);
    } else {
      pdf.text('rebalanceItnow', left, 60, { size: 16, bold: true });
    }
    pdf.text(date, right, 64, { size: 9, fill: muted, align: 'right' });
    pdf.line(left, right, 78);
    pdf.text(t('trades.title'), left, 106, { size: 18, bold: true });

    y = 132;
    [
      [t('kpi.current'), formatMoney(totals.current)],
      [t('kpi.cashFlow'), formatSignedMoney(totals.cashFlow)],
      [t('kpi.fees'), formatMoney(totals.fees)],
      [t('kpi.after'), formatMoney(totals.after)]
    ].forEach(([label, value]) => {
      pdf.text(label, left, y, { size: 9, fill: muted });
      pdf.text(value, left + 260, y, { size: 9, bold: true, align: 'right' });
      y += 15;
    });

    y += 10;
    tableHead();
    pdf.text(t('trades.opening'), columns.order, y, { size: 9, fill: muted });
    cells({ balance: formatMoney(totals.cashFlow) }, { fill: muted });
    pdf.line(left, right, y + 8);
    y += 22;

    trades.forEach((trade, index) => {
      ensureSpace(22, true);
      const sell = trade.trade < 0;
      const amount = formatMoney(Math.abs(trade.trade));
      const nameWidth = columns.amount - Pdf.width(amount, 9, true) - 10 - columns.asset;
      pdf.text(String(index + 1), columns.order - 6, y, { size: 9, fill: muted, align: 'right' });
      pdf.text(t(sell ? 'order.sell' : 'order.buy'), columns.order, y, { size: 9, bold: true, fill: sell ? '#b3261e' : '#17703a' });
      pdf.text(Pdf.fit(trade.name, nameWidth, 9), columns.asset, y, { size: 9 });
      cells({ amount }, { bold: true });
      cells({ fee: formatMoney(trade.fee), balance: formatMoney(trade.balance) });
      pdf.line(left, right, y + 8);
      y += 22;
    });

    ensureSpace(22, true);
    pdf.text(t('trades.closing'), columns.order, y, { size: 9, bold: true });
    cells({
      amount: formatMoney(totals.volume),
      fee: formatMoney(totals.fees),
      balance: formatMoney(trades[trades.length - 1].balance)
    }, { bold: true });
    pdf.line(left, right, y + 8, '#9aa3ae', 1);

    y += 32;
    paragraph(t('trades.note'));
    paragraph(t('disclaimer.advice'));
    paragraph(t('disclaimer.liability'));

    download(pdf.toBlob(), `rebalanceitnow-trades-${fileDate()}.pdf`);
  }

  function exportState() {
    const blob = new Blob([JSON.stringify(serializeState(), null, 2)], { type: 'application/json' });
    download(blob, `rebalanceitnow-${fileDate()}.json`);
  }

  // The Swedish date format is YYYY-MM-DD, in local time.
  function fileDate() {
    return new Date().toLocaleDateString('sv-SE');
  }

  function download(blob, filename) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  function importState(file) {
    const reader = new FileReader();
    reader.onload = () => {
      let imported = null;
      try {
        const data = JSON.parse(reader.result);
        if (data && data.app === 'rebalanceit') imported = sanitizeState(data);
      } catch (error) {
        imported = null;
      }

      if (!imported) {
        window.alert(t('error.import'));
        return;
      }
      imported.lang = state.lang;
      state = imported;
      renderAll();
    };
    reader.readAsText(file);
  }

  function bindToolbar() {
    const fileInput = $('#import-file');
    const actions = {
      example: loadExample,
      export: exportState,
      'save-pdf': saveTradesPdf,
      import: () => fileInput.click(),
      reset: resetAll,
      'add-current': () => addRow('current'),
      'add-target': () => addRow('target'),
      'copy-assets': copyAssetsToTarget,
      normalize: normalizeWeights
    };

    document.addEventListener('click', (event) => {
      const button = event.target.closest('[data-action]');
      if (button && actions[button.dataset.action]) actions[button.dataset.action]();
    });

    fileInput.addEventListener('change', () => {
      if (fileInput.files.length) importState(fileInput.files[0]);
      fileInput.value = '';
    });

    $$('[data-lang]').forEach((button) => {
      button.addEventListener('click', () => {
        if (state.lang === button.dataset.lang) return;
        state.lang = button.dataset.lang;
        renderAll();
      });
    });
  }

  function bindTheme() {
    const buttons = $$('[data-theme-option]');
    const render = () => buttons.forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.themeOption === Theme.get()));
    });
    buttons.forEach((button) => {
      button.addEventListener('click', () => Theme.set(button.dataset.themeOption));
    });
    Theme.onChange(render);
    render();
  }

  function init() {
    bindTheme();
    bindTable('current');
    bindTable('target');
    bindSettings();
    bindToolbar();
    Donut.attach($('#charts'), '.chart');
    renderAll();
    ready = true;
  }

  init();
})();
