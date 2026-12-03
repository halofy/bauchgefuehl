import { calculatePregnancy, GESTATION_DISPLAY_LIMIT } from './pregnancy.js';
import { addDays, dayNumber } from './dates.js';
import { milestones, TERM_SOURCE, CARE_REVIEWED } from './content.js';
import { calendarWeek } from './reflection.js';

export function pregnancyTimeline(profile, today) {
  const current = calculatePregnancy(profile, today);
  const start = addDays(today, -current.gestationalDays);
  return { start, dueDate: current.dueDate, method: current.method };
}

export function gestationOnDate(timeline, date) {
  const age = dayNumber(date) - dayNumber(timeline.start);
  return { age, weeks: Math.floor(age / 7), days: ((age % 7) + 7) % 7, weekNumber: Math.floor(age / 7) + 1, status: age < 0 ? 'before' : age >= GESTATION_DISPLAY_LIMIT ? 'beyond' : 'ongoing' };
}

export function calendarReflectionPeriod(timeline, date, birthDate = null) {
  const age = gestationOnDate(timeline, date);
  const afterBirth = birthDate && date >= birthDate;
  if (age.status === 'ongoing' && !afterBirth) {
    const from = addDays(date, -age.days);
    const weekEnd = addDays(from, 6);
    const to = birthDate && birthDate <= weekEnd ? addDays(birthDate, -1) : weekEnd;
    return { from, to, weekNumber: age.weekNumber };
  }
  let { from, to } = calendarWeek(date);
  if (afterBirth) {
    if (from < birthDate) from = birthDate;
  } else if (age.status === 'before') {
    if (to >= timeline.start) to = addDays(timeline.start, -1);
    if (birthDate && to >= birthDate) to = addDays(birthDate, -1);
  } else {
    const limit = addDays(timeline.start, GESTATION_DISPLAY_LIMIT);
    if (from < limit) from = limit;
    if (birthDate && to >= birthDate) to = addDays(birthDate, -1);
  }
  return { from, to, weekNumber: null };
}

export function dateForSsw(timeline, value) {
  const match = /^(\d{1,2})\+([0-6])$/.exec(value.trim());
  if (!match || Number(match[1]) * 7 + Number(match[2]) > GESTATION_DISPLAY_LIMIT) throw new Error('Bitte volle Wochen + Tage eingeben, zum Beispiel 24+0 (0+0 bis zur Anzeigegrenze 42+0).');
  return addDays(timeline.start, Number(match[1]) * 7 + Number(match[2]));
}

export function monthStart(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}$/.test(value) || value < '1900-01' || value > '2200-12') throw new Error('Bitte einen Monat zwischen 1900 und 2200 auswählen.');
  dayNumber(value + '-01');
  return value + '-01';
}

export function shiftMonth(month, offset) {
  const date = new Date(dayNumber(monthStart(month)) * 86400000);
  date.setUTCMonth(date.getUTCMonth() + offset);
  const result = date.toISOString().slice(0, 7);
  monthStart(result);
  return result;
}

export function monthDays(month) {
  const first = monthStart(month);
  const weekday = new Date(dayNumber(first) * 86400000).getUTCDay();
  const start = addDays(first, -((weekday + 6) % 7));
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}

export function timelineEvents(timeline) {
  const care = milestones.map(item => ({ ...item, type: 'care', date: addDays(timeline.start, item.start), endDate: addDays(timeline.start, Math.min(item.end, GESTATION_DISPLAY_LIMIT - 1)), openEnded: item.openEnded ?? item.label.startsWith('Ab ') }));
  const points = [
    { id: 'trimester-2', start: 98, title: 'Beginn des 2. Trimesters', text: '14+0 nach der Darstellungskonvention dieser App.' },
    { id: 'halfway', start: 140, title: 'Rechnerische Halbzeit', text: '20+0 · die Hälfte der rechnerischen 40 Wochen.' },
    { id: 'trimester-3', start: 196, title: 'Beginn des 3. Trimesters', text: '28+0 nach der Darstellungskonvention dieser App.' },
    { id: 'due-date', start: 280, title: 'Voraussichtlicher Geburtstermin', text: '40+0 · ein rechnerischer Termin, keine Vorhersage des Geburtstags.' },
    { id: 'induction-discussion', start: 287, title: 'Einleitung und weitere Betreuung besprechen', text: 'Ab 41+0 wird häufig eine Einleitung angeboten. Falls du noch schwanger bist, Kontroll- und Geburtsplan mit dem Geburtsteam abstimmen.', source: TERM_SOURCE, reviewed: CARE_REVIEWED },
    { id: 'display-limit', start: GESTATION_DISPLAY_LIMIT, title: '42+0 · Betreuung und Datierung klären', text: 'Falls die Schwangerschaft noch besteht: jetzt mit dem Geburtsteam in Kontakt sein. Ab 42+0 wird dringend empfohlen, mit einer Einleitung nicht länger zu warten. Die App zählt ab hier keine weiteren SSW; sie legt keinen individuellen Geburtstermin fest.', source: TERM_SOURCE, reviewed: CARE_REVIEWED },
  ].map(item => ({ ...item, type: 'point', date: addDays(timeline.start, item.start), endDate: addDays(timeline.start, item.start) }));
  return [...care, ...points].sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
}

export function eventsOnDate(events, date) {
  dayNumber(date);
  return events.filter(event => event.date <= date && event.endDate >= date);
}

export function entriesOnDate(entries, date) {
  return entries.filter(entry => !entry.deletedAt && entry.date === date).sort((a, b) => a.time.localeCompare(b.time) || a.createdAt.localeCompare(b.createdAt));
}

export function upcomingEvents(events, from, limit = 6) {
  dayNumber(from);
  return events.filter(event => event.endDate >= from).sort((a, b) => Number(!!a.openEnded) - Number(!!b.openEnded) || (a.date < from ? from : a.date).localeCompare(b.date < from ? from : b.date) || Number(a.category === 'optional') - Number(b.category === 'optional') || a.date.localeCompare(b.date)).slice(0, limit);
}

export function weekRanges(timeline) {
  return Array.from({ length: 42 }, (_, index) => ({ weekNumber: index + 1, ssw: `${index}+0–${index}+6`, date: addDays(timeline.start, index * 7), endDate: addDays(timeline.start, index * 7 + 6) }));
}

// Same presentation boundaries as calculatePregnancy: 14+0 and 28+0.
export function trimesterOnDate(timeline, date, birthDate = null) {
  const age = gestationOnDate(timeline, date);
  return age.status !== 'ongoing' || (birthDate && date >= birthDate) ? null : age.age < 98 ? 1 : age.age < 196 ? 2 : 3;
}
export const CARE_PALETTES = {
  ultrasound: { label: 'Ultraschall', color: '#567d96', wash: '#bed6e8' },
  screening: { label: 'Freiwillige Diagnostik', color: '#88709b', wash: '#dfd1ed' },
  laboratory: { label: 'Blut- / Zuckertests', color: '#9a722b', wash: '#ecd9a9' },
  conditional: { label: 'Falls zutreffend', color: '#a46c69', wash: '#eccdca' },
  preparation: { label: 'Begleitung / Vorbereitung', color: '#638568', wash: '#caddc5' },
};
export function carePalette(event) {
  if (event.id.startsWith('scan-')) return CARE_PALETTES.ultrasound;
  if (event.category === 'optional') return CARE_PALETTES.screening;
  if (event.category === 'conditional') return CARE_PALETTES.conditional;
  if (['diabetes', 'antibody-repeat'].includes(event.id)) return CARE_PALETTES.laboratory;
  return CARE_PALETTES.preparation;
}
export function paintedCareEvents(events, date) {
  // An open-ended diagnostic option is a possible start, not a continuous appointment.
  return eventsOnDate(events, date).filter(event => event.type === 'care' && (!event.openEnded || event.date === date));
}

// Split each visible care interval at week boundaries, keeping overlapping intervals in separate lanes.
// Open-ended options contribute a single start marker rather than a fictitious continuous appointment.
export function calendarCareBands(events, dates) {
  if (!dates.length) return [];
  const intervals = events.filter(event => event.type === 'care')
    .map(event => ({ event, end: event.openEnded ? event.date : event.endDate }))
    .filter(item => item.event.date <= dates.at(-1) && item.end >= dates[0])
    .sort((a, b) => a.event.date.localeCompare(b.event.date) || a.end.localeCompare(b.end) || a.event.id.localeCompare(b.event.id));
  const ends = [];
  for (const item of intervals) {
    let lane = ends.findIndex(end => end < item.event.date);
    if (lane < 0) lane = ends.length;
    ends[lane] = item.end; item.lane = lane;
  }
  return Array.from({ length: Math.ceil(dates.length / 7) }, (_, index) => {
    const week = dates.slice(index * 7, index * 7 + 7), first = week[0], last = week.at(-1);
    return { dates: week, segments: intervals.filter(item => item.event.date <= last && item.end >= first).map(item => ({
      event: item.event, lane: item.lane,
      startColumn: Math.max(0, dayNumber(item.event.date) - dayNumber(first)) + 1,
      endColumn: Math.min(week.length - 1, dayNumber(item.end) - dayNumber(first)) + 2,
      startsHere: item.event.date >= first, endsHere: item.end <= last,
    })) };
  });
}
