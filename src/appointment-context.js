import { pregnancyAgeLabel } from './pregnancy.js';
import { pregnancyTimeline, gestationOnDate, trimesterOnDate } from './calendar.js';
import { dayNumber, todayISO } from './dates.js';
import { METRICS } from './journal.js';
import { GROWTH_KINDS } from './companion.js';

// Export only the explicitly selected context. Measurements are observations, never forecasts.
export function appointmentContext(profile, date, { today = todayISO(), birthDate = null, includeStatus = true, includeMeasurements = false, entries = [], growth = [] } = {}) {
  if (!date || (!includeStatus && !includeMeasurements)) return null;
  dayNumber(date); dayNumber(today);
  const result = { date };
  if (includeStatus) {
    if (birthDate && date >= birthDate) result.status = `Nach der Geburt · Tag ${dayNumber(date) - dayNumber(birthDate)}`;
    else {
      const timeline = pregnancyTimeline(profile, today);
      result.status = pregnancyAgeLabel(gestationOnDate(timeline, date));
      result.trimester = trimesterOnDate(timeline, date);
      result.dueDate = timeline.dueDate;
      result.basis = profile.method === 'due-date' ? 'Eingetragener ET' : 'Zyklusangepasste Schätzung';
    }
  }
  if (includeMeasurements) {
    const cutoff = date < today ? date : today;
    const latest = new Map();
    const keep = (key, point, stamp) => { if (!latest.has(key) || latest.get(key).stamp < stamp) latest.set(key, { point, stamp }); };
    for (const entry of entries) if (!entry.deletedAt && entry.date <= cutoff) {
      for (const metric of entry.metrics) if (Object.hasOwn(METRICS, metric.kind)) keep('mother:' + metric.kind,
        { label: METRICS[metric.kind].label, value: metric.value, unit: METRICS[metric.kind].unit, date: entry.date, group: 'mother' }, `${entry.date}T${entry.time || '00:00'}:${entry.updatedAt}:${entry.id}`);
    }
    for (const item of growth) if (!item.deletedAt && item.date <= cutoff && Object.hasOwn(GROWTH_KINDS, item.kind)) keep('baby:' + item.kind,
      { label: GROWTH_KINDS[item.kind].label, value: item.value, unit: GROWTH_KINDS[item.kind].unit, date: item.date, group: 'baby' }, `${item.date}:${item.updatedAt}:${item.id}`);
    result.measurements = [...latest.values()].map(item => item.point);
    result.recordedThrough = cutoff;
  }
  return result;
}
