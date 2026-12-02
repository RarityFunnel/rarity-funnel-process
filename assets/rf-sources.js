'use strict';
import {RECORD_TYPES, recordType, isResearch, partitionRecords, linkedRecords} from './catalog-model.mjs?v=ui-v08-20261201';
/* Rarity Funnel · Sources viewer (v08 reading room). Reads the archived JSON directly; no second catalog.
   Internal project documentation (citations marked internal, Drive/Docs links, row IDs, check lists) is never shown. */
(() => {
const REPO='https://github.com/RarityFunnel/rarity-funnel-process';
const DOORS={albaview:'AlbaView','lineage-moment':'LineageMoment','present-front':'PresentFront','sanity-portrait':'Sanity Portrait'};
const DOOR_N={albaview:1,'lineage-moment':2,'present-front':3,'sanity-portrait':4};
const TABS=['home','sources','notes','glossary','reading','updates'];
const ALIASES={explore:'sources',findings:'sources',checks:'sources',crosswalk:'sources',verification:'sources',methodology:'reading',history:'updates'};
const CLASSES=[['sabemos','Sabemos','Está medido.'],['inferimos','Inferimos','Se deduce de un modelo o de un cálculo.'],['no-sabemos','No sabemos','Es una pregunta abierta.']];
const UNCLASSIFIED=['unclassified','Sin clase','La ficha no tiene una clase registrada.'];
const ORDER={sabemos:0,inferimos:1,'no-sabemos':2,unclassified:3};
const state={door:'albaview',section:'all',tab:'home',cat:'cards',cls:'all',q:'',nq:'',noteType:'all',limit:30,noteLimit:30,record:''};
let data=null,lastFocus=null;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!==undefined)n.textContent=String(x);return n;};
const arr=v=>Array.isArray(v)?v:[];
const norm=v=>String(v??'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const pad=n=>String(n).padStart(2,'0');
function publicURL(v){try{const u=new URL(v);if(!['https:','http:'].includes(u.protocol))return null;if(/(^|\.)(google\.com|heptabase\.com|claude\.ai)$/.test(u.hostname))return null;return u.href;}catch{return null;}}
const isPublicRef=r=>!r.internal&&!/^Documentaci[oó]n del proyecto/i.test(r.text||'');
const doiOf=urls=>arr(urls).map(publicURL).filter(Boolean);
function mark(cls){const m=el('span','mk '+(cls||'none'));m.setAttribute('aria-hidden','true');return m;}
const clsInfo=c=>CLASSES.find(x=>x[0]===c)||UNCLASSIFIED;
const clsId=c=>clsInfo(c)[0];
const clsName=c=>clsInfo(c)[1];
const clsDescription=c=>clsInfo(c)[2];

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
function writeRoute(){if(state.tab==='home'&&!state.record){history.replaceState(null,'',location.pathname+location.search);return;}const p=new URLSearchParams({door:state.door,tab:state.tab});
 if(state.section!=='all')p.set('section',state.section);if(state.cat==='refs')p.set('catalog','references');
 if(state.cls!=='all')p.set('class',state.cls);if(state.q)p.set('q',state.q);if(state.record)p.set('record',state.record);
 if(state.nq)p.set('nq',state.nq);if(state.noteType!=='all')p.set('note-type',state.noteType);
 history.replaceState(null,'','#'+p);}
function change(v){Object.assign(state,v);state.limit=30;state.noteLimit=30;if(!Object.hasOwn(v,'record'))state.record='';writeRoute();render();}

/* data helpers */
const EN_FALLBACK={C03:'Towards the beginning'};
const secName=s=>s.title_en||EN_FALLBACK[s.id]||s.title;
const secTitle=id=>{if(id==='unassigned')return 'Across the journey';const s=data?.sections.find(x=>x.section.id==='C'+id);return s?secName(s.section):id;};
const inSection=c=>state.section==='all'||(state.section==='unassigned'?!c.sections.length:c.sections.includes(state.section));
const byClass=(a,b)=>ORDER[clsId(a.card.clase)]-ORDER[clsId(b.card.clase)];
const firstSec=c=>c.sections.length?Math.min(...c.sections.map(Number)):99;
const byJourney=(a,b)=>firstSec(a)-firstSec(b)||a._i-b._i;
function list(){const tokens=norm(state.q).trim().split(/\s+/).filter(Boolean);let L;
 if(state.cat==='cards')L=data.research.filter(c=>inSection(c)&&(state.cls==='all'||clsId(c.card.clase)===state.cls));
 else{const ids=new Set(data.cards.filter(inSection).map(c=>c.source_card_id));L=data.refs.filter(r=>state.section==='all'||r.cards.some(id=>ids.has(id)));}
 L=L.filter(x=>tokens.every(t=>x._s.includes(t)));return state.cat==='cards'?L.sort(byJourney):L;}
function noteList(){const tokens=norm(state.nq).trim().split(/\s+/).filter(Boolean);
 return [...data.notes,...data.unassigned].filter(inSection).filter(c=>(state.noteType==='all'||recordType(c)===state.noteType)&&tokens.every(t=>c._s.includes(t))).sort(byJourney);}

/* render: tabs */
function tabs(){TABS.forEach(n=>{const on=state.tab===n,b=$('#tab-'+n);b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;$('#panel-'+n).hidden=!on;});
 const slot=$('#panel-'+state.tab+' .journey-slot'),j=$('#journey');
 if(slot&&j.parentNode!==slot)slot.append(j);j.hidden=!slot;}

/* render: doors + journey stations */
function doors(){$$('[data-open-door]').forEach(b=>b.addEventListener('click',()=>{change({door:b.dataset.openDoor,section:'all',tab:'sources'});window.scrollTo(0,0);}));
$$('[data-goto]').forEach(b=>b.addEventListener('click',()=>{change({tab:b.dataset.goto});window.scrollTo(0,0);}));
$$('[data-door]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.door===state.door)));}
function journey(){const box=$('#stations'),cur=$('#station-current');box.replaceChildren();cur.replaceChildren();
 const pub=state.door==='albaview';$('#journey-body').hidden=!pub;if(!pub)return;
 const notes=state.tab==='notes',pool=notes?[...data.notes,...data.unassigned]:data.research;
 const items=data.sections.map(s=>{const id=s.section.id.slice(1);return{id,t:secName(s.section),cards:pool.filter(c=>c.sections.includes(id))};});
 const un=pool.filter(c=>!c.sections.length);if(un.length)items.push({id:'unassigned',t:'Across the journey',cards:un});
 items.forEach(s=>{const b=el('button','station');b.type='button';const on=s.id===state.section;b.setAttribute('aria-pressed',String(on));
  const unit=notes?(s.cards.length===1?'note':'notes'):(s.cards.length===1?'research card':'research cards');
  b.setAttribute('aria-label',(s.id==='unassigned'?'':'Section '+s.id+', ')+s.t+': '+s.cards.length+' '+unit);b.title=s.t;
  const st=el('span','stack');st.setAttribute('aria-hidden','true');
  [...s.cards].sort(byClass).forEach((c,i)=>{const d=el('i','d '+(notes?'nt':clsId(c.card.clase)));d.style.gridRow=String(10-i%10);d.style.gridColumn=String(1+Math.floor(i/10));st.append(d);});
  b.append(st,el('span','tick'),el('span','sn',s.id==='unassigned'?'··':s.id));
  b.addEventListener('click',()=>change({section:on?'all':s.id,tab:notes?'notes':'sources'}));box.append(b);});
 if(state.section==='all'){cur.append(el('span','muted','All twelve sections. Select a station to follow one part of the journey.'));}
 else{const s=items.find(x=>x.id===state.section),n=s?s.cards.length:0;
  const t=el('span','cur-t');if(state.section!=='unassigned')t.append(el('b','',state.section));t.append(document.createTextNode(secTitle(state.section)));
  const clear=el('button','btn ghost sm','All sections');clear.type='button';clear.addEventListener('click',()=>change({section:'all'}));
  cur.append(t,el('span','num',n+' '+(notes?(n===1?'note':'notes'):(n===1?'research card':'research cards'))),clear);}}

/* render: certainty field (hero) */
function certainty(){const box=$('#certainty');box.replaceChildren();
 const all=data.research,pool=all.filter(inSection);
 const n=Object.fromEntries(CLASSES.map(c=>[c[0],pool.filter(x=>x.card.clase===c[0]).length]));
 const tot=CLASSES.reduce((a,c)=>a+n[c[0]],0);box.hidden=!tot;if(!tot)return;
 const grid=el('div','field');grid.setAttribute('role','group');grid.setAttribute('aria-label','Research cards by certainty class. Select a class to filter.');
 CLASSES.forEach(([id,name,description])=>{const b=el('button','cls-col');b.type='button';b.id='distribution-'+id;
  const on=state.cat==='cards'&&state.cls===id;b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-controls','grid');
  b.setAttribute('aria-label',name+': '+n[id]+' of '+tot+'. '+description);
  const head=el('span','cls-head');head.append(el('span','big',n[id]));
  const nm=el('span','cls-name');nm.lang='es';nm.append(mark(id),document.createTextNode(name));head.append(nm);
  const d=el('span','cls-desc',description);d.lang='es';
  const dots=el('span','dots');dots.setAttribute('aria-hidden','true');
  all.filter(x=>x.card.clase===id).forEach(x=>dots.append(el('i','d '+id+(inSection(x)?'':' off'))));
  b.append(head,d,dots);
  b.addEventListener('click',()=>{change({cls:on?'all':id,cat:'cards'});$('#distribution-'+id)?.focus({preventScroll:true});});
  grid.append(b);});
 box.append(grid);
 const open=n.inferimos+n['no-sabemos'];
 const sum=el('p','field-sum');sum.append(el('b','',open),document.createTextNode(' of '+tot+' research cards'+(state.section==='all'?'':' in this section')+' are inferred or remain open; '),el('b','',n.sabemos),document.createTextNode(' are measured.'));
 box.append(sum);
 const un=pool.length-tot;if(un)box.append(el('p','note',un+' research cards have no recorded class.'));}

/* render: overview */
function home(){const all=data.research,box=$('#home-field');box.replaceChildren();
 CLASSES.forEach(([id])=>all.filter(x=>x.card.clase===id).forEach(()=>box.append(el('i','d '+id))));
 const c=$('#home-cert');c.replaceChildren();CLASSES.forEach(([id,name])=>{const s=el('span');s.lang='es';s.append(mark(id),el('b','',all.filter(x=>x.card.clase===id).length),document.createTextNode(' '+name));c.append(s);});
 $('#home-stats').textContent=all.length+' research cards · '+data.refs.length+' reference records · '+data.sections.length+' sections';}

/* render: class + catalog controls */
function classes(){const box=$('#classes');box.replaceChildren();const pool=data.research.filter(inSection);
 const choices=[...CLASSES];if(pool.some(c=>!CLASSES.some(k=>k[0]===c.card.clase)))choices.push(UNCLASSIFIED);
 [['all','All','All research cards']].concat(choices).forEach(([id,label,description])=>{const b=el('button');b.type='button';
  b.setAttribute('aria-pressed',String(state.cls===id));b.title=description;if(id!=='all'){b.lang='es';b.append(mark(id==='unclassified'?'':id));}
  b.append(document.createTextNode(label));b.append(el('span','cnt',id==='all'?pool.length:pool.filter(x=>clsId(x.card.clase)===id).length));
  b.addEventListener('click',()=>change({cls:id}));box.append(b);});
 box.hidden=state.cat!=='cards';}

/* rows */
function sectionTag(c){return c.sections.length?c.sections.join(' · '):'··';}
function cardRow(c){const b=el('button','row');b.type='button';b.dataset.record='source:'+c.source_card_id;
 const research=isResearch(c),info=RECORD_TYPES[recordType(c)];
 const lead=el('span','r-lead');lead.append(research?mark(c.card.clase):el('span','mk nt')),lead.append(el('span','r-sec',sectionTag(c)));
 const body=el('span','r-body');body.append(el('span','r-title',c.card.title||'Source card'));
 const snip=c.card.claim||c.card.aporta||'';if(snip)body.append(el('span','r-snip',snip));
 const meta=el('span','r-meta');const k=el('span','',research?clsName(c.card.clase):info[0]);k.lang=research?'es':'en';meta.append(k);
 if(c.sections.length===1)meta.append(el('span','',secTitle(c.sections[0])));else if(!c.sections.length)meta.append(el('span','','Across the journey'));
 body.append(meta);
 const n=c.card.refs.filter(isPublicRef).length;const tail=el('span','r-tail');tail.append(el('span','num',n?n+(n===1?' ref':' refs'):'—'),el('span','arr','→'));
 b.append(lead,body,tail);b.addEventListener('click',()=>openRecord('source:'+c.source_card_id,b));return b;}
function refRow(r){const b=el('button','row ref');b.type='button';b.dataset.record='ref:'+r.id;const v=r.variants[0]||{};
 const linked=linkedRecords(r,data.cards),ctx=[];if(linked.research.length)ctx.push(linked.research.length+(linked.research.length===1?' research card':' research cards'));if(linked.notes.length)ctx.push(linked.notes.length+(linked.notes.length===1?' note':' notes'));
 const lead=el('span','r-lead');lead.append(el('span','r-sec',r._doi?'DOI':'URL'));
 const body=el('span','r-body');body.append(el('span','r-cite',v.text||''));const meta=el('span','r-meta');meta.append(el('span','',ctx.length?'Cited in '+ctx.join(' · '):'Editorial reading'));body.append(meta);
 const tail=el('span','r-tail');tail.append(el('span','arr','→'));b.append(lead,body,tail);
 b.addEventListener('click',()=>openRecord('ref:'+r.id,b));return b;}
function results(){const L=list(),g=$('#grid');g.replaceChildren();g.setAttribute('aria-busy','false');
 const what=state.cat==='cards'?(L.length===1?'research card':'research cards'):(L.length===1?'reference record':'reference records');
 const parts=[L.length+' '+what];if(state.cls!=='all')parts.push(clsName(state.cls));if(state.section!=='all')parts.push(secTitle(state.section));
 $('#result').textContent=parts.join(' · ');
 if(!L.length){const e=el('div','empty');e.append(el('h2','',state.q||state.cls!=='all'?'Nothing matches':'No research cards in this section yet'),el('p','',state.q||state.cls!=='all'?'Try another word or clear the filters. Author and design notes have their own tab.':'This part of the journey has no research card of its own. See the other sections, or Notes.'));g.append(e);}
 else{const fr=document.createDocumentFragment();L.slice(0,state.limit).forEach(x=>fr.append(state.cat==='cards'?cardRow(x):refRow(x)));g.append(fr);}
 $('#more').hidden=L.length<=state.limit;markOpen();}
function counts(){const c=$('#counts');c.replaceChildren();
 [[data.research.length,'research cards'],[data.refs.length,'reference records'],[data.sections.length,'sections']].forEach(([n,t])=>{const s=el('span','stat');s.append(el('b','',n),el('span','',t));c.append(s);});
 $('#door-count').textContent=data.research.length;}
function notes(){const pool=[...data.notes,...data.unassigned].filter(inSection),box=$('#note-types');box.replaceChildren();const pub=state.door==='albaview';
 $('#notes-counts').hidden=!pub;$('#notes-controls').hidden=!pub;
 $('#notes-counts').replaceChildren();[[data.notes.length,'notes'],[data.notes.filter(c=>recordType(c)==='author_note').length,'author'],[data.notes.filter(c=>recordType(c)==='design_note').length,'design'],[data.notes.filter(c=>recordType(c)==='device_note').length,'device']].forEach(([n,t])=>{const s=el('span','stat');s.append(el('b','',n),el('span','',t));$('#notes-counts').append(s);});
 const types=[['all','All notes'],['author_note','Author'],['design_note','Design'],['device_note','Device']];if(data.unassigned.length)types.push(['unassigned','Needs review']);
 types.forEach(([id,label])=>{const b=el('button');b.type='button';b.setAttribute('aria-pressed',String(state.noteType===id));b.append(document.createTextNode(label),el('span','cnt',id==='all'?pool.length:pool.filter(c=>recordType(c)===id).length));b.addEventListener('click',()=>change({noteType:id}));box.append(b);});
 $('#nq').value=state.nq;const L=noteList();
 $('#notes-result').textContent=pub?L.length+(L.length===1?' note':' notes')+(state.section==='all'?'':' · '+secTitle(state.section)):'No notes published for this door.';
 const g=$('#notes-grid');g.replaceChildren();$('#notes-more').hidden=!pub||L.length<=state.noteLimit;if(!pub)return;
 L.slice(0,state.noteLimit).forEach(c=>g.append(cardRow(c)));if(!L.length)g.append(el('p','empty','No notes match these filters.'));markOpen();}
function markOpen(){$$('.row').forEach(r=>r.classList.toggle('is-open',r.dataset.record===state.record));}
function render(){if(data&&state.record.startsWith('source:')){const c=data.cards.find(x=>x.source_card_id===state.record.slice(7));if(c&&!isResearch(c)&&state.tab!=='notes'){state.tab='notes';writeRoute();}}
 tabs();doors();if(!data)return;
 journey();classes();certainty();notes();home();
 const pub=state.door==='albaview';
 $('#kicker').textContent='Door '+DOOR_N[state.door]+' of 4';
 $('#title').textContent=DOORS[state.door];
 $('#lede').textContent=!pub?'In preparation.':'The sources behind the journey: what each one supports, and where its limits are.';
 $('#counts').hidden=!pub;$('#published').hidden=!pub;$('#unpublished').hidden=pub;$('#certainty').hidden=!pub||$('#certainty').hidden;
 if(!pub){const e=el('div','empty');e.append(el('h2','',DOORS[state.door]+' is in preparation'),el('p','','Its sources will be published here when the door opens.'));$('#unpublished').replaceChildren(e);}
 else results();
 $('#q').value=state.q;$('#cat-cards').setAttribute('aria-pressed',String(state.cat==='cards'));$('#cat-refs').setAttribute('aria-pressed',String(state.cat==='refs'));
 document.title=state.tab==='home'?'Rarity Funnel · Sources':(state.tab==='sources'?DOORS[state.door]+' · ':'')+'Sources · Rarity Funnel';
 if(state.record)detail();else if($('#detail').open)$('#detail').close();}

/* glossary and reading */
function glossary(){const box=$('#glossary');box.replaceChildren();const t=norm($('#gq').value).trim();
 const matches=data.glossary.filter(g=>!t||norm(g.term+' '+g.definition).includes(t));
 $('#glossary-count').textContent=t?matches.length+' de '+data.glossary.length+' términos':data.glossary.length+' términos';
 let letter='';
 matches.forEach(g=>{const L=norm(g.term).charAt(0).toUpperCase();if(!t&&L!==letter){letter=L;box.append(el('p','g-letter',L));}
  const d=el('div');d.append(el('dt','',g.term),el('dd','',g.definition));
  const ids=arr(g.source_card_ids).filter(id=>data.cards.some(c=>c.source_card_id===id));
  if(ids.length){const r=el('dd','refs');ids.forEach(id=>{const c=data.cards.find(x=>x.source_card_id===id);const b=el('button','chip',(isResearch(c)?'':'Note · ')+c.card.title);b.type='button';b.addEventListener('click',()=>openRecord('source:'+id,b));r.append(b);});d.append(r);}
  box.append(d);});
 if(!box.children.length)box.append(el('p','muted','No term matches.'));}
function classHelp(){const u=$('#class-help');u.replaceChildren();CLASSES.forEach(([id,n,d])=>{const li=el('li');li.append(mark(id));const s=el('span');s.lang='es';s.append(el('b','',n),document.createTextNode(' · '+d));li.append(s);u.append(li);});}

/* detail drawer */
function sec(label,text){const s=el('section','d-sec');s.append(el('span','label',label));if(text!==undefined)s.append(el('p','',text));return s;}
function refBlock(parent,v){const d=el('div','d-ref');d.append(el('div','',v.text||''));const L=doiOf(v.urls);
 if(L.length){const w=el('div','d-links');[...new Set(L)].forEach(u=>{const a=el('a','',u.replace(/^https?:\/\//,'')+' ↗');a.href=u;a.target='_blank';a.rel='noopener noreferrer';w.append(a);});d.append(w);}
 if(v.lim)d.append(el('p','muted','Limit: '+v.lim));parent.append(d);}
function openRecord(id,from){lastFocus=from||document.activeElement;state.record=id;
 const c=id.startsWith('source:')?data.cards.find(x=>x.source_card_id===id.slice(7)):null;const tab=c&&!isResearch(c)?'notes':'sources';
 const switched=state.tab!==tab;state.tab=tab;writeRoute();if(switched)render();else{detail();markOpen();}}
function sequence(){if(state.tab==='notes')return noteList().map(c=>'source:'+c.source_card_id);
 if(state.cat==='cards')return list().map(c=>'source:'+c.source_card_id);return list().map(r=>'ref:'+r.id);}
function detail(){const [type,...rest]=state.record.split(':'),id=rest.join(':'),body=$('#d-body');body.replaceChildren();$('#d-status').textContent='';let ok=false;
 if(type==='source'){const c=data.cards.find(x=>x.source_card_id===id);if(c){ok=true;const k=c.card,research=isResearch(c);
  const kick=el('p','d-kick');const s=el('span');s.lang=research?'es':'en';if(research)s.append(mark(k.clase));s.append(document.createTextNode(research?clsName(k.clase):RECORD_TYPES[recordType(c)][0]));kick.append(s);
  kick.append(el('span','',c.sections.length?c.sections.map(x=>x+' · '+secTitle(x)).join(', '):'Across the journey'));body.append(kick);
  const h=el('h2','',k.title);h.id='d-title';body.append(h);
  body.append(el('p','d-classline',research?clsDescription(k.clase):RECORD_TYPES[recordType(c)][1]));if(research)body.lastChild.lang='es';
  if(k.claim)body.append(sec('What the journey says',k.claim));
  if(k.aporta)body.append(sec(research?'What the sources contribute':'Context of this note',k.aporta));
  const seen=[k.claim,k.aporta,k.limites].map(x=>String(x||''));const extra=arr(k.paras).filter(p=>p&&!seen.some(x=>x.includes(p)));if(extra.length)body.append(sec('In more detail',extra.join('\n\n')));
  if(k.limites){const l=sec('Limits',k.limites);l.classList.add('d-limits');body.append(l);}
  const pub=arr(k.refs).filter(isPublicRef);if(pub.length){const r=sec('References · '+pub.length);pub.forEach(v=>refBlock(r,v));body.append(r);}
  if(k.fecha||k.kind){const m=el('dl','d-facts');if(k.kind){m.append(el('dt','','Kind'),el('dd','',k.kind));}if(k.fecha){m.append(el('dt','','Consulted'),el('dd','',k.fecha));}body.append(m);}
  body.append(el('p','note','Card texts are in their original language (Spanish).'));}}
 else if(type==='ref'){const r=data.refs.find(x=>x.id===id);if(r){ok=true;body.append(el('p','d-kick','Reference record'));
  const h=el('h2','','Reference');h.id='d-title';h.className='sr';body.append(h);
  const s=sec('Citation');r.variants.forEach(v=>refBlock(s,v));body.append(s);if(r.scope)body.append(sec('What was consulted',r.scope));
  const groups=linkedRecords(r,data.cards);[['Research cards',groups.research],['Notes',groups.notes],['Needs review',groups.unassigned]].forEach(([label,cards])=>{if(!cards.length)return;const w=sec(label),L=el('div','d-links');cards.forEach(c=>{const b=el('button','chip',c.card.title);b.type='button';b.addEventListener('click',()=>openRecord('source:'+c.source_card_id,b));L.append(b);});w.append(L);body.append(w);});
  body.append(el('p','note','The full text of the work is not copied here.'));}}
 if(!ok){if($('#detail').open)$('#detail').close();return;}
 const seq=sequence(),i=seq.indexOf(state.record);
 [['#d-prev',i-1],['#d-next',i+1]].forEach(([s,j])=>{const b=$(s);b.disabled=i<0||j<0||j>=seq.length;b.dataset.go=b.disabled?'':seq[j];});
 $('#d-pos').textContent=i<0?'':(i+1)+' / '+seq.length;
 const d=$('#detail');if(!d.open)d.showModal();$('#d-scroll').scrollTop=0;try{$('#d-close').focus({focusVisible:false});}catch{$('#d-close').focus();}}
function closeDetail(){if($('#detail').open)$('#detail').close();state.record='';writeRoute();markOpen();if(lastFocus?.isConnected)lastFocus.focus();}

/* load */
async function get(p){const r=await fetch(p+'?v=ui-v08-20261201',{cache:'no-cache'});if(!r.ok)throw new Error(p+' '+r.status);return r.json();}
async function load(){try{
 const paths=['catalog/source-cards.json','catalog/references.json','catalog/glossary.json',...Array.from({length:12},(_,i)=>'doors/albaview/sections/'+pad(i+1)+'/sources.json')];
 const [cards,refs,gl,...secs]=await Promise.all(paths.map(get));
 const cardsOut=cards.map(c=>({...c,card:{...c.card,refs:arr(c.card.refs)},sections:secs.filter(s=>Object.hasOwn(s.experience_cards||{},c.source_card_id)).map(s=>s.section.id.slice(1))}));
 cardsOut.forEach((c,i)=>{c._i=i;const k=c.card;c._s=norm([k.title,k.kind,k.claim,k.aporta,k.limites,k.fecha,...arr(k.paras),...k.refs.filter(isPublicRef).flatMap(r=>[r.text,...doiOf(r.urls)])].join(' '));});
 const refsOut=refs.map(r=>({id:r.reference_id,cards:arr(r.source_card_ids),variants:arr(r.citation_variants).filter(isPublicRef),scope:r.consulted_scope||''})).filter(r=>r.variants.length);
 refsOut.forEach(r=>{r._doi=r.variants.some(v=>doiOf(v.urls).some(u=>/doi\.org/.test(u)));r._s=norm(r.variants.flatMap(v=>[v.text,...doiOf(v.urls)]).join(' '));});
 data={cards:cardsOut,...partitionRecords(cardsOut),refs:refsOut,glossary:arr(gl).filter(g=>g.term&&g.definition).sort((a,b)=>norm(a.term).localeCompare(norm(b.term))),sections:secs.sort((a,b)=>a.section.id.localeCompare(b.section.id))};
 counts();classHelp();glossary();render();
}catch(e){data=null;const g=$('#grid');g.setAttribute('aria-busy','false');const box=el('div','empty');
 box.append(el('h2','','The archive could not be loaded'),el('p','','Try again in a moment, or browse the files on GitHub.'));
 const a=el('a','link','Open on GitHub ↗');a.href=REPO;box.append(a);g.replaceChildren(box);$('#stations').replaceChildren(el('p','muted','Unavailable.'));}}

/* events */
$$('[data-tab]').forEach(b=>{b.addEventListener('click',()=>change({tab:b.dataset.tab}));
 b.addEventListener('keydown',e=>{let i=TABS.indexOf(b.dataset.tab);if(e.key==='ArrowRight')i=(i+1)%TABS.length;else if(e.key==='ArrowLeft')i=(i-1+TABS.length)%TABS.length;else return;e.preventDefault();change({tab:TABS[i]});$('#tab-'+TABS[i]).focus();});});
$$('[data-door]').forEach(b=>b.addEventListener('click',()=>change({door:b.dataset.door,section:'all',tab:'sources'})));
$('#cat-cards').addEventListener('click',()=>change({cat:'cards'}));
$('#cat-refs').addEventListener('click',()=>change({cat:'refs',cls:'all'}));
$('#q').addEventListener('input',e=>change({q:e.target.value}));
$('#nq').addEventListener('input',e=>change({nq:e.target.value}));
$('#notes-more').addEventListener('click',()=>{state.noteLimit+=30;notes();});
$('#gq').addEventListener('input',()=>data&&glossary());
$('#more').addEventListener('click',()=>{state.limit+=30;results();});
$('#d-close').addEventListener('click',closeDetail);
$$('#d-prev,#d-next').forEach(b=>b.addEventListener('click',()=>{if(!b.dataset.go)return;state.record=b.dataset.go;writeRoute();detail();markOpen();}));
$('#detail').addEventListener('cancel',e=>{e.preventDefault();closeDetail();});
$('#detail').addEventListener('click',e=>{if(e.target===$('#detail'))closeDetail();});
$('#detail').addEventListener('keydown',e=>{if(e.target.matches('input,textarea'))return;if(e.key==='ArrowRight'||e.key==='j')$('#d-next').click();else if(e.key==='ArrowLeft'||e.key==='k')$('#d-prev').click();});
$('#d-copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(location.href);$('#d-status').textContent='Link copied';}catch{$('#d-status').textContent=location.href;}});
window.addEventListener('hashchange',()=>{readRoute();state.limit=30;state.noteLimit=30;render();});
readRoute();tabs();load();
})();
