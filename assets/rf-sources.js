'use strict';
import {RECORD_TYPES, recordType, isResearch, partitionRecords, linkedRecords} from './catalog-model.mjs?v=ui-v07-20261201';
/* Rarity Funnel · Sources viewer. Reads the archived JSON directly; no second catalog.
   Internal project documentation (citations marked internal, Drive/Docs links, row IDs, check lists) is never shown. */
(() => {
const REPO='https://github.com/RarityFunnel/rarity-funnel-process';
const DOORS={albaview:'AlbaView','lineage-moment':'LineageMoment','present-front':'PresentFront','sanity-portrait':'Sanity Portrait'};
const TABS=['sources','notes','glossary','reading','updates'];
const ALIASES={explore:'sources',findings:'sources',checks:'sources',crosswalk:'sources',verification:'sources',methodology:'reading',history:'updates'};
const CLASSES=[['sabemos','Sabemos','Está medido.'],['inferimos','Inferimos','Se deduce de un modelo o de un cálculo.'],['no-sabemos','No sabemos','Es una pregunta abierta.']];
const UNCLASSIFIED=['unclassified','Sin clase','La ficha no tiene una clase registrada.'];
const state={door:'albaview',section:'all',tab:'sources',cat:'cards',cls:'all',q:'',nq:'',noteType:'all',limit:24,noteLimit:24,record:''};
let data=null,lastFocus=null;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!==undefined)n.textContent=String(x);return n;};
const arr=v=>Array.isArray(v)?v:[];
const norm=v=>String(v??'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
function publicURL(v){try{const u=new URL(v);if(!['https:','http:'].includes(u.protocol))return null;if(/(^|\.)(google\.com|heptabase\.com|claude\.ai)$/.test(u.hostname))return null;return u.href;}catch{return null;}}
const isPublicRef=r=>!r.internal&&!/^Documentaci[oó]n del proyecto/i.test(r.text||'');
const doiOf=urls=>arr(urls).map(publicURL).filter(Boolean);
function mark(cls){const m=el('span','mk '+(cls||'none'));m.setAttribute('aria-hidden','true');return m;}
const clsInfo=c=>CLASSES.find(x=>x[0]===c)||UNCLASSIFIED;
const clsName=c=>clsInfo(c)[1];
const clsDescription=c=>clsInfo(c)[2];
/* theme */
function setTheme(t,save){document.documentElement.dataset.theme=t;const light=t==='light';$('#theme-label').textContent=light?'Dark':'Light';$('#theme').setAttribute('aria-pressed',String(light));$('#theme').setAttribute('aria-label',light?'Switch to dark background':'Switch to light background');if(save){try{localStorage.setItem('rf-sources-theme',t);}catch{}}}
$('#theme').addEventListener('click',()=>setTheme(document.documentElement.dataset.theme==='light'?'dark':'light',true));
setTheme(document.documentElement.dataset.theme==='light'?'light':'dark',false);
/* route */
function readRoute(){const p=new URLSearchParams(location.hash.slice(1));
 state.door=Object.hasOwn(DOORS,p.get('door'))?p.get('door'):'albaview';
 state.section=/^(0[1-9]|1[0-2]|unassigned)$/.test(p.get('section')||'')?p.get('section'):'all';
 const t=ALIASES[p.get('tab')]||p.get('tab');state.tab=TABS.includes(t)?t:'sources';
 state.cat=p.get('catalog')==='references'?'refs':'cards';
 state.cls=[...CLASSES,UNCLASSIFIED].some(c=>c[0]===p.get('class'))?p.get('class'):'all';
 state.q=(p.get('q')||'').slice(0,200);
 state.nq=(p.get('nq')||'').slice(0,200);state.noteType=Object.hasOwn(RECORD_TYPES,p.get('note-type'))&&p.get('note-type')!=='research_card'?p.get('note-type'):'all';
 let r=p.get('record')||p.get('sid')||'';if(r&&!r.includes(':'))r='source:'+r;state.record=r;}
function writeRoute(){const p=new URLSearchParams({door:state.door,tab:state.tab});
 if(state.section!=='all')p.set('section',state.section);if(state.cat==='refs')p.set('catalog','references');
 if(state.cls!=='all')p.set('class',state.cls);if(state.q)p.set('q',state.q);if(state.record)p.set('record',state.record);
 if(state.nq)p.set('nq',state.nq);if(state.noteType!=='all')p.set('note-type',state.noteType);
 history.replaceState(null,'','#'+p);}
function change(v){Object.assign(state,v);state.limit=24;state.noteLimit=24;if(!Object.hasOwn(v,'record'))state.record='';writeRoute();render();}
/* data helpers */
const EN_FALLBACK={C03:'Towards the beginning'};
const secName=s=>s.title_en||EN_FALLBACK[s.id]||s.title;
const secTitle=id=>{const s=data?.sections.find(x=>x.section.id==='C'+id);return s?secName(s.section):id;};
const inSection=c=>state.section==='all'||(state.section==='unassigned'?!c.sections.length:c.sections.includes(state.section));
function list(){const tokens=norm(state.q).trim().split(/\s+/).filter(Boolean);
 let L;if(state.cat==='cards'){L=data.research.filter(c=>inSection(c)&&(state.cls==='all'||clsInfo(c.card.clase)[0]===state.cls));}
 else{const ids=new Set(data.cards.filter(inSection).map(c=>c.source_card_id));L=data.refs.filter(r=>state.section==='all'||r.cards.some(id=>ids.has(id)));}
 return L.filter(x=>tokens.every(t=>x._s.includes(t)));}
/* render */
function tabs(){TABS.forEach(n=>{const on=state.tab===n,b=$('#tab-'+n);b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;$('#panel-'+n).hidden=!on;});}
function sections(){const box=$('#sections');box.replaceChildren();
 if(state.door!=='albaview'){box.append(el('p','muted','Not published yet.'));return;}
 const pool=state.tab==='notes'?[...data.notes,...data.unassigned]:data.research;
 const items=[{id:'all',t:'All sections',n:pool.length},...data.sections.map(s=>{const id=s.section.id.slice(1);return{id,t:secName(s.section),n:pool.filter(c=>c.sections.includes(id)).length};})];
 const un=pool.filter(c=>!c.sections.length).length;if(un)items.push({id:'unassigned',t:'Across the journey',n:un});
 items.forEach(s=>{const b=el('button');b.type='button';b.setAttribute('aria-pressed',String(s.id===state.section));
  const l=el('span');if(/^\d\d$/.test(s.id))l.append(el('b','',s.id));l.append(document.createTextNode(s.t));
  b.append(l,el('span','cnt',s.n));b.title=s.n+(state.tab==='notes'?' notes':' research cards');b.addEventListener('click',()=>change({section:s.id,tab:state.tab==='notes'?'notes':'sources'}));box.append(b);});}
function certainty(){const box=$('#certainty');box.replaceChildren();const pool=data.research.filter(inSection);
 const n=Object.fromEntries(CLASSES.map(c=>[c[0],pool.filter(x=>x.card.clase===c[0]).length]));const tot=CLASSES.reduce((a,c)=>a+n[c[0]],0);
 box.hidden=!tot;if(!tot)return;
 box.append(el('p','label','Research-card distribution'));
 const line=el('p','cert-line');CLASSES.forEach(([id,name])=>{const s=el('span','cert-item');s.lang='es';s.append(mark(id),el('b','',n[id]),document.createTextNode(' '+name));line.append(s);});
 box.append(line);
 const bar=el('div','cert-bar');bar.setAttribute('role','group');bar.setAttribute('aria-label','Filter research cards by class');
 CLASSES.forEach(([id,name,description])=>{if(!n[id])return;const segment=el('button','cert-segment');segment.type='button';segment.id='distribution-'+id;segment.lang='es';segment.style.flexGrow=n[id];
  segment.setAttribute('aria-label',name+': '+n[id]+' / '+tot+' · '+description);segment.setAttribute('aria-pressed',String(state.cat==='cards'&&state.cls===id));segment.setAttribute('aria-controls','grid');segment.title=name+' · '+description;
  const fill=el('span','seg-'+id);fill.setAttribute('aria-hidden','true');segment.append(fill);
  segment.addEventListener('click',()=>{const next=state.cat==='cards'&&state.cls===id?'all':id;change({cls:next,cat:'cards'});$('#distribution-'+id)?.focus({preventScroll:true});});bar.append(segment);});box.append(bar);
 box.append(el('p','cert-action','Select a segment to filter; select it again to show all classes.'));
 const un=pool.length-tot;
 box.append(el('p','cert-note','Distribution of '+tot+' classified research cards'+(state.section==='all'?'':' in this section')+'. Notes are excluded.'+(un?' '+un+' research cards have no recorded class.':'')));}

function classes(){const box=$('#classes');box.replaceChildren();const pool=data.research.filter(inSection);
 const choices=[...CLASSES];if(pool.some(c=>!CLASSES.some(k=>k[0]===c.card.clase)))choices.push(UNCLASSIFIED);
 [['all','All','All research cards']].concat(choices).forEach(([id,label,description])=>{const b=el('button');b.type='button';b.setAttribute('aria-pressed',String(state.cls===id));b.title=description;if(id!=='all')b.lang='es';
  if(id!=='all')b.append(mark(id==='unclassified'?'':id));b.append(document.createTextNode(label));b.append(el('span','cnt',id==='all'?pool.length:pool.filter(x=>clsInfo(x.card.clase)[0]===id).length));b.disabled=state.cat!=='cards';b.addEventListener('click',()=>change({cls:id}));box.append(b);});
 box.hidden=state.cat!=='cards';}
function cardView(c){const b=el('button','card');b.type='button';
 const research=isResearch(c),info=RECORD_TYPES[recordType(c)];
 const k=el('div','k');k.lang=research?'es':'en';if(research)k.append(mark(c.card.clase));k.append(el('span','',research?clsName(c.card.clase):info[0]));
 const description=el('p','class-description',research?clsDescription(c.card.clase):info[1]);description.lang=research?'es':'en';
 b.append(k,description,el('h2','',c.card.title||'Source card'),el('p','',c.card.claim||c.card.aporta||''));
 const n=c.card.refs.filter(isPublicRef).length;
 const f=el('div','f');f.append(el('span','',c.sections.length?c.sections.map(s=>s+' · '+secTitle(s)).join(', '):'Across the journey'),el('span','',n?n+(n===1?' reference':' references'):''));b.append(f);
 b.addEventListener('click',()=>openRecord('source:'+c.source_card_id,b));return b;}
function refView(r){const b=el('button','card ref-card');b.type='button';const v=r.variants[0]||{};
 const linked=linkedRecords(r,data.cards);const context=[];if(linked.research.length)context.push(linked.research.length+' research cards');if(linked.notes.length)context.push(linked.notes.length+' notes');
 const k=el('div','k');k.append(el('span','',context.length?'Cited in '+context.join(' · '):'Editorial reading'));
 b.append(k,el('p','',v.text||''));const f=el('div','f');f.append(el('span','',r._doi?'DOI':'Link'),el('span','',''));b.append(f);
 b.addEventListener('click',()=>openRecord('ref:'+r.id,b));return b;}
function results(){const L=list(),g=$('#grid');g.replaceChildren();g.setAttribute('aria-busy','false');
 const what=state.cat==='cards'?(L.length===1?'research card':'research cards'):(L.length===1?'external reference record':'external reference records');
 $('#result').textContent=L.length+' '+what+(state.section==='all'?'':' · '+(state.section==='unassigned'?'across the journey':secTitle(state.section)));
 if(!L.length){const e=el('div','empty');e.append(el('h2','',state.q||state.cls!=='all'?'Nothing matches':'No research cards in this section yet'),el('p','',state.q||state.cls!=='all'?'Try another word or clear the filters. Author and design notes have their own tab.':'This section of the journey has no research card of its own; see the other sections or Notes.'));g.append(e);}
 else{const fr=document.createDocumentFragment();L.slice(0,state.limit).forEach(x=>fr.append(state.cat==='cards'?cardView(x):refView(x)));g.append(fr);}
 $('#more').hidden=L.length<=state.limit;}
function counts(){const pr=data.refs.length;
 $('#counts').innerHTML='';const c=$('#counts');
 [[data.research.length,'research cards'],[pr,'external reference records'],[data.sections.length,'journey sections']].forEach(([n,t],i)=>{if(i)c.append(document.createTextNode(' · '));c.append(el('b','',n),document.createTextNode(' '+t));});
 $('#door-count').textContent=data.research.length+' research';}
function notes(){const pool=[...data.notes,...data.unassigned].filter(inSection),box=$('#note-types');box.replaceChildren();
 $('#notes-counts').hidden=state.door!=='albaview';$('#notes-controls').hidden=state.door!=='albaview';$('#notes-search').hidden=state.door!=='albaview';
 $('#notes-counts').textContent=data.notes.length+' notes · '+data.notes.filter(c=>recordType(c)==='author_note').length+' author · '+data.notes.filter(c=>recordType(c)==='design_note').length+' design · '+data.notes.filter(c=>recordType(c)==='device_note').length+' device'+(data.unassigned.length?' · '+data.unassigned.length+' records awaiting review':'');
 const types=[['all','All notes'],['author_note','Author'],['design_note','Design'],['device_note','Device']];if(data.unassigned.length)types.push(['unassigned','Needs review']);
 types.forEach(([id,label])=>{const b=el('button');b.type='button';b.setAttribute('aria-pressed',String(state.noteType===id));b.append(document.createTextNode(label),el('span','cnt',id==='all'?pool.length:pool.filter(c=>recordType(c)===id).length));b.addEventListener('click',()=>change({noteType:id}));box.append(b);});
 $('#nq').value=state.nq;const tokens=norm(state.nq).trim().split(/\s+/).filter(Boolean);const L=pool.filter(c=>(state.noteType==='all'||recordType(c)===state.noteType)&&tokens.every(t=>c._s.includes(t)));
 $('#notes-result').textContent=state.door==='albaview'?L.length+' notes'+(state.section==='all'?'':' · '+secTitle(state.section)):'No notes published for this door.';
 const g=$('#notes-grid');g.replaceChildren();$('#notes-more').hidden=state.door!=='albaview'||L.length<=state.noteLimit;
 if(state.door!=='albaview')return;
 L.slice(0,state.noteLimit).forEach(c=>g.append(cardView(c)));if(!L.length)g.append(el('p','empty','No notes match these filters.'));}
function render(){if(data&&state.record.startsWith('source:')){const c=data.cards.find(x=>x.source_card_id===state.record.slice(7));if(c&&!isResearch(c)&&state.tab!=='notes'){state.tab='notes';writeRoute();}}
 tabs();if(!data)return;
 $$('[data-door]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.door===state.door)));
 sections();classes();certainty();notes();
 $('#title').textContent=DOORS[state.door];
 $('#lede').textContent=state.door!=='albaview'?'In preparation.':state.section==='all'?'The sources behind the journey: what each one supports, and where its limits are.':state.section==='unassigned'?'Cards that apply to the whole journey rather than one section.':'Section '+state.section+' · '+secTitle(state.section);
 $('#counts').hidden=state.door!=='albaview';
 $('#published').hidden=state.door!=='albaview';$('#unpublished').hidden=state.door==='albaview';
 if(state.door!=='albaview'){const e=el('div','empty');e.append(el('h2','',DOORS[state.door]+' is in preparation'),el('p','','Its sources will be published here when the door opens.'));$('#unpublished').replaceChildren(e);}
 else results();
 $('#q').value=state.q;$('#cat-cards').setAttribute('aria-pressed',String(state.cat==='cards'));$('#cat-refs').setAttribute('aria-pressed',String(state.cat==='refs'));
 document.title=(state.tab==='sources'?DOORS[state.door]+' · ':'')+'Sources · Rarity Funnel';
 if(state.record)detail();else if($('#detail').open)$('#detail').close();}
/* glossary and reading */
function glossary(){const box=$('#glossary');box.replaceChildren();const t=norm($('#gq').value).trim();
 const matches=data.glossary.filter(g=>!t||norm(g.term+' '+g.definition).includes(t));
 $('#glossary-count').textContent=t?matches.length+' de '+data.glossary.length+' términos':data.glossary.length+' términos';
 matches.forEach(g=>{const d=el('div');d.append(el('dt','',g.term),el('dd','',g.definition));
  const ids=arr(g.source_card_ids).filter(id=>data.cards.some(c=>c.source_card_id===id));
  if(ids.length){const r=el('dd','refs');ids.forEach(id=>{const c=data.cards.find(x=>x.source_card_id===id);const b=el('button','chip',(isResearch(c)?'':'Note · ')+c.card.title);b.type='button';b.addEventListener('click',()=>openRecord('source:'+id,b));r.append(b);});d.append(r);}
  box.append(d);});
 if(!box.children.length)box.append(el('p','muted','No term matches.'));}
function classHelp(){const u=$('#class-help');u.replaceChildren();CLASSES.forEach(([id,n,d])=>{const li=el('li');li.append(mark(id));const s=el('span');s.append(el('b','',n),document.createTextNode(' · '+d));li.append(s);u.append(li);});}
/* detail */
function sec(label,text){const s=el('section','d-sec');s.append(el('span','label',label));if(text!==undefined)s.append(el('p','',text));return s;}
function refBlock(parent,v){const d=el('div','d-ref');d.append(el('div','',v.text||''));const L=doiOf(v.urls);if(L.length){const w=el('div','d-links');[...new Set(L)].forEach(u=>{const a=el('a','',u);a.href=u;a.target='_blank';a.rel='noopener noreferrer';w.append(a);});d.append(w);}if(v.lim)d.append(el('p','muted','Limit: '+v.lim));parent.append(d);}
function openRecord(id,from){lastFocus=from||document.activeElement;state.record=id;const c=id.startsWith('source:')?data.cards.find(x=>x.source_card_id===id.slice(7)):null;const tab=c&&!isResearch(c)?'notes':'sources';const switched=state.tab!==tab;state.tab=tab;writeRoute();if(switched)render();else detail();}
function detail(){const [type,...rest]=state.record.split(':'),id=rest.join(':'),body=$('#d-body');body.replaceChildren();$('#d-status').textContent='';let ok=false;
 $('#d-kicker').textContent='AlbaView';
 if(type==='source'){const c=data.cards.find(x=>x.source_card_id===id);if(c){ok=true;const k=c.card;
  const h=el('h2','',k.title);h.id='d-title';body.append(h);
  const research=isResearch(c);const m=el('div','d-meta');const s=el('span');s.lang=research?'es':'en';if(research)s.append(mark(k.clase));s.append(document.createTextNode(research?clsName(k.clase)+' · '+clsDescription(k.clase):RECORD_TYPES[recordType(c)].join(' · ')));m.append(s);
  if(k.kind)m.append(el('span','',k.kind));m.append(el('span','',c.sections.length?c.sections.map(s=>s+' · '+secTitle(s)).join(', '):'Across the journey'));body.append(m);
  if(k.claim)body.append(sec('What the journey says',k.claim));
  if(k.aporta)body.append(sec(research?'What the sources contribute':'Context of this note',k.aporta));
  const seen=[k.claim,k.aporta,k.limites].map(x=>String(x||''));const extra=arr(k.paras).filter(p=>p&&!seen.some(x=>x.includes(p)));if(extra.length)body.append(sec('In more detail',extra.join('\n\n')));
  if(k.limites)body.append(sec('Limits',k.limites));
  const pub=arr(k.refs).filter(isPublicRef);
  if(pub.length){const r=sec('References');pub.forEach(v=>refBlock(r,v));body.append(r);}
  if(k.fecha)body.append(sec('Date or version consulted',k.fecha));
  body.append(el('p','note','Card texts are in their original language (Spanish).'));}}
 else if(type==='ref'){const r=data.refs.find(x=>x.id===id);if(r){ok=true;const h=el('h2','','Reference');h.id='d-title';body.append(h);
  const s=sec('Citation');r.variants.forEach(v=>refBlock(s,v));body.append(s);
  if(r.scope)body.append(sec('What was consulted',r.scope));
  const groups=linkedRecords(r,data.cards);[['Research cards',groups.research],['Notes',groups.notes],['Needs review',groups.unassigned]].forEach(([label,cards])=>{if(!cards.length)return;const w=sec(label),L=el('div','d-links');cards.forEach(c=>{const b=el('button','chip',c.card.title);b.type='button';b.addEventListener('click',()=>openRecord('source:'+c.source_card_id,b));L.append(b);});w.append(L);body.append(w);});
  body.append(el('p','note','The full text of the work is not copied here.'));}}
 if(!ok){if($('#detail').open)$('#detail').close();return;}
 const d=$('#detail');if(!d.open)d.showModal();d.scrollTop=0;try{$('#d-close').focus({focusVisible:false});}catch{$('#d-close').focus();}}
function closeDetail(){if($('#detail').open)$('#detail').close();state.record='';writeRoute();if(lastFocus?.isConnected)lastFocus.focus();}
/* load */
async function get(p){const r=await fetch(p+'?v=ui-v07-20261201',{cache:'no-cache'});if(!r.ok)throw new Error(p+' '+r.status);return r.json();}
async function load(){try{
 const paths=['catalog/source-cards.json','catalog/references.json','catalog/glossary.json',...Array.from({length:12},(_,i)=>'doors/albaview/sections/'+String(i+1).padStart(2,'0')+'/sources.json')];
 const [cards,refs,gl,...secs]=await Promise.all(paths.map(get));
 const cardsOut=cards.map(c=>({...c,card:{...c.card,refs:arr(c.card.refs)},sections:secs.filter(s=>Object.hasOwn(s.experience_cards||{},c.source_card_id)).map(s=>s.section.id.slice(1))}));
 cardsOut.forEach(c=>{const k=c.card;c._s=norm([k.title,k.kind,k.claim,k.aporta,k.limites,k.fecha,...arr(k.paras),...k.refs.filter(isPublicRef).flatMap(r=>[r.text,...doiOf(r.urls)])].join(' '));});
 const refsOut=refs.map(r=>({id:r.reference_id,cards:arr(r.source_card_ids),variants:arr(r.citation_variants).filter(isPublicRef),scope:r.consulted_scope||''})).filter(r=>r.variants.length);
 refsOut.forEach(r=>{r._doi=r.variants.some(v=>doiOf(v.urls).some(u=>/doi\.org/.test(u)));r._s=norm(r.variants.flatMap(v=>[v.text,...doiOf(v.urls)]).join(' '));});
 data={cards:cardsOut,...partitionRecords(cardsOut),refs:refsOut,glossary:arr(gl).filter(g=>g.term&&g.definition),sections:secs.sort((a,b)=>a.section.id.localeCompare(b.section.id))};
 counts();classHelp();glossary();render();
}catch(e){data=null;const g=$('#grid');g.setAttribute('aria-busy','false');const box=el('div','empty');box.append(el('h2','','The archive could not be loaded'),el('p','','Try again in a moment, or browse the files on GitHub.'));const a=el('a','link','Open on GitHub ↗');a.href=REPO;box.append(a);g.replaceChildren(box);$('#sections').replaceChildren(el('p','muted','Unavailable.'));}}
/* events */
$$('[data-tab]').forEach(b=>{b.addEventListener('click',()=>change({tab:b.dataset.tab}));
 b.addEventListener('keydown',e=>{let i=TABS.indexOf(b.dataset.tab);if(e.key==='ArrowRight')i=(i+1)%TABS.length;else if(e.key==='ArrowLeft')i=(i-1+TABS.length)%TABS.length;else return;e.preventDefault();change({tab:TABS[i]});$('#tab-'+TABS[i]).focus();});});
$$('[data-door]').forEach(b=>b.addEventListener('click',()=>change({door:b.dataset.door,section:'all',tab:'sources'})));
$('#cat-cards').addEventListener('click',()=>change({cat:'cards'}));$('#cat-refs').addEventListener('click',()=>change({cat:'refs',cls:'all'}));
$('#q').addEventListener('input',e=>change({q:e.target.value}));
$('#nq').addEventListener('input',e=>change({nq:e.target.value}));
$('#notes-more').addEventListener('click',()=>{state.noteLimit+=24;notes();});
$('#gq').addEventListener('input',()=>data&&glossary());
$('#more').addEventListener('click',()=>{state.limit+=24;results();});
$('#d-close').addEventListener('click',closeDetail);
$('#detail').addEventListener('cancel',e=>{e.preventDefault();closeDetail();});
$('#detail').addEventListener('click',e=>{if(e.target===$('#detail'))closeDetail();});
$('#d-copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(location.href);$('#d-status').textContent='Link copied';}catch{$('#d-status').textContent=location.href;}});
window.addEventListener('hashchange',()=>{readRoute();state.limit=24;state.noteLimit=24;render();});
readRoute();tabs();load();
})();
