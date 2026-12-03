import { textBlocks } from './text-format.js';
import { appointmentTitle, appointmentHtmlDocument, shortMeasurementDate, CHECKIN_LEGEND } from './appointment-report.js';
import { formatDate } from './dates.js';

export const appointmentDocument = appointmentHtmlDocument;
let fontPromise;
async function localFont() {
  fontPromise ||= fetch(new URL('./vendor/NotoSans-Regular.ttf', import.meta.url)).then(async response => {
    if (!response.ok) throw new Error('Die lokale PDF-Schrift ist noch nicht offline verfügbar. Bitte das App-Update vollständig laden.');
    return new Uint8Array(await response.arrayBuffer());
  }).catch(error => { fontPromise = null; throw error; });
  return fontPromise;
}
function base64(bytes) {
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += 8192) binary += String.fromCharCode(...bytes.subarray(offset, offset + 8192));
  return btoa(binary);
}

// Consumes the projected report only. Content blocks are measured before pagination.
export async function createAppointmentPdf(report, fontBytes) {
  await import('./vendor/jspdf.umd.min.js');
  const pdf = new globalThis.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true, putOnlyUsedFonts: true });
  pdf.addFileToVFS('NotoSans-Regular.ttf', base64(fontBytes || await localFont()));
  pdf.addFont('NotoSans-Regular.ttf', 'NotoSans', 'normal'); pdf.setFont('NotoSans');
  const title = appointmentTitle(report);
  pdf.setProperties({ title, subject: 'Bewusst ausgewählte eigene Angaben', creator: 'bauchgefühl · lokal erstellt' });
  const left = 18, width = 174, bottom = 275, ink = [40,60,51], muted = [90,108,87];
  let y = 23, pageContext = '';
  function safe(value) {
    const text = String(value).replaceAll('\r', '').replaceAll('\t', '    ').normalize('NFC');
    for (const c of text) if (c !== '\n' && !pdf.internal.getFont().metadata.characterToGlyph(c.codePointAt(0))) throw new Error(`Das Zeichen „${c}“ wird von der PDF-Schrift nicht unterstützt. Bitte die HTML-Druckdatei verwenden; dein Originaltext bleibt erhalten.`);
    return text;
  }
  function text(value, { size = 10.5, indent = 0, after = 2, color = ink, available = width, prefix = '' } = {}) {
    pdf.setFontSize(size);
    const marker = safe(prefix), markerWidth = marker ? Math.max(4, pdf.getTextWidth(marker + ' ')) : 0;
    const lines = pdf.splitTextToSize(safe(value), available - indent - markerWidth);
    const lineHeight = size * .46;
    return { type: 'text', lines, size, indent, after, color, marker, markerWidth, lineHeight, height: lines.length * lineHeight + after };
  }
  function formatted(value) {
    return textBlocks(value).flatMap(block => block.type === 'p'
      ? [text(block.items.join('\n'))]
      : block.items.map((item, index) => text(item, { indent: 3, prefix: block.type === 'ul' ? '•' : `${block.start + index}.` })));
  }
  function writing(label, count) { return { type: 'writing', label: text(label, { size: 9, color: muted, after: 1 }), count, height: 5.2 + count * 7 + 4 }; }
  function divider() { return { type: 'divider', height: 5 }; }
  function newPage(continuation = true) {
    pdf.addPage(); y = 14;
    const label = text(title, { size: 8.5, color: muted, after: 1 });
    pdf.setFontSize(label.size); pdf.setTextColor(...muted);
    for (const line of label.lines) { pdf.text(line, left, y); y += label.lineHeight; }
    if (continuation && pageContext) { pdf.setFontSize(8); pdf.text(`${pageContext} · Fortsetzung`, left, y + 1); y += 5; }
    y += 6;
  }
  function room(height) { if (y + height > bottom) newPage(); }
  function draw(block) {
    if (block.type === 'text') {
      pdf.setFontSize(block.size); pdf.setTextColor(...block.color);
      block.lines.forEach((line, index) => {
        room(block.lineHeight); pdf.setFontSize(block.size); pdf.setTextColor(...block.color);
        if (block.marker && !index) pdf.text(block.marker, left + block.indent, y);
        pdf.text(line, left + block.indent + block.markerWidth, y); y += block.lineHeight;
      });
      y += block.after;
    } else if (block.type === 'writing') {
      room(block.height); draw(block.label);
      pdf.setDrawColor(199,211,194); pdf.setLineWidth(.18);
      for (let index = 0; index < block.count; index++) { y += 7; pdf.line(left, y, left + width, y); }
      y += 4;
    } else {
      room(block.height); pdf.setDrawColor(217,224,212); pdf.setLineWidth(.25); pdf.line(left, y, left + width, y); y += block.height;
    }
  }
  function group(blocks, label) {
    const height = blocks.reduce((sum, block) => sum + block.height, 0);
    // Keep a complete question and writing area together whenever it fits a fresh page.
    if (height <= bottom - 35 && y + height > bottom) newPage(false);
    pageContext = label;
    for (const block of blocks) draw(block);
  }
  draw(text(title, { size: 20, after: 2 }));
  const appointments = report.appointments || [];
  for (const item of appointments) {
    if (appointments.length > 1) draw(text(item.title, { size: 11 }));
    draw(text(`${formatDate(item.date)}${item.time ? ' · ' + item.time + ' Uhr' : ''}${item.provider ? ' · ' + item.provider : ''}`, { size: 9.5, after: item.location ? 1 : 2 }));
    if (item.location) draw(text(item.location, { size: 9.5, after: 2 }));
  }
  const context = report.context;
  if (context?.status || context?.dueDate) {
    const first = [text(appointments.some(item => item.date === context.date) ? 'Schwangerschaft am Termintag' : `Stand am ${formatDate(context.date)}`, { size: 8.5, color: muted, available: 100, after: 2 }), text(`${context.status || ''}${context.trimester ? ' · '+context.trimester+'. Trimester' : ''}`, { size: 10.5, available: 100, after: 0 })];
    const second = context.dueDate ? [text('Voraussichtlicher ET', { size: 8.5, color: muted, available: 60, after: 2 }), text(formatDate(context.dueDate), { size: 10.5, available: 60, after: 1 }), text(context.basis, { size: 8, color: muted, available: 60, after: 0 })] : [];
    const height = Math.max(...[first, second].map(blocks => blocks.reduce((sum, block) => sum + block.height, 0))) + 6;
    room(height); const start = y;
    pdf.setFillColor(241,245,237); pdf.roundedRect(left, start - 3, width, height, 2, 2, 'F');
    y += 2;
    for (const block of first) { block.indent += 4; draw(block); }
    y = start + 2;
    for (const block of second) { block.indent += 110; draw(block); }
    y = start + height + 3;
  }
  if (context?.measurements) {
    pageContext = 'Messwerte'; room(25); draw(text('Letzte Messwerte', { size: 12, after: 3 }));
    const widths = [98, 36, 40];
    function row(values, { header = false, groupLabel = false } = {}) {
      const cells = values.map((value, index) => text(value, { size: header || groupLabel ? 8.5 : 10, available: groupLabel ? width : widths[index] - 4, color: header || groupLabel ? muted : ink, after: 0 }));
      const height = Math.max(...cells.map(cell => cell.height)) + (header || groupLabel ? 2.5 : 3);
      if (y + height > bottom) { newPage(); if (!header && !groupLabel) row(['Messgröße', 'Wert', 'Erfasst'], { header: true }); }
      if (header || groupLabel) { pdf.setFillColor(header ? 241 : 248, header ? 245 : 249, header ? 237 : 246); pdf.rect(left, y - 2, width, height, 'F'); }
      const start = y; let offset = 0;
      cells.forEach((cell, index) => {
        pdf.setFontSize(cell.size); pdf.setTextColor(...cell.color);
        cell.lines.forEach((line, lineIndex) => pdf.text(line, left + offset + 2, start + 1 + lineIndex * cell.lineHeight));
        offset += widths[index];
      });
      y += height; pdf.setDrawColor(225,230,221); pdf.setLineWidth(.15); pdf.line(left, y - 2, left + width, y - 2);
    }
    if (context.measurements.length) {
      row(['Messgröße', 'Wert', 'Erfasst'], { header: true });
      for (const kind of ['mother', 'baby']) {
        const values = context.measurements.filter(item => item.group === kind);
        if (!values.length) continue;
        room(19); row([kind === 'baby' ? 'Baby · Untersuchungswerte' : 'Körperwerte'], { groupLabel: true });
        for (const item of values) row([item.label, `${new Intl.NumberFormat('de-DE', { maximumFractionDigits: 4 }).format(item.value)} ${item.unit}`, shortMeasurementDate(item.date)]);
      }
    } else draw(text('Keine passenden Messwerte erfasst.', { size: 9.5 }));
    y += 2; draw(text(`Erfasst bis ${formatDate(context.recordedThrough)} · keine Hochrechnung auf den Termin.`, { size: 8, color: muted, after: 5 }));
  }
  for (const [index, note] of (report.careNotes || []).entries()) {
    const label = `${index + 1}. ${note.kind === 'qa' ? 'Frage' : note.kind === 'result' ? 'Befund / Ergebnis' : 'Notiz'}`;
    const blocks = [divider(), text(label + (note.discussed ? ' · besprochen' : ''), { size: 12, after: 3 })];
    if (note.kind !== 'qa') blocks.push(text(formatDate(note.date), { size: 8.5, color: muted }));
    blocks.push(...formatted(note.text));
    if (note.appointment && !appointments.some(item => item.date === note.appointment.date && item.title === note.appointment.title)) blocks.push(text(`${note.appointment.title} · ${formatDate(note.appointment.date)}${note.appointment.time ? ' · ' + note.appointment.time : ''}${note.appointment.location ? ' · ' + note.appointment.location : ''}`, { size: 8.5, color: muted }));
    if (note.answer) blocks.push(text('Notierte Antwort', { size: 9, color: muted }), ...formatted(note.answer));
    if (note.nextSteps) blocks.push(text('Bereits vereinbart', { size: 9, color: muted }), ...formatted(note.nextSteps));
    if (report.writingSpace !== false) blocks.push(writing(note.answer ? 'Ergänzungen im Gespräch' : note.kind === 'qa' ? 'Antwort' : 'Ergänzungen', note.answer ? 2 : 3), writing('Nächste Schritte', 2));
    group(blocks, label);
  }
  if (report.entries.length) {
    room(25); draw(divider()); draw(text('Ausgewählte Beobachtungen', { size: 13, after: 4 }));
    if (report.entries.some(entry => entry.checkin?.length)) draw(text(CHECKIN_LEGEND, { size: 8.5, color: muted, after: 4 }));
  }
  for (const entry of report.entries) {
    const label = formatDate(entry.date) + (entry.time ? ' · ' + entry.time : '');
    const blocks = [text(label, { size: 11, after: 3 })];
    if (entry.text) blocks.push(...formatted(entry.text));
    if (entry.symptoms?.length) blocks.push(text('Symptome: ' + entry.symptoms.join(', ')));
    if (entry.tags?.length) blocks.push(text(entry.tags.map(tag => '#' + tag).join(' ')));
    for (const metric of [...(entry.checkin || []), ...(entry.metrics || [])]) blocks.push(text(`${metric.label}: ${new Intl.NumberFormat('de-DE', { maximumFractionDigits: 4 }).format(metric.value)} ${metric.unit}`));
    blocks.push(divider()); group(blocks, label);
  }
  if (!report.careNotes?.length && report.writingSpace !== false) {
    room(70); pageContext = 'Fragen & Vereinbarungen';
    draw(divider());
    // Use spare paper for an intentional worksheet, including when no questions exist yet.
    const availableLines = Math.max(6, Math.floor((bottom - y - 22) / 7));
    const questions = Math.min(7, Math.floor(availableLines * .45)), answers = Math.min(10, availableLines - questions);
    draw(writing('Meine Fragen', questions)); draw(writing('Antworten & Vereinbarungen', answers));
  }
  const pages = pdf.getNumberOfPages();
  for (let page = 1; page <= pages; page++) {
    pdf.setPage(page); pdf.setFontSize(8); pdf.setTextColor(...muted);
    pdf.text('bauchgefühl · Eigene Angaben', left, 286); pdf.text(`${page} / ${pages}`, left + width, 286, { align: 'right' });
  }
  return new Uint8Array(pdf.output('arraybuffer'));
}
