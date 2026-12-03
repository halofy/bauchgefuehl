import { helpForSymptom } from './symptoms.js';
import { personalTrend } from './trends.js';
import { METRICS, SYMPTOMS, parseLabels, parseMeasurement, formatMeasurementInput, normalizeMetric, upsertEntry, archiveEntry, filterEntries, metricKey, metricSeries, journalCsv, symptomOptions, isCheckinEntry } from './journal.js';
import { CHECKIN_FIELDS, readCheckin, isCheckinMetric, checkinField, checkinValue, checkinMetrics, upsertCheckin } from './checkin.js';
import { todayISO, formatDate, dayNumber, addDays } from './dates.js';
const standardMetricKinds = ['weight', 'belly', 'chest', 'hips'];

export function setupJournal({ getJournal, canEdit, saveJournal, onSetup, notify, weekOnDate, symptomHelp = () => {} }) {
  const $ = selector => document.querySelector(selector);
  const node = (tag, className = '', text = '') => { const e = document.createElement(tag); e.className = className; e.textContent = text; return e; };
  const number = value => new Intl.NumberFormat('de-DE', { maximumFractionDigits: 4 }).format(value);
  let editing = null;
  let rows = [];
  let dirty = false;
  let filtered = [];
  $('#journal-metric').parentElement.insertAdjacentHTML('afterend', '<div class="trend-primary-controls"><label>Zeitraum<select id="trend-period"><option value="all">Alle Messungen</option><option value="28">Letzte 28 Tage</option><option value="90">Letzte 90 Tage</option></select></label></div>');
  $('.journal-trend').insertAdjacentHTML('beforeend', '<p id="trend-difference" class="field-hint"></p><details class="trend-options"><summary>Darstellung anpassen</summary><div class="trend-controls"><label>Persönlicher Ausgangswert<select id="trend-baseline"><option value="">Erster Wert im Zeitraum</option></select></label><label class="checkbox-label"><input id="trend-checkins" type="checkbox">Auch Check-in-Skalen anzeigen</label><label class="checkbox-label"><input id="trend-notes" type="checkbox">Notizen im Verlauf markieren</label></div></details><div id="trend-annotations"></div>');
  const metricControl = $('#journal-metric').parentElement;
  const filters = node('div', 'trend-filter-row'); metricControl.before(filters); filters.append(metricControl, $('.trend-primary-controls'));
  $('#journal-filter-panel').open = false;
  const standardInputs = new Map(standardMetricKinds.map(kind => {
    const { label, unit } = METRICS[kind];
    const wrapper = node('label', '', `${label} (${unit})`);
    const input = node('input');
    input.type = 'text';
    input.inputMode = 'decimal';
    input.id = `entry-${kind}`;
    input.setAttribute('aria-describedby', 'entry-decimal-hint');
    wrapper.append(input);
    $('#entry-standard-metrics').append(wrapper);
    return [kind, input];
  }));
  function clearFilters() {
    for (const id of ['journal-search', 'journal-tag', 'journal-symptom', 'journal-type', 'journal-from', 'journal-to']) $('#' + id).value = '';
    $('#journal-archived').checked = false;
    render();
  }
  $('#journal-reset').addEventListener('click', clearFilters);
  $('#journal-clear-context').addEventListener('click', clearFilters);

  function refreshSymptoms() {
    const selected = parseLabels($('#entry-symptoms').value).map(s => s.toLocaleLowerCase('de'));
    for (const button of $('#symptom-suggestions').children) {
      const active = selected.includes(button.textContent.toLocaleLowerCase('de'));
      button.classList.toggle('selected', active); button.setAttribute('aria-pressed', String(active));
    }
  }
  for (const label of SYMPTOMS) {
    const button = node('button', 'symptom-chip', label); button.type = 'button'; button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => {
      const selected = parseLabels($('#entry-symptoms').value);
      const key = label.toLocaleLowerCase('de');
      $('#entry-symptoms').value = selected.some(s => s.toLocaleLowerCase('de') === key) ? selected.filter(s => s.toLocaleLowerCase('de') !== key).join(', ') : [...selected, label].join(', ');
      dirty = true; refreshSymptoms();
    });
    $('#symptom-suggestions').append(button);
  }
  function addMetric(metric = null) {
    if (rows.length >= 12) { notify('Maximal zwölf Messwerte pro Eintrag.'); return; }
    const row = node('div', 'metric-input-row');
    const selectLabel = node('label', 'metric-kind-label', 'Messgröße');
    const select = document.createElement('select');
    for (const [id, definition] of Object.entries(METRICS)) {
      if (standardInputs.has(id)) continue;
      const option = document.createElement('option'); option.value = id; option.textContent = `${definition.label} (${definition.unit})`; select.append(option);
    }
    const custom = document.createElement('option'); custom.value = 'custom'; custom.textContent = 'Eigener Messwert'; select.append(custom);
    select.value = metric?.kind || 'temperature'; selectLabel.append(select);
    const customFields = node('div', 'custom-metric-fields');
    const nameLabel = node('label', '', 'Bezeichnung'); const name = document.createElement('input'); name.type = 'text'; name.maxLength = 50; name.placeholder = 'z. B. Schlafdauer'; name.value = metric?.kind === 'custom' ? metric.label : ''; nameLabel.append(name);
    const unitLabel = node('label', '', 'Einheit'); const unit = document.createElement('input'); unit.type = 'text'; unit.maxLength = 16; unit.placeholder = 'z. B. h'; unit.value = metric?.kind === 'custom' ? metric.unit : ''; unitLabel.append(unit); customFields.append(nameLabel, unitLabel);
    const valueLabel = node('label', 'metric-value-label', 'Wert'); const value = document.createElement('input'); value.type = 'text'; value.inputMode = 'decimal'; value.placeholder = 'z. B. 36,5'; value.value = metric ? formatMeasurementInput(metric.value) : ''; valueLabel.append(value);
    const remove = node('button', 'metric-remove', '×'); remove.type = 'button'; remove.setAttribute('aria-label', 'Messwertzeile entfernen');
    const record = { row, select, name, unit, value };
    const update = () => { customFields.hidden = select.value !== 'custom'; };
    select.addEventListener('change', () => { dirty = true; update(); });
    remove.addEventListener('click', () => { rows = rows.filter(item => item !== record); row.remove(); dirty = true; });
    row.append(selectLabel, valueLabel, remove, customFields); rows.push(record); $('#entry-metrics').append(row); update();
    return value;
  }
  function open(entry = null, date = todayISO(), start = 'note') {
    const dialog = $('#journal-dialog');
    if (dialog.open) return;
    if (!canEdit()) { onSetup(); return; }
    editing = entry;
    const now = new Date();
    const data = entry ? readCheckin(entry) : null;
    const metricsFirst = start === 'metrics' || Boolean(entry?.metrics.length && !entry.text && !entry.symptoms.length && !data);
    $('#entry-title').textContent = entry ? 'Eintrag bearbeiten' : metricsFirst ? 'Messwerte eintragen' : date === todayISO() ? 'Heute festhalten' : 'Eintrag festhalten';
    $('#entry-checkin').hidden = Boolean(entry && !data);
    $('#entry-checkin').disabled = Boolean(entry && !data);
    for (const key of Object.keys(CHECKIN_FIELDS)) {
      const value = data?.values[key];
      $('#checkin-' + key).value = value === undefined ? '' : key === 'sleep' ? formatMeasurementInput(value) : value;
    }
    $('#checkin-invalid').hidden = !data?.invalid.length;
    $('#entry-date').value = entry?.date || date; $('#entry-date').max = todayISO();
    $('#entry-time').value = entry?.time ?? `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    $('#entry-text').value = entry?.text || ''; $('#entry-symptoms').value = entry?.symptoms.join(', ') || ''; $('#entry-tags').value = entry?.tags.join(', ') || '';
    $('#entry-error').hidden = true;
    for (const field of $('#journal-form').querySelectorAll('[aria-invalid]')) field.removeAttribute('aria-invalid');
    rows = []; $('#entry-metrics').replaceChildren();
    for (const input of standardInputs.values()) input.value = '';
    for (const metric of entry?.metrics ?? []) {
      if (isCheckinMetric(entry, metric) && !data.invalid.includes(checkinField(metric))) continue;
      const input = standardInputs.get(metric.kind);
      if (input) input.value = formatMeasurementInput(metric.value);
      else addMetric(metric);
    }
    const body = $('#entry-body-panel');
    const observations = $('#entry-observations');
    $('#capture-fields').prepend(metricsFirst ? body : observations);
    body.open = metricsFirst || [...standardInputs.values()].some(input => input.value);
    observations.open = !metricsFirst;
    $('#entry-extra-fields').open = Boolean(rows.length || entry?.tags.length);
    refreshSymptoms(); dirty = false;
    dialog.showModal();
    $('#entry-title').focus({ preventScroll: true });
    dialog.scrollTop = 0;
  }
  function close() {
    if (dirty && !window.confirm('Ungespeicherten Entwurf verwerfen?')) return;
    dirty = false; $('#journal-dialog').close();
  }
  for (const button of document.querySelectorAll('[data-entry-start]')) {
    button.addEventListener('click', () => open(null, todayISO(), button.dataset.entryStart));
  }
  $('#journal-close').addEventListener('click', close);
  $('#journal-dialog').addEventListener('cancel', event => { event.preventDefault(); close(); });
  $('#journal-dialog').addEventListener('click', event => {
    if (event.target !== $('#journal-dialog')) return;
    const r = event.target.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) close();
  });
  $('#entry-add-metric').addEventListener('click', () => { addMetric()?.focus(); dirty = true; });
  $('#journal-form').addEventListener('input', event => {
    dirty = true;
    event.target.removeAttribute('aria-invalid');
    refreshSymptoms();
  });

  function readField(input, label, parse) {
    try { return parse(input.value); }
    catch (error) {
      const group = input.closest('details');
      if (group) group.open = true;
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-errormessage', 'entry-error');
      input.focus();
      throw new Error(`${label}: ${error.message}`);
    }
  }
  $('#journal-form').addEventListener('submit', event => {
    event.preventDefault(); $('#entry-error').hidden = true;
    try {
      if (!canEdit()) throw new Error('Einträge können nur am aktiven Hauptgerät bearbeitet werden. Dein Entwurf bleibt geöffnet.');
      const metrics = [];
      for (const [kind, input] of standardInputs) {
        if (input.value.trim()) metrics.push(readField(input, METRICS[kind].label, raw => normalizeMetric({ kind, value: parseMeasurement(raw) })));
      }
      for (const row of rows) {
        if (!row.value.value.trim()) {
          if (row.select.value === 'custom' && (row.name.value.trim() || row.unit.value.trim())) throw new Error('Bitte auch einen Wert für deine eigene Messgröße eingeben.');
          continue;
        }
        const kind = row.select.value;
        metrics.push(readField(row.value, METRICS[kind]?.label ?? 'Eigener Messwert', raw => normalizeMetric({ kind, label: row.name.value, unit: row.unit.value, value: parseMeasurement(raw) })));
      }
      const entries = getJournal();
      if (editing && !entries.some(entry => entry.id === editing.id && entry.updatedAt === editing.updatedAt)) throw new Error('Dieser Eintrag wurde inzwischen geändert. Kopiere deinen Entwurf und öffne die aktuelle Fassung erneut.');
      const draft = { date: $('#entry-date').value, time: $('#entry-time').value, text: $('#entry-text').value, symptoms: parseLabels($('#entry-symptoms').value), tags: parseLabels($('#entry-tags').value), metrics };
      const values = $('#entry-checkin').disabled ? {} : Object.fromEntries(Object.keys(CHECKIN_FIELDS).map(key => [key, $('#checkin-' + key).value]));
      if (values.sleep?.trim()) readField($('#checkin-sleep'), 'Schlaf', sleep => checkinMetrics({ sleep }));
      const structured = editing ? isCheckinEntry(editing) : Object.values(values).some(value => value.trim());
      saveJournal(structured ? upsertCheckin(entries, draft, values, editing) : upsertEntry(entries, draft, editing));
      dirty = false; $('#journal-dialog').close(); render(); notify('Dein Eintrag ist lokal gespeichert.');
    } catch (error) { $('#entry-error').textContent = error.message; $('#entry-error').hidden = false; }
  });

  function renderChart() {
    const definitions = new Map();
    for (const entry of getJournal()) if (!entry.deletedAt) for (const metric of entry.metrics) if ($('#trend-checkins').checked || !isCheckinMetric(entry, metric)) definitions.set(metricKey(metric), metric);
    const selected = $('#journal-metric').value;
    $('#journal-metric').replaceChildren();
    for (const [key, metric] of definitions) {
      const option = document.createElement('option'); option.value = key; option.textContent = `${metric.label}${metric.unit ? ` (${metric.unit})` : ''}`; $('#journal-metric').append(option);
    }
    if (definitions.has(selected)) $('#journal-metric').value = selected;
    $('#journal-metric').disabled = !definitions.size;
    const key = $('#journal-metric').value;
    const baseline = $('#trend-baseline').value;
    $('#trend-baseline').replaceChildren(); const first = new Option('Erster Wert im Zeitraum',''); $('#trend-baseline').append(first);
    for(const point of metricSeries(getJournal(),key)) $('#trend-baseline').append(new Option(`${formatDate(point.date)}${point.time?' '+point.time:''} · ${number(point.value)} ${point.unit}`,point.id));
    if([...$('#trend-baseline').options].some(o=>o.value===baseline)) $('#trend-baseline').value=baseline;
    const range = $('#trend-period').value;
    const from = range === 'all' ? '' : addDays(todayISO(),-Number(range)+1);
    const trend = personalTrend(filtered,key,{from,to:todayISO(),baseline:$('#trend-baseline').value,referenceEntries:getJournal()});
    const points = trend.points;
    $('#trend-difference').textContent=trend.reference&&trend.difference!==null?`Ausgangswert: ${number(trend.reference.value)} ${trend.reference.unit} am ${formatDate(trend.reference.date)}${trend.reference.time?' '+trend.reference.time+' Uhr':''}. Veränderung zum letzten sichtbaren Wert: ${trend.difference>0?'+':''}${number(trend.difference)} ${trend.reference.unit}. Keine Bewertung.`:'';
    $('#trend-annotations').replaceChildren();
    if($('#trend-notes').checked) for(const item of trend.annotations){const p=node('p','field-hint',`◇ ${formatDate(item.date)}: ${item.text}`);const original=node('button','text-link','Originaleintrag öffnen');original.type='button';original.addEventListener('click',()=>{const entry=getJournal().find(x=>x.id===item.id);if(entry&&canEdit())open(entry);else filterRange(item.date,item.date);});$('#trend-annotations').append(p,original);}

    const chart = $('#journal-chart'); chart.replaceChildren();
    $('#journal-metric-table-body').replaceChildren();
    $('#journal-metric-table').hidden = !points.length;
    if (!points.length) {
      $('#journal-latest-value').textContent = 'Noch kein Messwert'; $('#journal-chart-caption').textContent = 'Erfasse Gewicht, Umfang oder eine eigene Messgröße. Hier siehst du ihren Verlauf.'; return;
    }
    const last = points.at(-1);
    $('#journal-latest-value').textContent = `${number(last.value)} ${last.unit}`.trim();
    $('#journal-chart-caption').textContent = `${points.length} ${points.length === 1 ? 'Messung' : 'Messungen'} · zuletzt ${formatDate(last.date, { year: undefined })}${last.time ? `, ${last.time} Uhr` : ''}. Eigene Messwerte ohne medizinische Bewertung.`;
    for (const point of points) {
      const row = document.createElement('tr');
      for (const value of [formatDate(point.date), point.time || '–', `${number(point.value)} ${point.unit}`.trim()]) row.append(node('td', '', value));
      $('#journal-metric-table-body').append(row);
    }
    if (points.length < 2) { chart.append(node('p', 'journal-chart-empty', 'Ab zwei Messungen erscheint hier eine Verlaufslinie.')); return; }
    const svgNode = (tag, attrs = {}, text = null) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [key, value] of Object.entries(attrs)) e.setAttribute(key, value); if (text !== null) e.textContent = text; return e; };
    const svg = svgNode('svg', { viewBox: '0 0 520 180', role: 'img', 'aria-label': `Verlauf von ${last.label}: ${points.length} Messungen, zuletzt ${number(last.value)} ${last.unit}` });
    const times = points.map(p => dayNumber(p.date) + (p.time ? (Number(p.time.slice(0, 2)) * 60 + Number(p.time.slice(3))) / 1440 : 0));
    const minX = Math.min(...times), maxX = Math.max(...times);
    const values = points.map(p => p.value); const min = Math.min(...values), max = Math.max(...values);
    const padding = max === min ? Math.max(1, Math.abs(max) * .05) : (max - min) * .15;
    const low = min - padding, high = max + padding;
    const coords = points.map((p, i) => [maxX === minX ? 280 : 58 + (times[i] - minX) / (maxX - minX) * 442, 140 - (p.value - low) / (high - low) * 120]);
    for (const y of [20, 80, 140]) svg.append(svgNode('line', { x1: 58, x2: 500, y1: y, y2: y, class: 'chart-grid' }));
    svg.append(svgNode('text', { x: 2, y: 24, class: 'chart-label' }, number(high)), svgNode('text', { x: 2, y: 144, class: 'chart-label' }, number(low)));
    svg.append(svgNode('polyline', { points: coords.map(p => p.join(',')).join(' '), class: 'chart-line' }));
    if($('#trend-notes').checked) for(const note of trend.annotations){ const time=dayNumber(note.date);if(time<Math.floor(minX)||time>Math.ceil(maxX))continue;const x=maxX===minX?280:Math.max(58,Math.min(500,58+(time-minX)/(maxX-minX)*442));const marker=svgNode('line',{x1:x,x2:x,y1:20,y2:140,class:'chart-note-marker'});marker.append(svgNode('title',{},`${formatDate(note.date)}: ${note.text}`));svg.append(marker); }
    points.forEach((p, i) => { const dot = svgNode('circle', { cx: coords[i][0], cy: coords[i][1], r: 4, class: 'chart-dot' }); dot.append(svgNode('title', {}, `${formatDate(p.date)} ${p.time}: ${number(p.value)} ${p.unit}`)); svg.append(dot); });
    svg.append(svgNode('text', { x: 58, y: 170, class: 'chart-label' }, formatDate(points[0].date, { year: undefined })), svgNode('text', { x: 500, y: 170, 'text-anchor': 'end', class: 'chart-label' }, formatDate(last.date, { year: undefined })));
    chart.append(svg);
  }
  function render() {
    const entries = getJournal();
    const tags = [...new Set(entries.filter(e => !e.deletedAt || $('#journal-archived').checked).flatMap(e => e.tags))].sort((a, b) => a.localeCompare(b, 'de'));
    const currentTag = $('#journal-tag').value;
    $('#journal-tag').replaceChildren();
    const all = document.createElement('option'); all.value = ''; all.textContent = 'Alle Tags'; $('#journal-tag').append(all);
    for (const tag of tags) { const option = document.createElement('option'); option.value = tag; option.textContent = tag; $('#journal-tag').append(option); }
    if (tags.includes(currentTag)) $('#journal-tag').value = currentTag;
    const currentSymptom = $('#journal-symptom').value;
    const currentLabel = $('#journal-symptom').selectedOptions[0]?.textContent || currentSymptom;
    const options = symptomOptions(entries, $('#journal-archived').checked);
    if (currentSymptom && !options.some(option => option.key === currentSymptom)) options.push({ key: currentSymptom, label: currentLabel });
    $('#journal-symptom').replaceChildren();
    const allSymptoms = document.createElement('option'); allSymptoms.value = ''; allSymptoms.textContent = 'Alle Symptome'; $('#journal-symptom').append(allSymptoms);
    for (const option of options) { const item = document.createElement('option'); item.value = option.key; item.textContent = option.label; $('#journal-symptom').append(item); }
    $('#journal-symptom').value = currentSymptom;
    const filters = { search: $('#journal-search').value.trim(), tag: $('#journal-tag').value, symptom: currentSymptom, type: $('#journal-type').value, from: $('#journal-from').value, to: $('#journal-to').value, archived: $('#journal-archived').checked };
    filtered = filterEntries(entries, filters);
    const filterCount = ['journal-search', 'journal-tag', 'journal-symptom', 'journal-type', 'journal-from', 'journal-to'].filter(id => $('#' + id).value.trim()).length + Number($('#journal-archived').checked);
    $('#journal-filter-count').textContent = filterCount ? String(filterCount) + " aktiv" : '';
    $('#journal-reset').disabled = !filterCount;
    $('#journal-count').textContent = `${filtered.length} ${filtered.length === 1 ? 'Eintrag' : 'Einträge'}`;
    $('#journal-permission').textContent = canEdit() ? 'Deine Einträge werden auf diesem Gerät gespeichert.' : 'Zum Erfassen brauchst du gespeicherte Basisdaten und gegebenenfalls das aktive Hauptgerät. Vorhandene Einträge bleiben lesbar.';
    $('#journal-permission').hidden = canEdit();
    $('#entry-save').disabled = !canEdit();
    $('#journal-export').disabled = !filtered.length;
    const { from, to, symptom, type, tag, search, archived } = filters;
    const dateLabel = value => /^\d{4}-\d{2}-\d{2}$/.test(value) ? formatDate(value) : value;
    const range = from && to ? (from === to ? dateLabel(from) : `${dateLabel(from)} – ${dateLabel(to)}`) : from ? `Ab ${dateLabel(from)}` : to ? `Bis ${dateLabel(to)}` : '';
    const context = [range, symptom ? $('#journal-symptom').selectedOptions[0]?.textContent : '', type ? 'Befinden' : '', tag ? `#${tag}` : '', search ? `Suche „${search}“` : '', archived ? 'Mit Archiv' : ''].filter(Boolean).join(' · ');
    $('#journal-filter-context').textContent = context;
    $('#journal-active-filters').hidden = !context;
    const trendContext = $('#journal-trend-filter-context');
    trendContext.replaceChildren(); trendContext.hidden = !context;
    if (context) {
      const reset = node('button', 'text-link', 'Filter zurücksetzen'); reset.type = 'button'; reset.addEventListener('click', clearFilters);
      trendContext.append(node('p', '', context), reset);
    }
    const list = $('#journal-entries'); list.replaceChildren();
    if (!filtered.length) list.append(node('div', 'journal-empty', entries.length ? 'Keine Einträge für diese Filter. Probiere einen anderen Zeitraum oder zeige archivierte Einträge an.' : 'Dein Journal beginnt mit deinem ersten Eintrag. Halte fest, was dich bewegt – mit Worten, Symptomen oder Messwerten.'));
    for (const entry of filtered) {
      const card = node('article', `journal-entry${entry.deletedAt ? ' archived' : ''}`);
      const header = node('div', 'journal-entry-header');
      const date = node('div'); const title = node('h3', '', formatDate(entry.date)); date.append(title);
      const week = weekOnDate(entry.date);
      date.append(node('p', 'journal-entry-meta', [isCheckinEntry(entry) ? 'Befinden' : '', entry.time ? `${entry.time} Uhr` : '', week, entry.deletedAt ? 'Archiviert' : ''].filter(Boolean).join(' · ')));
      const actions = node('div', 'journal-entry-actions');
      if (canEdit()) {
        if (!entry.deletedAt) { const edit = node('button', 'text-link', 'Bearbeiten'); edit.type = 'button'; edit.addEventListener('click', () => open(entry)); actions.append(edit); }
        const archive = node('button', 'text-link', entry.deletedAt ? 'Wiederherstellen' : 'Archivieren'); archive.type = 'button'; archive.addEventListener('click', () => {
          try { if (!canEdit()) throw new Error('Nur das Hauptgerät darf Einträge ändern.'); saveJournal(archiveEntry(getJournal(), entry.id, !entry.deletedAt)); render(); notify(entry.deletedAt ? 'Eintrag wiederhergestellt.' : 'Eintrag archiviert. Über „Archivierte anzeigen“ bleibt er erreichbar.'); }
          catch (error) { notify(error.message); }
        }); actions.append(archive);
      }
      header.append(date, actions); card.append(header);
      if (entry.symptoms.length) { const symptoms = node('div', 'journal-chips'); for (const value of entry.symptoms) { const help=helpForSymptom(value);const chip=node(help?'button':'span','journal-symptom',value+(help?' · Hilfe':''));if(help){chip.type='button';chip.addEventListener('click',()=>symptomHelp(value));}symptoms.append(chip); } card.append(symptoms); }
      if (entry.text) card.append(node('p', 'journal-note', entry.text));
      const data = readCheckin(entry);
      if (data) {
        const observations = node('dl', 'entry-measurements checkin-values');
        for (const [key, field] of Object.entries(CHECKIN_FIELDS)) {
          if (!data.invalid.includes(key) && !Object.hasOwn(data.values, key)) continue;
          const group = node('div'); group.append(node('dt', '', field.label), node('dd', '', data.invalid.includes(key) ? 'Angabe nicht auswertbar' : checkinValue(key, data.values[key]))); observations.append(group);
        }
        if (observations.children.length) card.append(observations);
      }
      const otherMetrics = entry.metrics.filter(metric => !isCheckinMetric(entry, metric));
      if (otherMetrics.length) { const measurements = node('dl', 'entry-measurements'); for (const metric of otherMetrics) { const group = node('div'); group.append(node('dt', '', metric.label), node('dd', '', `${number(metric.value)} ${metric.unit}`.trim())); measurements.append(group); } card.append(measurements); }
      if (entry.tags.length) { const tags = node('div', 'journal-chips'); for (const tag of entry.tags) tags.append(node('span', 'journal-tag-chip', `#${tag}`)); card.append(tags); }
      list.append(card);
    }
    renderChart();
  }
  for (const id of ['journal-search', 'journal-tag', 'journal-symptom', 'journal-type', 'journal-from', 'journal-to', 'journal-archived']) $( '#' + id).addEventListener('input', render);
  $('#journal-metric').addEventListener('change',()=>{$('#trend-baseline').value='';renderChart();});
  for(const id of ['trend-period','trend-baseline','trend-notes','trend-checkins']) $('#'+id).addEventListener('change',renderChart);
  $('#journal-export').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([journalCsv(filtered)], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = `bauchgefuehl-journal-${todayISO()}.csv`; document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  function filterRange(from, to, symptom = '', type = '') {
    $('#journal-search').value = ''; $('#journal-tag').value = ''; $('#journal-archived').checked = false;
    if (symptom && ![...$('#journal-symptom').options].some(option => option.value === symptom)) {
      const option = document.createElement('option'); option.value = symptom; option.textContent = symptom; $('#journal-symptom').append(option);
    }
    $('#journal-symptom').value = symptom;
    $('#journal-type').value = type;
    $('#journal-from').value = from; $('#journal-to').value = to; $('#journal-filter-panel').open = false; render();
  }
  return {
    render,
    openForDate: (date, start) => open(null, date, start),
    editEntry: id => { const entry = getJournal().find(item => item.id === id && !item.deletedAt); if (entry) open(entry); },
    filterDate: date => filterRange(date, date),
    filterRange,
  };
}
