import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {RECORD_TYPES, recordType, isResearch, partitionRecords, linkedRecords} from '../assets/catalog-model.mjs';
const cards=JSON.parse(readFileSync(new URL('../catalog/source-cards.json',import.meta.url)));
const coverage=JSON.parse(readFileSync(new URL('../catalog/coverage.json',import.meta.url))).counts;
test('all archived records have an explicit reviewed type, with separate totals',()=>{
  for(const c of cards)assert.ok(Object.hasOwn(RECORD_TYPES,c.record_type)&&c.record_type!=='unassigned',c.source_card_id);
  const p=partitionRecords(cards);
  assert.equal(p.research.length,coverage.research_cards);
  assert.equal(p.notes.length,coverage.notes_total);
  assert.equal(p.unassigned.length,0);
  assert.equal(new Set([...p.research,...p.notes].map(c=>c.source_card_id)).size,cards.length);
  for(const type of ['author_note','design_note','device_note'])assert.equal(p.notes.filter(c=>recordType(c)===type).length,coverage.records_by_type[type]);
});
test('a certainty class never turns an author note into research',()=>{
  const note={record_type:'author_note',card:{clase:'sabemos'}};
  assert.equal(isResearch(note),false);
  assert.deepEqual(partitionRecords([note]).notes,[note]);
  assert.equal(isResearch({record_type:'research_card',card:{}}),true);
});
test('missing or unknown record types cannot inflate research or note totals',()=>{
  const pending=[{card:{clase:'sabemos'}},{record_type:'unexpected',card:{clase:'inferimos'}}];
  const p=partitionRecords(pending);
  assert.equal(p.research.length,0);assert.equal(p.notes.length,0);assert.equal(p.unassigned.length,2);
});
test('a shared external work links to research and notes without duplicating either',()=>{
  const records=[{source_card_id:'r',record_type:'research_card'},{source_card_id:'n',record_type:'author_note'}];
  const linked=linkedRecords({cards:['r','r','n']},records);
  assert.equal(linked.research.length,1);assert.equal(linked.notes.length,1);
});
test('known authorial and experience-only records are excluded from research',()=>{
  const ids=['autor-frases','dato-desconocido','reloj-vivo','rareza','escala-cosmica','campana','forma-origen','embudo','regla-log','AV-F17','AV-F20','lugar'];
  for(const id of ids){const c=cards.find(c=>c.source_card_id===id);assert.ok(c,id);assert.equal(isResearch(c),false,id);}
  assert.equal(isResearch(cards.find(c=>c.source_card_id==='uec')),true);
});
