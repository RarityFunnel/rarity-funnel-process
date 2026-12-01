// Record purpose is independent of epistemic class. Never classify a note by certainty.
export const RECORD_TYPES = Object.freeze({
  research_card: ['Research card', 'A research claim and its supporting references.'],
  author_note: ['Author note', 'Authorial wording; not an external source.'],
  design_note: ['Design note', 'How the experience represents its subject.'],
  device_note: ['Device note', 'How the experience uses device information.'],
  unassigned: ['Needs review', 'The record type has not been reviewed.']
});
export function recordType(record) {
  return Object.hasOwn(RECORD_TYPES, record.record_type) ? record.record_type : 'unassigned';
}
export const isResearch = record => recordType(record) === 'research_card';
export function partitionRecords(records) {
  return {
    research: records.filter(isResearch),
    notes: records.filter(record => !isResearch(record) && recordType(record) !== 'unassigned'),
    unassigned: records.filter(record => recordType(record) === 'unassigned')
  };
}
export function linkedRecords(reference, records) {
  const ids = new Set(reference.cards);
  return partitionRecords(records.filter(record => ids.has(record.source_card_id)));
}
