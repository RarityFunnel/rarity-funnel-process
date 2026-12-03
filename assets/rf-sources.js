'use strict';
import {RECORD_TYPES, recordType, isResearch, partitionRecords, linkedRecords} from './catalog-model.mjs?v=ui-v10-20261201';
/* Rarity Funnel · Source archive viewer (v10, plain archive). Reads the archived JSON directly; no second catalog.
   Internal project documentation (citations marked internal, Drive/Docs links, row IDs, check lists) is never shown. */
(() => {
const REPO='https://github.com/RarityFunnel/rarityfunnel.github.io';
const DOORS={albaview:'AlbaView','lineage-moment':'LineageMoment','present-front':'PresentFront','sanity-portrait':'SanityPortrait'};
const TABS=['home','sources','notes','glossary','reading','updates'];
const ALIASES={explore:'sources',findings:'sources',checks:'sources',crosswalk:'sources',verification:'sources',methodology:'reading',history:'updates',overview:'home'};
/* Data ids stay as archived (sabemos / inferimos / no-sabemos); the interface names them in English. */
const CLASSES=[['sabemos','We know','It is measured.'],['inferimos','We infer','It follows from a model or a calculation.'],['no-sabemos',"We don't know",'It is an open question.']];
const UNCLASSIFIED=['unclassified','No class','The card has no recorded class.'];
const NOTE_TYPES={author_note:'Author',design_note:'Design',device_note:'Device',unassigned:'Needs review'};
const state={door:'albaview',section:'all',tab:'home',cat:'cards',cls:'all',q:'',nq:'',noteType:'all',limit:40,noteLimit:40,record:''};
let data=null,lastFocus=null;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!==undefined)n.textContent=String(x);return n;};
const arr=v=>Array.isArray(v)?v:[];
const norm=v=>String(v??'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const pad=n=>String(n).padStart(2,'0');
const plural=(n,one,many)=>n+' '+(n===1?one:many);
function publicURL(v){try{const u=new URL(v);if(!['https:','http:'].includes(u.protocol))return null;if(/(^|\.)(google\.com|heptabase\.com|claude\.ai)$/.test(u.hostname))return null;return u.href;}catch{return null;}}
const isPublicRef=r=>!r.internal&&!/^Documentaci[oó]n del proyecto/i.test(r.text||'');
const doiOf=urls=>arr(urls).map(publicURL).filter(Boolean);
function mark(cls){const m=el('span','mk '+(cls||'none'));m.setAttribute('aria-hidden','true');return m;}
const clsInfo=c=>CLASSES.find(x=>x[0]===c)||UNCLASSIFIED;
const clsId=c=>clsInfo(c)[0];
const clsName=c=>clsInfo(c)[1];
const clsDescription=c=>clsInfo(c)[2];
function clsLabel(c){const s=el('span','cls');s.append(mark(clsId(c)),document.createTextNode(clsName(c)));return s;}

/* theme */
function setTheme(t,save){document.documentElement.dataset.theme=t;const light=t==='light';
 $('#theme-label').textContent=light?'Dark':'Light';$('#theme').setAttribute('aria-pressed',String(light));
 $('#theme').setAttribute('aria-label',light?'Switch to dark background':'Switch to light background');
 if(save){try{localStorage.setItem('rf-sources-theme',t);}catch{}}}
$('#theme').addEventListener('click',()=>setTheme(document.documentElement.dataset.theme==='light'?'dark':'light',true));
setTheme(document.documentElement.dataset.theme==='light'?'light':'dark',false);

/* route */
function readRoute(){const p=new URLSearchParams(location.hash.slice(1));
 state.door=Object.hasOwn(DOORS,p.get('door'))?p.get('door'):'albaview';
 state.section=/^(0[1-9]|1[0-2]|unassigned)$/.test(p.get('section')||'')?p.get('section'):'all';
 const t=ALIASES[p.get('tab')]||p.get('tab');state.tab=TABS.includes(t)?t:(p.has('door')||p.has('record')||p.has('sid')?'sources':'home');
 state.cat=p.get('catalog')==='references'?'refs':'cards';
 state.cls=[...CLASSES,UNCLASSIFIED].some(c=>c[0]===p.get('class'))?p.get('class'):'all';
 state.q=(p.get('q')||'').slice(0,200);state.nq=(p.get('nq')||'').slice(0,200);
 state.noteType=Object.hasOwn(RECORD_TYPES,p.get('note-type'))&&p.get('note-type')!=='research_card'?p.get('note-type'):'all';
 let r=p.get('record')||p.get('sid')||'';if(r&&!r.includes(':'))r='source:'+r;state.record=r;}
function writeRoute(){if(state.tab==='home'&&!state.record){history.replaceState(null,'',location.pathname+location.search);return;}
 const p=new URLSearchParams({door:state.door,tab:state.tab});
 if(state.section!=='all')p.set('section',state.section);if(state.cat==='refs')p.set('catalog','references');
 if(state.cls!=='all')p.set('class',state.cls);if(state.q)p.set('q',state.q);if(state.record)p.set('record',state.record);
 if(state.nq)p.set('nq',state.nq);if(state.noteType!=='all')p.set('note-type',state.noteType);
 history.replaceState(null,'','#'+p);}
function change(v){Object.assign(state,v);state.limit=40;state.noteLimit=40;if(!Object.hasOwn(v,'record'))state.record='';writeRoute();render();}

/* data helpers */
const EN_FALLBACK={C03:'Towards the beginning'};
const secName=s=>s.title_en||EN_FALLBACK[s.id]||s.title;
const secTitle=id=>{if(id==='unassigned')return 'Across the journey';const s=data?.sections.find(x=>x.section.id==='C'+id);return s?secName(s.section):id;};
const secLabel=id=>id==='unassigned'?'Across the journey':'Section '+id+' · '+secTitle(id);
const inSection=c=>state.section==='all'||(state.section==='unassigned'?!c.sections.length:c.sections.includes(state.section));
const firstSec=c=>c.sections.length?Math.min(...c.sections.map(Number)):99;
const byJourney=(a,b)=>firstSec(a)-firstSec(b)||a._i-b._i;
const countBy=pool=>Object.fromEntries([...CLASSES,UNCLASSIFIED].map(c=>[c[0],pool.filter(x=>clsId(x.card.clase)===c[0]).length]));
function list(){const tokens=norm(state.q).trim().split(/\s+/).filter(Boolean);let L;
 if(state.cat==='cards')L=data.research.filter(c=>inSection(c)&&(state.cls==='all'||clsId(c.card.clase)===state.cls));
 else{const ids=new Set(data.cards.filter(inSection).map(c=>c.source_card_id));L=data.refs.filter(r=>state.section==='all'||r.cards.some(id=>ids.has(id)));}
 L=L.filter(x=>tokens.every(t=>x._s.includes(t)));return state.cat==='cards'?L.sort(byJourney):L;}
function noteList(){const tokens=norm(state.nq).trim().split(/\s+/).filter(Boolean);
 return [...data.notes,...data.unassigned].filter(c=>(state.noteType==='all'||recordType(c)===state.noteType)&&tokens.every(t=>c._s.includes(t))).sort(byJourney);}

/* tabs */
function tabs(){TABS.forEach(n=>{const on=state.tab===n,b=$('#tab-'+n);b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;$('#panel-'+n).hidden=!on;});}

/* overview */
function overview(){const n=countBy(data.research);
 $('#hd-cards').textContent=data.research.length;$('#hd-k').textContent=n.sabemos;$('#hd-i').textContent=n.inferimos;$('#hd-u').textContent=n['no-sabemos'];$('#hd-refs').textContent=data.refs.length;}
function defs(box){box.replaceChildren();CLASSES.forEach(([id,name,d])=>{const t=el('dt');t.append(mark(id),document.createTextNode(name));box.append(t,el('dd','',d));});}

/* sources: summary, sections, filters */
function summary(){const pool=data.research.filter(inSection),n=countBy(pool);
 const where=state.section==='all'?'in '+DOORS[state.door]+', all sections':'in '+secLabel(state.section);
 $('#summary').textContent=plural(pool.length,'research card','research cards')+' '+where+'. '+CLASSES.map(([id,name])=>name+': '+n[id]).join(' · ')+(n.unclassified?' · No class: '+n.unclassified:'')+'.';
 const bar=$('#bar');bar.replaceChildren();const tot=CLASSES.reduce((a,c)=>a+n[c[0]],0);bar.hidden=!tot;
 CLASSES.forEach(([id])=>{if(!n[id])return;const seg=el('span','bar-'+id);seg.style.flexGrow=n[id];bar.append(seg);});}
function sections(){const nav=$('#sections'),sel=$('#section-select');nav.replaceChildren();sel.replaceChildren();
 const pool=data.research;const items=[{id:'all',t:'All sections',n:pool.length}];
 data.sections.forEach(s=>{const id=s.section.id.slice(1);items.push({id,num:id,t:secName(s.section),n:pool.filter(c=>c.sections.includes(id)).length});});
 const un=pool.filter(c=>!c.sections.length).length;if(un)items.push({id:'unassigned',t:'Across the journey',n:un});
 items.forEach(s=>{const b=el('button');b.type='button';b.setAttribute('aria-pressed',String(s.id===state.section));
  const l=el('span','t');if(s.num)l.append(el('span','num',s.num));l.append(document.createTextNode(s.t));
  b.append(l,el('span','cnt',s.n));b.title=plural(s.n,'research card','research cards');
  b.addEventListener('click',()=>change({section:s.id}));nav.append(b);
  const o=el('option','',(s.num?s.num+' · ':'')+s.t+' ('+plural(s.n,'card','cards')+')');o.value=s.id;o.selected=s.id===state.section;sel.append(o);});}
function classes(){const box=$('#classes');box.replaceChildren();const pool=data.research.filter(inSection),n=countBy(pool);
 const choices=[['all','All classes']].concat(CLASSES);if(n.unclassified)choices.push(UNCLASSIFIED);
 choices.forEach(([id,label])=>{const b=el('button');b.type='button';b.setAttribute('aria-pressed',String(state.cls===id));
  if(id!=='all')b.append(mark(id==='unclassified'?'':id));b.append(document.createTextNode(label),el('span','cnt',id==='all'?pool.length:n[id]));
  b.addEventListener('click',()=>change({cls:id}));box.append(b);});
 box.hidden=state.cat!=='cards';}

/* rows */
function clickable(tr,id){const open=()=>openRecord(id,tr);tr.addEventListener('click',open);tr.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open();}});}
function cardRow(c,notes){const tr=el('tr','row');tr.tabIndex=0;tr.dataset.record='source:'+c.source_card_id;
 const t=el('td','c-title');t.lang='es';t.append(el('span','tt',c.card.title||'Untitled card'));const snip=c.card.claim||c.card.aporta||'';if(snip)t.append(el('span','sn',snip));
 const k=el('td','c-cls');if(notes)k.textContent=NOTE_TYPES[recordType(c)]||'Note';else k.append(clsLabel(c.card.clase));
 const s=el('td','c-sec num',c.sections.length?c.sections.join(', '):'All');s.title=c.sections.length?c.sections.map(secLabel).join('\n'):'Across the journey';
 const r=el('td','c-n n',c.card.refs.filter(isPublicRef).length||'—');
 tr.append(t,k,s,r);clickable(tr,'source:'+c.source_card_id);return tr;}
function refRow(r){const tr=el('tr','row');tr.tabIndex=0;tr.dataset.record='ref:'+r.id;const v=r.variants[0]||{};const linked=linkedRecords(r,data.cards);
 const t=el('td','c-title');t.lang='es';t.append(el('span','cite',v.text||''));
 tr.append(t,el('td','c-cls num',r._doi?'DOI':'Link'),el('td','c-n n',linked.research.length||'—'),el('td','c-n n',linked.notes.length||'—'));clickable(tr,'ref:'+r.id);return tr;}
function head(cols){const h=$('#list-head');h.replaceChildren();const tr=el('tr');cols.forEach(([t,c])=>{const th=el('th',c||'',t);th.scope='col';tr.append(th);});h.append(tr);}
function results(){const L=list(),g=$('#grid');g.replaceChildren();g.setAttribute('aria-busy','false');
 if(state.cat==='cards')head([['Research card'],['Class'],['Section','num'],['Cited works','n']]);else head([['Cited work'],['Link'],['Research cards','n'],['Notes','n']]);
 const parts=[plural(L.length,state.cat==='cards'?'research card':'cited work',state.cat==='cards'?'research cards':'cited works')];
 if(state.cls!=='all'&&state.cat==='cards')parts.push(clsName(state.cls));parts.push(state.section==='all'?'all sections':secLabel(state.section));if(state.q)parts.push('matching “'+state.q+'”');
 $('#result').textContent='Showing '+parts.join(' · ');
 if(!L.length){const tr=el('tr'),td=el('td','empty');td.colSpan=4;td.textContent=state.q||state.cls!=='all'?'Nothing matches. Clear the search or choose another class.':'This section has no research cards of its own.';tr.append(td);g.append(tr);}
 else{const fr=document.createDocumentFragment();L.slice(0,state.limit).forEach(x=>fr.append(state.cat==='cards'?cardRow(x):refRow(x)));g.append(fr);}
 $('#more').hidden=L.length<=state.limit;markOpen();}
function notes(){const box=$('#note-types');box.replaceChildren();const all=[...data.notes,...data.unassigned];
 $('#notes-counts').textContent=plural(data.notes.length,'note','notes')+'. '+['author_note','design_note','device_note'].map(t=>NOTE_TYPES[t]+': '+data.notes.filter(c=>recordType(c)===t).length).join(' · ')+(data.unassigned.length?' · Needs review: '+data.unassigned.length:'')+'.';
 const types=[['all','All notes'],['author_note','Author'],['design_note','Design'],['device_note','Device']];if(data.unassigned.length)types.push(['unassigned','Needs review']);
 types.forEach(([id,label])=>{const b=el('button');b.type='button';b.setAttribute('aria-pressed',String(state.noteType===id));b.append(document.createTextNode(label),el('span','cnt',id==='all'?all.length:all.filter(c=>recordType(c)===id).length));b.addEventListener('click',()=>change({noteType:id}));box.append(b);});
 $('#nq').value=state.nq;const L=noteList();$('#notes-result').textContent='Showing '+plural(L.length,'note','notes');
 const g=$('#notes-grid');g.replaceChildren();$('#notes-more').hidden=L.length<=state.noteLimit;
 L.slice(0,state.noteLimit).forEach(c=>g.append(cardRow(c,true)));
 if(!L.length){const tr=el('tr'),td=el('td','empty','No notes match.');td.colSpan=4;tr.append(td);g.append(tr);}markOpen();}
function markOpen(){$$('.row').forEach(r=>r.classList.toggle('is-open',r.dataset.record===state.record));}
function render(){if(data&&state.record.startsWith('source:')){const c=data.cards.find(x=>x.source_card_id===state.record.slice(7));if(c&&!isResearch(c)&&state.tab!=='notes'){state.tab='notes';writeRoute();}}
 tabs();$$('[data-door]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.door===state.door)));if(!data)return;
 overview();notes();
 const pub=state.door==='albaview';$('#title').textContent=DOORS[state.door];
 $('#published').hidden=!pub;$('#unpublished').hidden=pub;$('#summary').hidden=!pub;
 if(pub){summary();sections();classes();results();}
 else{$('#bar').hidden=true;$('#unpublished').replaceChildren(el('p','empty',DOORS[state.door]+' is in preparation. Its sources will be published here when the door opens.'));}
 $('#q').value=state.q;$('#cat-cards').setAttribute('aria-pressed',String(state.cat==='cards'));$('#cat-refs').setAttribute('aria-pressed',String(state.cat==='refs'));
 document.title=({home:'Source archive',sources:DOORS[state.door]+' sources',notes:'Notes',glossary:'Glossary',reading:'How to read',updates:'Updates'})[state.tab]+' · Rarity Funnel';
 if(state.record)detail();else if($('#detail').open)$('#detail').close();}

/* glossary */
function glossary(){const box=$('#glossary');box.replaceChildren();const t=norm($('#gq').value).trim();
 const matches=data.glossary.filter(g=>!t||norm(g.term+' '+g.definition).includes(t));
 $('#glossary-count').textContent=t?'Showing '+matches.length+' of '+data.glossary.length+' terms':'Showing '+data.glossary.length+' terms';
 matches.forEach(g=>{const d=el('div');d.append(el('dt','',g.term),el('dd','',g.definition));
  const ids=arr(g.source_card_ids).filter(id=>data.cards.some(c=>c.source_card_id===id));
  if(ids.length){const r=el('dd','refs');r.lang='en';r.append(el('span','label-s','Used in'));ids.forEach(id=>{const c=data.cards.find(x=>x.source_card_id===id);const b=el('button','chip',(isResearch(c)?'':'Note · ')+c.card.title);b.lang='es';b.type='button';b.addEventListener('click',()=>openRecord('source:'+id,b));r.append(b);});d.append(r);}
  box.append(d);});
 if(!box.children.length)box.append(el('p','muted','No term matches.'));}

/* detail panel */
function sec(label,text){const s=el('section','d-sec');s.append(el('h3','',label));if(text!==undefined){const p=el('p','',text);p.lang='es';s.append(p);}return s;}
function refBlock(parent,v){const d=el('div','d-ref');const t=el('div','',v.text||'');t.lang='es';d.append(t);const L=doiOf(v.urls);
 if(L.length){const w=el('div','d-links');[...new Set(L)].forEach(u=>{const a=el('a','',u.replace(/^https?:\/\//,'')+' ↗');a.href=u;a.target='_blank';a.rel='noopener noreferrer';w.append(a);});d.append(w);}
 if(v.lim){const m=el('p','muted','Limit: '+v.lim);m.lang='es';d.append(m);}parent.append(d);}
function openRecord(id,from){lastFocus=from||document.activeElement;state.record=id;
 const c=id.startsWith('source:')?data.cards.find(x=>x.source_card_id===id.slice(7)):null;const tab=c&&!isResearch(c)?'notes':'sources';
 const switched=state.tab!==tab;state.tab=tab;writeRoute();if(switched)render();else{detail();markOpen();}}
function sequence(){if(state.tab==='notes')return noteList().map(c=>'source:'+c.source_card_id);
 if(state.cat==='cards')return list().map(c=>'source:'+c.source_card_id);return list().map(r=>'ref:'+r.id);}
function facts(rows){const m=el('dl','d-facts');rows.forEach(([k,v])=>{if(v===undefined||v===null||v==='')return;const dd=el('dd');if(v instanceof Node)dd.append(v);else dd.textContent=v;m.append(el('dt','',k),dd);});return m;}
function detail(){const [type,...rest]=state.record.split(':'),id=rest.join(':'),body=$('#d-body');body.replaceChildren();$('#d-status').textContent='';let ok=false;
 if(type==='source'){const c=data.cards.find(x=>x.source_card_id===id);if(c){ok=true;const k=c.card,research=isResearch(c);
  $('#d-crumb').textContent=research?'AlbaView · Research card':'AlbaView · Note';
  const h=el('h2','',k.title);h.id='d-title';h.lang='es';body.append(h);
  const pub=arr(k.refs).filter(isPublicRef);
  let clsNode=null;if(research){clsNode=el('span');clsNode.append(clsLabel(k.clase),document.createTextNode(' — '+clsDescription(k.clase)));}
  const when=el('span','',k.fecha||'');when.lang='es';
  body.append(facts([[research?'Class':'Type',research?clsNode:RECORD_TYPES[recordType(c)][0]+' — '+RECORD_TYPES[recordType(c)][1]],['Section',c.sections.length?c.sections.map(secLabel).join('; '):'Across the journey'],['Cited works',String(pub.length)],['Consulted',k.fecha?when:'']]));
  if(k.claim)body.append(sec('Claim in the experience',k.claim));
  if(k.aporta)body.append(sec(research?'What the cited works support':'Context',k.aporta));
  const seen=[k.claim,k.aporta,k.limites].map(x=>String(x||''));const extra=arr(k.paras).filter(p=>p&&!seen.some(x=>x.includes(p)));if(extra.length)body.append(sec('Further detail',extra.join('\n\n')));
  if(k.limites){const l=sec('Limits',k.limites);l.classList.add('d-limits');body.append(l);}
  if(pub.length){const r=sec('Cited works');pub.forEach(v=>refBlock(r,v));body.append(r);}
  body.append(el('p','note','Card text in its original language (Spanish). English version in preparation.'));}}
 else if(type==='ref'){const r=data.refs.find(x=>x.id===id);if(r){ok=true;$('#d-crumb').textContent='AlbaView · Cited work';
  const h=el('h2','','Cited work');h.id='d-title';body.append(h);
  const s=sec('Citation');r.variants.forEach(v=>refBlock(s,v));body.append(s);if(r.scope)body.append(sec('What was consulted',r.scope));
  const groups=linkedRecords(r,data.cards);[['Cited by research cards',groups.research],['Cited by notes',groups.notes],['Needs review',groups.unassigned]].forEach(([label,cards])=>{if(!cards.length)return;const w=el('section','d-sec');w.append(el('h3','',label));const L=el('div','d-links');cards.forEach(c=>{const b=el('button','chip',c.card.title);b.lang='es';b.type='button';b.addEventListener('click',()=>openRecord('source:'+c.source_card_id,b));L.append(b);});w.append(L);body.append(w);});
  body.append(el('p','note','The full text of the work is not copied here.'));}}
 if(!ok){if($('#detail').open)$('#detail').close();return;}
 const seq=sequence(),i=seq.indexOf(state.record);
 [['#d-prev',i-1],['#d-next',i+1]].forEach(([s,j])=>{const b=$(s);b.disabled=i<0||j<0||j>=seq.length;b.dataset.go=b.disabled?'':seq[j];});
 $('#d-pos').textContent=i<0?'':(i+1)+' of '+seq.length;
 const d=$('#detail');if(!d.open)d.showModal();$('#d-scroll').scrollTop=0;try{$('#d-close').focus({focusVisible:false});}catch{$('#d-close').focus();}}
function closeDetail(){if($('#detail').open)$('#detail').close();state.record='';writeRoute();markOpen();if(lastFocus?.isConnected)lastFocus.focus();}

/* load */
async function get(p){const r=await fetch(p+'?v=ui-v10-20261201',{cache:'no-cache'});if(!r.ok)throw new Error(p+' '+r.status);return r.json();}
async function load(){try{
 const paths=['catalog/source-cards.json','catalog/references.json','catalog/glossary.json',...Array.from({length:12},(_,i)=>'doors/albaview/sections/'+pad(i+1)+'/sources.json')];
 const [cards,refs,gl,...secs]=await Promise.all(paths.map(get));
 const cardsOut=cards.map(c=>({...c,card:{...c.card,refs:arr(c.card.refs)},sections:secs.filter(s=>Object.hasOwn(s.experience_cards||{},c.source_card_id)).map(s=>s.section.id.slice(1))}));
 cardsOut.forEach((c,i)=>{c._i=i;const k=c.card;c._s=norm([k.title,k.kind,k.claim,k.aporta,k.limites,k.fecha,...arr(k.paras),...k.refs.filter(isPublicRef).flatMap(r=>[r.text,...doiOf(r.urls)])].join(' '));});
 const refsOut=refs.map(r=>({id:r.reference_id,cards:arr(r.source_card_ids),variants:arr(r.citation_variants).filter(isPublicRef),scope:r.consulted_scope||''})).filter(r=>r.variants.length);
 refsOut.forEach(r=>{r._doi=r.variants.some(v=>doiOf(v.urls).some(u=>/doi\.org/.test(u)));r._s=norm(r.variants.flatMap(v=>[v.text,...doiOf(v.urls)]).join(' '));});
 data={cards:cardsOut,...partitionRecords(cardsOut),refs:refsOut,glossary:arr(gl).filter(g=>g.term&&g.definition).sort((a,b)=>norm(a.term).localeCompare(norm(b.term))),sections:secs.sort((a,b)=>a.section.id.localeCompare(b.section.id))};
 defs($('#class-defs'));defs($('#class-help'));glossary();render();
}catch(e){data=null;const g=$('#grid');g.setAttribute('aria-busy','false');const tr=el('tr'),td=el('td','empty');td.colSpan=4;
 td.append(document.createTextNode('The archive could not be loaded. Try again in a moment, or '));const a=el('a','link','browse the files on GitHub ↗');a.href=REPO;td.append(a);tr.append(td);g.replaceChildren(tr);}}

/* events */
$$('[data-tab]').forEach(b=>{b.addEventListener('click',()=>change({tab:b.dataset.tab}));
 b.addEventListener('keydown',e=>{let i=TABS.indexOf(b.dataset.tab);if(e.key==='ArrowRight')i=(i+1)%TABS.length;else if(e.key==='ArrowLeft')i=(i-1+TABS.length)%TABS.length;else return;e.preventDefault();change({tab:TABS[i]});$('#tab-'+TABS[i]).focus();});});
$$('[data-open-door]').forEach(b=>{const go=()=>{change({door:b.dataset.openDoor,section:'all',tab:'sources'});window.scrollTo(0,0);};b.addEventListener('click',go);b.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();go();}});});
$$('[data-door]').forEach(b=>b.addEventListener('click',()=>change({door:b.dataset.door,section:'all',tab:'sources'})));
$('#section-select').addEventListener('change',e=>change({section:e.target.value}));
$('#cat-cards').addEventListener('click',()=>change({cat:'cards'}));
$('#cat-refs').addEventListener('click',()=>change({cat:'refs',cls:'all'}));
$('#q').addEventListener('input',e=>change({q:e.target.value}));
$('#nq').addEventListener('input',e=>change({nq:e.target.value}));
$('#notes-more').addEventListener('click',()=>{state.noteLimit+=40;notes();});
$('#gq').addEventListener('input',()=>data&&glossary());
$('#more').addEventListener('click',()=>{state.limit+=40;results();});
$('#d-close').addEventListener('click',closeDetail);
$$('#d-prev,#d-next').forEach(b=>b.addEventListener('click',()=>{if(!b.dataset.go)return;state.record=b.dataset.go;writeRoute();detail();markOpen();}));
$('#detail').addEventListener('cancel',e=>{e.preventDefault();closeDetail();});
$('#detail').addEventListener('click',e=>{if(e.target===$('#detail'))closeDetail();});
$('#detail').addEventListener('keydown',e=>{if(e.target.matches('input,textarea'))return;if(e.key==='ArrowRight')$('#d-next').click();else if(e.key==='ArrowLeft')$('#d-prev').click();});
$('#d-copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(location.href);$('#d-status').textContent='Link copied';}catch{$('#d-status').textContent=location.href;}});
window.addEventListener('hashchange',()=>{readRoute();state.limit=40;state.noteLimit=40;render();});
readRoute();tabs();load();
})();
