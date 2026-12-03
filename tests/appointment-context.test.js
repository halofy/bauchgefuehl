import test from 'node:test';
import assert from 'node:assert/strict';
import { appointmentContext } from '../src/appointment-context.js';
import { appointmentDocument } from '../src/appointment-pdf.js';
const today = '2026-12-03', profile = { method: 'period', lmp: '2026-10-18', cycle: 24 };
const entry = (id, date, value, extra = {}) => ({ id, date, time: '10:00', updatedAt: date+'T10:00:00.000Z', text:'DO-NOT-EXPORT-NOTE', symptoms:['DO-NOT-EXPORT-SYMPTOM'], tags:[], metrics:[{kind:'weight',value}], ...extra });
test('appointment status uses the appointment date, cycle adjustment and existing display limit', () => {
  const context = appointmentContext(profile, '2026-12-09', { today });
  assert.equal(context.status, '8+0 · 9. SSW');
  assert.equal(context.trimester, 1); assert.equal(context.dueDate, '2027-07-21');
  assert.ok(!JSON.stringify(context).includes(profile.lmp));
  assert.match(appointmentContext(profile, '2027-08-04', { today }).status, /Ab 42\+0/);
  assert.equal(appointmentContext(profile, '2026-12-09', { today, birthDate:'2026-12-01' }).status, 'Nach der Geburt · Tag 8');
});
test('measurement projection uses latest observed standard values up to the appointment and never includes notes or custom scales', () => {
  const entries = [entry('synthetic-old', '2026-11-29', 64), entry('synthetic-current','2026-12-02',65.5), entry('synthetic-archived','2026-12-03',99,{deletedAt:'2026-12-03T11:00:00.000Z'}), entry('synthetic-future','2026-12-06',88)];
  entries[1].metrics.push({kind:'custom',label:'PRIVATE-CUSTOM',value:5,unit:'1–5'});
  const growth = [{id:'synthetic-growth',date:'2026-12-01',kind:'crl',value:55,updatedAt:'2026-12-01T10:00:00.000Z',note:'PRIVATE-GROWTH-NOTE'}];
  const context = appointmentContext(profile, '2026-12-09', {today,includeMeasurements:true,entries,growth});
  assert.equal(context.measurements.length,2); assert.equal(context.measurements[0].value,65.5); assert.equal(context.measurements[0].date,'2026-12-02');
  assert.equal(context.recordedThrough,today);
  assert.doesNotMatch(JSON.stringify(context),/DO-NOT|PRIVATE|synthetic-|updatedAt|deletedAt/);
  assert.equal(appointmentContext(profile,'2026-11-30',{today,includeMeasurements:true,entries}).measurements[0].value,64);
});
test('context can be fully omitted or limited to measurements without accessing the pregnancy profile', () => {
  assert.equal(appointmentContext(profile,'2026-12-09',{includeStatus:false}),null);
  assert.equal(appointmentContext(profile,null),null);
  const context=appointmentContext(null,'2026-12-09',{today,includeStatus:false,includeMeasurements:true});
  assert.deepEqual(context,{date:'2026-12-09',measurements:[],recordedThrough:today});
  const report={from:today,to:today,fields:[],entries:[],context:appointmentContext(profile,'2026-12-09',{today})};
  const html=appointmentDocument(report);assert.match(html,/Stand am 9\. Dezember 2026/);assert.match(html,/8\+0/);assert.doesNotMatch(html,/Gut vorbereitet ins Gespräch|2026-10-18/);
});
