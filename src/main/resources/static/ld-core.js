const $=s=>document.querySelector(s),E=$('#doc'),M=$('#main'),S=$('#side'),A=$('#acc');
const COMMON=[
 {k:'pname',l:'Petitioner / applicant name'},{k:'pfather',l:'Father’s name (S/o)'},{k:'page',l:'Age (years)'},{k:'case_no',l:'Case number / year'},
 {k:'occ',l:'Occupation'},{k:'paddr',l:'Address',t:'area'},{k:'po',l:'Post office'},{k:'ps_addr',l:'Police station of address'},{k:'pin',l:'PIN'},{k:'district',l:'District (cause title)'},{k:'counsel',l:'Counsel name'},{k:'place',l:'Place'},{k:'date',l:'Date'}];
const YNP={k:'prev',l:'Earlier case on this matter?',t:'yn',y:[{k:'prev_court',l:'Where instituted',t:'sel',o:['Lower court','High Court','Lower court and High Court']},{k:'prev_det',l:'Case no. / outcome',t:'area'}]};
const SPEC={
 service:[{h:'Service matter',f:[
  {k:'resp',l:'Respondents (cause title)',t:'area'},{k:'order_by',l:'Order passed by'},{k:'order_date',l:'Date of impugned order'},
  {k:'post',l:'Post / designation'},{k:'relief_txt',l:'Relief sought',t:'area'},{k:'facts_txt',l:'Facts (write once)',t:'area'},{k:'grounds_txt',l:'Grounds (write once)',t:'area'},{k:'appt_date',l:'Date of initial appointment'},
  YNP,{k:'remedy',l:'Alternative remedy exists?',t:'yn',y:[{k:'remedy_det',l:'Remedy & why not used',t:'area'}],n:[]}]}],
 bail:[{h:'Bail application',f:[
  {k:'crime_no',l:'Crime no.'},{k:'fir_no',l:'FIR no. / date'},{k:'ps',l:'Police station'},
  {k:'sections',l:'Offence sections',t:'area'},{k:'arrest_date',l:'Date of arrest / custody'},{k:'story',l:'Prosecution story (write once)',t:'area'},{k:'grounds_txt',l:'Grounds (write once)',t:'area'},
  {k:'bprev',l:'Earlier bail application?',t:'yn',y:[{k:'bprev_court',l:'Where filed',t:'sel',o:['Sessions Court','High Court','Both']},{k:'bprev_det',l:'Case no. / result',t:'area'}]},
  {k:'aff_name',l:'Affidavit filed by'},{k:'aff_age',l:'Affiant age'},{k:'aff_rel',l:'Relation to applicant'}]}],
 general:[],
 abail:[{h:'Anticipatory bail (S.482 BNSS)',f:[
  {k:'crime_no',l:'Crime no.'},{k:'fir_no',l:'FIR no.'},{k:'fir_date',l:'FIR date'},{k:'ps',l:'Police station'},
  {k:'sections',l:'Offence sections',t:'area'},{k:'complainant',l:'Complainant'},
  {k:'sess_court',l:'Sessions court that rejected'},{k:'sess_ba_no',l:'B.A. no. below'},{k:'order_date',l:'Date of impugned order'},
  {k:'stage',l:'Status (chargesheet filed?)'},{k:'story',l:'Prosecution story (write once)',t:'area'},{k:'grounds_txt',l:'Grounds (write once)',t:'area'},
  {k:'antec',l:'Any criminal antecedent?',t:'yn',y:[{k:'antec_det',l:'FIR no., PS, sections, status',t:'area'}]}]}],
 wpc:[{h:'Civil petition particulars',f:[{k:'resp',l:'Respondents (cause title)',t:'area'},{k:'order_txt',l:'Impugned action / order',t:'area'},{k:'facts_txt',l:'Facts (write once)',t:'area'},{k:'grounds_txt',l:'Grounds (write once)',t:'area'},{k:'relief_txt',l:'Relief sought',t:'area'},YNP,{k:'remedy',l:'Alternative remedy exists?',t:'yn',y:[{k:'remedy_det',l:'Remedy & why not used',t:'area'}],n:[]}]}]};
SPEC.pil=[{h:'PIL particulars',f:[{k:'pil_subject',l:'PIL subject line',t:'area'},{k:'interest',l:'Public interest / locus of petitioner',t:'area'},...SPEC.wpc[0].f]}];
SPEC.service[0].f.push({k:'order_txt',l:'Impugned order / action',t:'area'},{k:'interim_facts',l:'Interim application facts',t:'area'},{k:'interim_prayer',l:'Interim relief sought',t:'area'},{k:'caveat_detail',l:'Caveat status'},{k:'delay_detail',l:'Delay explanation, if any',t:'area'});
SPEC.wpc[0].f.push({k:'interim_facts',l:'Interim application facts',t:'area'},{k:'interim_prayer',l:'Interim relief sought',t:'area'},{k:'caveat_detail',l:'Caveat status'},{k:'delay_detail',l:'Delay explanation, if any',t:'area'});
SPEC.pil[0].f.push({k:'interim_facts',l:'Interim application facts',t:'area'},{k:'interim_prayer',l:'Interim relief sought',t:'area'},{k:'caveat_detail',l:'Caveat status'},{k:'delay_detail',l:'Delay explanation, if any',t:'area'});
SPEC.second_appeal=[{h:'Second appeal particulars',f:[{k:'resp',l:'Respondents (cause title)',t:'area'},{k:'facts_txt',l:'Facts (write once)',t:'area'},{k:'grounds_txt',l:'Grounds (write once)',t:'area'},{k:'relief_txt',l:'Relief sought',t:'area'}]}];
SPEC.condonation=[{h:'Condonation application',f:[{k:'resp',l:'Respondents (cause title)',t:'area'},{k:'delay_days',l:'Delay in days'},{k:'delay_reason',l:'Reason for delay',t:'area'},{k:'appeal_type',l:'Appeal / proceeding type'}]}];
SPEC.interim=[{h:'Interim application',f:[{k:'resp',l:'Respondents (cause title)',t:'area'},{k:'interim_facts',l:'Grounds for interim relief',t:'area'},{k:'interim_prayer',l:'Interim relief sought',t:'area'}]}];
SPEC.mcc=[{h:'M.C.C. restoration',f:[{k:'resp',l:'Respondents (cause title)',t:'area'},{k:'original_case',l:'Case to be restored'},{k:'dismissal_date',l:'Date dismissed'},{k:'restore_reason',l:'Reason for non-appearance / dismissal',t:'area'},{k:'relief_txt',l:'Relief sought',t:'area'},{k:'aff_name',l:'Deponent name'},{k:'aff_age',l:'Deponent age'},{k:'aff_rel',l:'Deponent role'}]}];
SPEC.bail_objection=[{h:'Bail objection',f:[{k:'applicants',l:'Applicant(s)',t:'area'},{k:'objector_name',l:'Objector name'},{k:'objector_address',l:'Objector address',t:'area'},{k:'objection_facts',l:'Objection facts',t:'area'},{k:'relief_txt',l:'Relief sought',t:'area'},{k:'aff_name',l:'Affiant name'},{k:'aff_age',l:'Affiant age'},{k:'aff_rel',l:'Affiant relationship to objector'}]}];
SPEC.covering_memo=[{h:'Covering memo',f:[{k:'resp',l:'Respondent / non-applicant',t:'area'},{k:'memo_text',l:'Memo text',t:'area'},{k:'annexure',l:'Annexure mark'}]}];
SPEC.criminal_revision=[{h:'Criminal revision',f:[{k:'resp',l:'Respondents (cause title)',t:'area'},{k:'provision',l:'Applicable provision (verify current law)'},{k:'trial_order',l:'Trial court order and date',t:'area'},{k:'appeal_order',l:'Appellate order and date',t:'area'},{k:'facts_txt',l:'Facts (write once)',t:'area'},{k:'grounds_txt',l:'Grounds (write once)',t:'area'},{k:'relief_txt',l:'Relief sought',t:'area'},{k:'interim_facts',l:'Interim application facts',t:'area'},{k:'interim_prayer',l:'Interim relief sought',t:'area'}]}];
SPEC.crmp=[{h:'Criminal miscellaneous petition',f:[{k:'resp',l:'Respondents (cause title)',t:'area'},{k:'provision',l:'Applicable provision (verify current law)'},{k:'crime_no',l:'Crime number'},{k:'fir_no',l:'FIR number / date'},{k:'ps',l:'Police station'},{k:'sections',l:'Offence sections'},{k:'order_by',l:'Impugned order passed by'},{k:'order_date',l:'Impugned order date'},{k:'facts_txt',l:'Facts (write once)',t:'area'},{k:'grounds_txt',l:'Grounds (write once)',t:'area'},{k:'relief_txt',l:'Relief sought',t:'area'}]}];
SPEC.contempt=[{h:'Contempt petition',f:[{k:'resp',l:'Respondents / officer concerned',t:'area'},{k:'order_date',l:'Order date'},{k:'order_txt',l:'Order requiring compliance',t:'area'},{k:'facts_txt',l:'Facts of non-compliance',t:'area'},{k:'relief_txt',l:'Relief sought',t:'area'}]}];
SPEC.caveat=[{h:'Caveat application',f:[{k:'proposed_case',l:'Proposed proceeding'},{k:'resp',l:'Proposed respondents',t:'area'},{k:'aff_name',l:'Affiant name'},{k:'aff_age',l:'Affiant age'},{k:'aff_rel',l:'Relationship to caveator'}]}];
SPEC.affidavit=[{h:'Affidavit',f:[{k:'resp',l:'Respondents (cause title)',t:'area'},{k:'aff_name',l:'Deponent name'},{k:'aff_age',l:'Deponent age'},{k:'aff_rel',l:'Deponent relationship / role'},{k:'affidavit_text',l:'Affidavit paragraphs',t:'area'}]}];
SPEC.vakalatnama=[{h:'Vakalatnama',f:[{k:'resp',l:'Respondents (cause title)',t:'area'},{k:'client_role',l:'Client role'},{k:'execution_date',l:'Execution date'}]}];
const vals={ctype:'service',documentType:'wps'};
const LBL={resp_short:'Respondents (short)',pil_subject:'PIL subject',interest:'public interest',prev_txt:'earlier proceedings',remedy_txt:'remedy',bprev_txt:'earlier bail',antec_txt:'criminal antecedent'};
const SIDE_SECTIONS=[['index','Index'],['synopsis','Synopsis'],['cause-title','Cause title'],['others','Others (paras 3-7)'],['facts','Facts'],['grounds','Grounds'],['relief','Relief']];
let activeSideSection='index';
function allFields(){const o=[...COMMON];(SPEC[vals.ctype]||[]).forEach(g=>g.f.forEach(f=>{o.push(f);(f.y||[]).forEach(x=>o.push(x))}));return o}
function derive(){
 vals.resp_short=vals.resp?vals.resp.split(/\n|\b2\.\s/)[0].replace(/^\s*1\.\s*/,'').split(',')[0].trim()+(/\n\s*\S|\b2\.\s/.test(vals.resp.trim())?' & others':''):'';
 vals.antec_txt=vals.antec==='yes'?`The applicant has the following criminal antecedent: ${vals.antec_det||'details to be given'}.`:vals.antec==='no'?'That, there is no previous criminal antecedent against the present applicant.':'';
 vals.prev_txt=vals.prev==='yes'?`The petitioner earlier approached the ${(vals.prev_court||'court').toLowerCase()} on this matter (${vals.prev_det||'details to be given'}).`:vals.prev==='no'?'The petitioner declares that the matter is not pending or previously filed before any other Court/Tribunal.':'';
 vals.remedy_txt=vals.remedy==='yes'?`${vals.remedy_det||'Alternative remedy exists'}.`:vals.remedy==='no'?'The petitioner has no other alternative efficacious remedy except to approach this Hon’ble Court under Article 226 of the Constitution of India.':'';
 vals.bprev_txt=vals.bprev==='yes'?`The applicant earlier moved a bail application before the ${(vals.bprev_court||'court').toLowerCase()} (${vals.bprev_det||'details to be given'}).`:vals.bprev==='no'?'This is the first bail application of the applicant; no other application for the same relief is pending or decided before this or any higher Court.':''}
function sync(){derive();allFields().forEach(f=>LBL[f.k]=f.l);
 E.querySelectorAll('.ph').forEach(s=>{const v=vals[s.dataset.k];s.textContent=v||'['+(LBL[s.dataset.k]||s.dataset.k)+']';s.classList.toggle('unf',!v)});A.querySelectorAll('[data-k]').forEach(x=>{if(x!==document.activeElement)x.value=vals[x.dataset.k]||''});E.querySelectorAll('p[data-review="unchanged"]').forEach(p=>{if(p.textContent.trim()!==p.dataset.reviewOriginal){delete p.dataset.review;delete p.dataset.reviewOriginal}});save()}
function tokenize(root){const w=document.createTreeWalker(root,4),n=[];while(w.nextNode())n.push(w.currentNode);
 n.forEach(t=>{if(!/\{\{\w+\}\}/.test(t.nodeValue))return;const fr=document.createDocumentFragment();
  t.nodeValue.split(/(\{\{\w+\}\})/).forEach(p=>{const m=p.match(/^\{\{(\w+)\}\}$/);if(m){const s=document.createElement('span');s.className='ph';s.dataset.k=m[1];fr.append(s)}else if(p)fr.append(p)});t.replaceWith(fr)})}
function wrapAll(text,k){const w=document.createTreeWalker(E,4,{acceptNode:n=>n.parentElement.closest('.ph')?2:1}),n=[];while(w.nextNode())n.push(w.currentNode);let c=0;
 n.forEach(t=>{let node=t,i;while(node&&(i=node.nodeValue.indexOf(text))>=0){const mid=node.splitText(i),rest=mid.splitText(text.length),s=document.createElement('span');s.className='ph';s.dataset.k=k;mid.replaceWith(s);c++;node=rest}});return c}
/* sidebar */
function fieldEl(f){const d=document.createElement('div');d.className='f';
 let h=`<label>${f.l}</label>`;
 if(f.t==='yn'){h+=`<div class="yn"><button data-v="yes" class="${vals[f.k]==='yes'?'on':''}">Yes</button> <button data-v="no" class="${vals[f.k]==='no'?'on':''}">No</button></div>`}
 else if(f.t==='sel'){h+=`<div class="r"><select data-k="${f.k}"><option value="">—</option>${f.o.map(o=>`<option ${vals[f.k]===o?'selected':''}>${o}</option>`).join('')}</select>${lk(f)}</div>`}
 else{h+=`<div class="r">${f.t==='area'?`<textarea rows="2" data-k="${f.k}"></textarea>`:`<input data-k="${f.k}">`}${lk(f)}</div>`}
 d.innerHTML=h;const inp=d.querySelector('[data-k]');if(inp&&f.t!=='sel')inp.value=vals[f.k]||'';
 if(inp)inp.oninput=inp.onchange=()=>{vals[f.k]=inp.value;sync()};
 d.querySelectorAll('.yn button').forEach(b=>b.onclick=()=>{vals[f.k]=b.dataset.v;sync();side()});
 const l=d.querySelector('.lk');if(l){l.onmousedown=e=>e.preventDefault();l.onclick=()=>{const t=(getSelection().toString()||'').trim();if(!t)return toast('Select text in the draft first');const c=wrapAll(t,f.k);if(!vals[f.k])vals[f.k]=t;sync();side();toast(c+' place(s) linked')}}
 return d}
const lk=f=>'';
function side(){
 const keep=S.scrollTop;A.replaceChildren();
 const fill=document.createElement('button');fill.type='button';fill.className='side-fill';fill.textContent='⚡ Fill all (read draft & link every field)';fill.onclick=()=>{autoFill();side()};A.append(fill);
 const nav=document.createElement('nav');nav.id='sectionNav';nav.setAttribute('aria-label','Draft sections');
 SIDE_SECTIONS.forEach(([id,label])=>{const b=document.createElement('button');b.type='button';b.dataset.section=id;b.textContent=label;b.onclick=()=>navigateSidebarSection(id);nav.append(b)});
 A.append(nav);const title=document.createElement('div');title.id='activeSectionTitle';A.append(title);
 const box=document.createElement('div');box.id='pageFields';A.append(box);
 const assist=document.createElement('details');assist.className='side-assist';assist.innerHTML='<summary>🎤 Free text (type or speak)</summary><div class="f"><textarea id="chat" rows="4" placeholder="e.g. name is Vijay Singh, age 44, father Rohit Singh, crime no. 61/2026"></textarea><div class="r" style="margin-top:4px"><button id="mic" type="button">🎤 Speak</button><button id="go" type="button">Fill draft</button></div></div>';A.append(assist);
 $('#go',assist).onclick=()=>{quick();linkAll();sync()};
 const mic=assist.querySelector('#mic'),SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 mic.onclick=()=>{if(!SR)return toast('Voice not supported here, use keyboard mic');const r=new SR();r.lang='en-IN';r.onresult=e=>{$('#chat').value+=' '+e.results[0][0].transcript};r.onerror=()=>toast('Mic blocked');r.start();toast('Listening…')};
 renderPageContext(activeSideSection);S.scrollTop=keep
}
function classifySidebarSections(){
 let current='others';const result=[];
 for(const el of E.children){
  if(el.classList.contains('pbk'))continue;
  const text=(el.textContent||'').trim().replace(/\s+/g,' '),upper=text.toUpperCase(),isHeading=el.classList.contains('h');
  if(el.classList.contains('page-break')){result.push({el,section:'others'});current='others';continue}
  if(el.dataset.kind==='cause-title'||el.classList.contains('signature')||/^IN THE (?:HIGH COURT|COURT OF)\b/i.test(text)||/^VERSUS$/i.test(text)||/^(?:WRIT PETITION|BAIL APPLICATION|M\.?CR\.?C\.?)\b.*\b(?:NO\.?|NUMBER)\b/i.test(text)||/^(?:PETITIONER|APPLICANT|RESPONDENTS?|NON-APPLICANT)\s*:/i.test(text))current='cause-title';
  else if(/^INDEX\b/i.test(text))current='index';
  else if(/^(?:SYNOPSIS|LIST OF DATES AND EVENTS|DATE AND EVENTS|CHRONOLOGY)\b/i.test(text))current='synopsis';
  else if(/^(?:FACTS(?: OF (?:THE )?CASE)?|8(?:\.\s*)?FACTS)\b/i.test(text))current='facts';
  else if(/^(?:(?:\d+)[.)]\s*)?GROUNDS\b/i.test(text))current='grounds';
  else if(/^(?:(?:\d+)[.)]\s*)?(?:RELIEF|PRAYER)\b/i.test(text))current='relief';
  else if(/\bPROSECUTION STORY\b/i.test(text))current='facts';
  else if(/^[3-7](?:[.)](?!\d)|\s)/.test(text))current='others';
  else if(el.dataset.kind==='fact')current='facts';
  else if(el.dataset.kind==='ground')current='grounds';
  else if(el.dataset.kind==='relief')current='relief';
  else if(isHeading)current='others';
  result.push({el,section:current})
 }
 return result
}
function renderPageContext(forcedSection){
 const box=A.querySelector('#pageFields'),title=A.querySelector('#activeSectionTitle');if(!box||!title)return;
 const target=tableTarget&&E.contains(tableTarget)?tableTarget:P()[cur],classified=classifySidebarSections(),selected=classified.find(item=>item.el===target);
 const section=SIDE_SECTIONS.some(item=>item[0]===forcedSection)?forcedSection:selected?selected.section:activeSideSection;
 activeSideSection=section;const label=(SIDE_SECTIONS.find(item=>item[0]===section)||SIDE_SECTIONS[3])[1];
 A.querySelectorAll('#sectionNav button').forEach(button=>{const active=button.dataset.section===section;button.classList.toggle('on',active);button.setAttribute('aria-current',active?'true':'false')});
 title.textContent=label;box.replaceChildren();
 const nodes=classified.filter(item=>item.section===section).map(item=>item.el);
 if(section==='index'){
  const tables=nodes.filter(el=>el.tagName==='TABLE');
  if(!tables.length){const empty=document.createElement('div');empty.className='context-empty';empty.textContent='No index table in this draft yet. Edit or add the index in the document.';box.append(empty);return}
  tables.forEach(table=>renderIndexSummary(table,box));return
 }
 const keys=section==='cause-title'?COMMON.map(field=>field.k):[];
 nodes.forEach(el=>el.querySelectorAll('.ph').forEach(ph=>{if(ph.dataset.k&&!keys.includes(ph.dataset.k))keys.push(ph.dataset.k)}));
 const known=new Map(allFields().map(field=>[field.k,field]));
 keys.forEach(key=>box.append(fieldEl(known.get(key)||{k:key,l:LBL[key]||key,t:'area'})));
 const editable=nodes.filter(el=>el.tagName==='P'&&!el.classList.contains('h')&&!el.classList.contains('page-break')&&!el.classList.contains('signature')&&el.dataset.kind!=='cause-title'&&!el.querySelector('.ph'));
 if(['facts','grounds','relief'].includes(section)||(['synopsis','others'].includes(section)&&editable.length))renderSectionParagraphs(section,editable,box);
 const tables=nodes.filter(el=>el.tagName==='TABLE');if(tables.length)renderSectionTables(tables,box);
 if(!keys.length&&!editable.length&&!tables.length){const empty=document.createElement('div');empty.className='context-empty';empty.textContent='No linked inputs in this section. Edit its text directly in the document.';box.append(empty)}
}
function navigateSidebarSection(section){
 const target=classifySidebarSections().find(item=>item.section===section&&!item.el.classList.contains('page-break'))?.el;
 if(!target){renderPageContext(section);return}
 if(target.tagName==='P'){pick(P().indexOf(target));return}
 tableTarget=target.tagName==='TABLE'?target:null;tableTargetRow=null;
 renderPageContext(section);
 scrollEditorTo(target)
}
function scrollEditorTo(el){
 const rect=el.getBoundingClientRect(),mainRect=M.getBoundingClientRect(),zoom=parseFloat(E.style.zoom)||1;
 const top=M.scrollTop+(rect.top+rect.height/2-mainRect.top-M.clientHeight/2)*zoom;
 const behavior=M.style.scrollBehavior;M.style.scrollBehavior='auto';M.scrollTop=Math.max(0,top);M.style.scrollBehavior=behavior
}
function renderIndexSummary(table,box){
 const list=document.createElement('section');list.className='index-summary';
 [...table.rows].slice(1).forEach(row=>{const cells=[...row.cells],number=(cells[0]?.innerText||'').trim(),particular=(cells[1]?.innerText||'').trim(),annex=(cells[2]?.innerText||'').trim();if(!number&&!particular&&!annex)return;
  const item=document.createElement('div');item.className='index-summary-item';item.textContent=[number,particular,annex].filter(Boolean).join(' · ');list.append(item)});
 const note=document.createElement('div');note.className='context-empty';note.textContent='Edit index descriptions, annexure marks, and page numbers in the document.';box.append(list,note)
}
function renderSectionTables(tables,box){
 tables.forEach((table,index)=>{const wrap=document.createElement('section');wrap.className='context-table';const heading=document.createElement('strong'),heads=[...(table.rows[0]?.cells||[])].map(cell=>cell.textContent.trim()),isDateEvents=heads.some(x=>/date/i.test(x))&&heads.some(x=>/event|detail/i.test(x));heading.textContent=isDateEvents?'Dates and events':'Table '+(index+1);wrap.append(heading);
  [...table.rows].slice(1).forEach(row=>{
   if(isDateEvents){const editor=document.createElement('div');editor.className='context-table-edit-row';[...row.cells].forEach((cell,cellIndex)=>{const group=document.createElement('label');group.className='context-table-cell';group.textContent=heads[cellIndex]||'Column '+(cellIndex+1);const placeholders=cell.querySelectorAll('.ph');
    if(placeholders.length){const linked=document.createElement('div');linked.className='context-cell-linked';linked.textContent=cell.innerText+' · edit the linked field above';group.append(linked)}
    else{const input=document.createElement('textarea');input.rows=cellIndex===0?2:3;input.value=cell.innerText;input.oninput=()=>{cell.textContent=input.value;save()};group.append(input)}
    editor.append(group)});wrap.append(editor)}
   else{const line=document.createElement('div');line.className='context-table-row';line.textContent=[...row.cells].map(cell=>cell.innerText.trim()).filter(Boolean).join(' · ');if(line.textContent)wrap.append(line)}
  });
  const actions=document.createElement('div');actions.className='context-table-actions';const add=document.createElement('button');add.type='button';add.textContent='+ Add row';add.onclick=()=>addTableRow(table);const remove=document.createElement('button');remove.type='button';remove.textContent='Remove last row';remove.onclick=()=>removeTableRow(table);actions.append(add,remove);wrap.append(actions);box.append(wrap)
 })
}
function renderSectionParagraphs(section,paragraphs,box){
 const group=document.createElement('section');group.className='context-paragraphs';const heading=document.createElement('strong');heading.textContent=section==='others'?'Paragraphs':section.charAt(0).toUpperCase()+section.slice(1);group.append(heading);
 paragraphs.forEach((p,index)=>{const row=document.createElement('div');row.className='context-para-row';const label=document.createElement('label');label.textContent='Paragraph '+(index+1);row.append(label);const input=document.createElement('textarea');input.rows=2;input.value=p.innerText;input.onchange=()=>{p.textContent=input.value;save();renderPageContext(section)};row.append(input);
  if(['facts','grounds','relief'].includes(section)){const remove=document.createElement('button');remove.type='button';remove.textContent='Remove';remove.onclick=()=>{if(confirm('Remove this '+section+' paragraph?')){p.remove();save();renderPageContext(section)}};row.append(remove)}group.append(row)});
 if(['facts','grounds','relief'].includes(section)){const add=document.createElement('button');add.type='button';add.className='context-add';add.textContent='+ Add '+(section==='facts'?'fact':section==='grounds'?'ground':'relief');add.onclick=()=>addContextParagraph(section,paragraphs);group.append(add)}
 box.append(group)
}
function sectionForElement(element){return classifySidebarSections().find(item=>item.el===element)?.section||activeSideSection}
function nextContextParagraph(section){
 const items=classifySidebarSections().filter(item=>item.section===section&&item.el.tagName==='P'&&!item.el.classList.contains('h'));
 const nested=items.map(item=>({el:item.el,match:item.el.textContent.trim().match(/^(\d+)\.(\d+)\b/)})).filter(item=>item.match);
 if(nested.length){const last=nested[nested.length-1],parts=last.match;return{number:parts[1]+'.'+(Number(parts[2])+1),target:last.el}}
 const numbered=items.map(item=>({el:item.el,match:item.el.textContent.trim().match(/^(\d+)(?:[.)])\s/)})).filter(item=>item.match);
 if(numbered.length){const last=numbered[numbered.length-1];return{number:String(Number(last.match[1])+1),target:last.el}}
 const heading=classifySidebarSections().find(item=>item.section===section&&item.el.classList.contains('h'))?.el;
 const prefix=heading?.textContent.trim().match(/^(\d+)(?:[.)]|\s)/)?.[1]||({facts:'8',grounds:'9',relief:'10'}[section]);
 return{number:prefix+'.1',target:items[items.length-1]?.el||heading}
}
function addContextParagraph(section,paragraphs){
 const kind=section==='facts'?'fact':section==='grounds'?'ground':'relief',p=document.createElement('p'),sequence=nextContextParagraph(section);p.textContent=sequence.number+' ';stamp(p,'body');p.dataset.kind=kind;p.classList.add('numbered-paragraph');
 const target=sequence.target||paragraphs[paragraphs.length-1];if(target)target.after(p);else E.append(p);
 save();pick(P().indexOf(p))
}
function quick(){const t=$('#chat').value;let n=0;
 const alias={pname:['name','petitioner','applicant'],pfather:['father','father name'],page:['age','aged'],paddr:['address','resident of','r/o'],po:['post office','p.o.','p.o'],ps_addr:['police station of address'],pin:['pin code','pincode','pin'],district:['district'],counsel:['counsel','advocate'],occ:['occupation'],ps:['police station'],crime_no:['crime number','crime no'],fir_no:['fir no','fir'],sections:['sections','section'],arrest_date:['date of arrest','arrested','arrest'],order_date:['impugned order','order date'],appt_date:['date of initial appointment','appointment','appointed'],post:['designation','post'],order_by:['passed by','order by'],resp:['respondents','respondent'],aff_name:['affidavit filed by','affiant','deponent'],aff_age:['affiant age'],aff_rel:['relation'],place:['place'],date:['date'],story:['prosecution story'],facts_txt:['facts'],grounds_txt:['grounds'],fir_date:['fir date'],sess_ba_no:['b.a. no','ba no'],sess_court:['court below','sessions court'],complainant:['complainant'],stage:['status']};
 allFields().filter(f=>f.t!=='yn'&&f.t!=='sel').forEach(f=>{const words=[f.l.replace(/\(.*?\)/g,'').trim(),...(alias[f.k]||[])].filter(w=>w&&w.length>2).sort((x,y)=>y.length-x.length);
  for(const w of words){const m=t.match(new RegExp('(?<![A-Za-z])'+w.replace(/[.*+?^${}()|[\]\\/]/g,'\\$&')+'\\s*(?:is|are|:|-|=)?\\s*([^,;\\n]+)','i'));if(m&&m[1].trim()){vals[f.k]=m[1].trim().replace(/\s+years?$/i,'');n++;break}}});
 sync();side();toast(n?n+' field(s) filled':'Nothing recognised: try “name is …, age …”')}
/* templates */
const T={
service:[['h','INDEX'],['t','<table><tr><th>Sr.</th><th>Particulars</th><th>Annex.</th><th>Page</th></tr><tr><td>1</td><td>Synopsis</td><td></td><td>A</td></tr><tr><td>2</td><td>Writ petition under Article 226/227 with affidavit, certificate and stay application</td><td></td><td></td></tr><tr><td>3</td><td>Copy of the order dated {{order_date}}</td><td>P/1</td><td></td></tr><tr><td>4</td><td>Application for interim stay with affidavit</td><td></td><td></td></tr><tr><td>5</td><td>Vakalatnama</td><td></td><td></td></tr></table>'],['sig',['{{place}}','Date: {{date}}','{{counsel}}','Counsel for the Petitioner']],['h','IN THE HIGH COURT OF CHHATTISGARH AT BILASPUR'],['h','Writ Petition (S) No. ________ of ______'],['p','PETITIONER : {{pname}}'],['h','VERSUS'],['p','RESPONDENTS : {{resp_short}}'],['h','SYNOPSIS'],['p','{{facts_txt}}'],['h','DATE AND EVENTS'],['t','<table><tr><th>Date</th><th>Events</th></tr><tr><td>{{appt_date}}</td><td>Initial appointment of the petitioner as {{post}}.</td></tr><tr><td>{{order_date}}</td><td>Impugned order passed by {{order_by}} (Annexure P/1).</td></tr></table>'],['sig',['{{place}}','Date: {{date}}','{{counsel}}','Counsel for the Petitioner']],['h','IN THE HIGH COURT OF CHHATTISGARH AT BILASPUR'],['h','Writ Petition (S) No. ________ of ______'],['p','PETITIONER : {{pname}}, S/o {{pfather}}, aged about {{page}} years, Occupation – {{occ}}, R/o {{paddr}}, P.O. {{po}}, P.S. {{ps_addr}}, PIN {{pin}}.'],['h','VERSUS'],['p','RESPONDENTS : {{resp}}'],['p','(Matter arising from District: {{district}})'],['h','WRIT PETITION UNDER ARTICLE 226/227 OF THE CONSTITUTION OF INDIA'],['p','The petitioner most humbly begs to submit as under:-'],['p','1. Particulars of the petitioner(s): As stated in the cause title.'],['p','2. Particulars of the respondent(s): As stated in the cause title.'],['p','3. Particulars of the cause/order against which the petition is made, subject matter in brief: Order dated {{order_date}} passed by {{order_by}}.'],['p','4. Whether caveat filed, if yes, whether copy of the petition supplied to the caveator: No caveat has been filed to the knowledge of the petitioner.'],['p','5. Details of remedies exhausted: {{remedy_txt}}'],['p','6. Matter not previously filed or pending with any other court of law: {{prev_txt}}'],['p','7. Delay, if any, in filing the petition: There is no delay in filing the instant petition.'],['h','8. Facts of the case'],['p','8.1 That, the petitioner is a citizen of India and is entitled to all rights guaranteed by the Constitution of India.'],['p','8.2 That, the petitioner was initially appointed as {{post}} on {{appt_date}}.'],['p','8.3 {{facts_txt}}'],['h','9. Grounds (distinct grounds to be raised separately)'],['p','9.1 For the reason that the order dated {{order_date}} is bad in law, arbitrary and liable to be quashed.'],['p','9.2 {{grounds_txt}}'],['h','10. Relief(s) sought'],['p','10.1 That, this Hon’ble Court may call for the entire records of the case.'],['p','10.2 {{relief_txt}}'],['p','10.3 That, this Hon’ble Court may quash the order dated {{order_date}} and grant consequential relief to the petitioner.'],['p','10.4 That, any other relief which this Hon’ble Court deems fit may be granted along with costs.'],['p','An affidavit is filed herewith in support of this petition.'],['sig',['{{place}}','Date: {{date}}','{{counsel}}','Counsel for the Petitioner']],['h','CERTIFICATE'],['p','It is certified that due care has been taken to comply with the Chhattisgarh High Court Rules.'],['p','Typed by: ____________ (capacity: ____________)'],['sig',['{{place}}','Date: {{date}}','{{counsel}}','Counsel for the Petitioner']],['h','IN THE HIGH COURT OF CHHATTISGARH AT BILASPUR'],['h','Writ Petition (S) No. ________ of ______'],['p','PETITIONER : {{pname}}'],['h','VERSUS'],['p','RESPONDENTS : {{resp_short}}'],['h','AFFIDAVIT'],['p','I, {{pname}}, S/o {{pfather}}, aged about {{page}} years, Occupation – {{occ}}, R/o {{paddr}}, P.O. {{po}}, P.S. {{ps_addr}}, PIN {{pin}}, do hereby state on oath as under:-'],['p','1. That, I am the petitioner in the instant writ petition and I am fully conversant with the facts and circumstances of the case.'],['p','2. That, the accompanying writ petition has been drafted under my instructions and I have understood the same.'],['p','3. That, the contents of paras 1 to 10 of the writ petition are true and correct to the best of my knowledge.'],['p','DEPONENT'],['h','VERIFICATION'],['p','I, {{pname}}, the above named deponent, do hereby verify that the contents of the affidavit and paras 1 to 3 above are true and correct to the best of my knowledge and belief.'],['p','Signed and verified on ______________ at Bilaspur (C.G.).'],['p','DEPONENT'],['h','IN THE HIGH COURT OF CHHATTISGARH AT BILASPUR'],['h','Writ Petition (S) No. ________ of ______'],['p','PETITIONER : {{pname}}'],['h','VERSUS'],['p','RESPONDENTS : {{resp_short}}'],['h','APPLICATION FOR INTERIM STAY'],['p','The petitioner prays that the order dated {{order_date}} be stayed during the pendency of this petition.'],['sig',['{{place}}','Date: {{date}}','{{counsel}}','Counsel for the Petitioner']],['h','AFFIDAVIT IN SUPPORT'],['p','I, {{pname}}, do hereby state on oath that the contents of the stay application are true to my knowledge.'],['p','DEPONENT'],['h','VAKALATNAMA'],['p','(Vakalatnama to be attached.)']],
bail:[['h','INDEX'],['t','<table><tr><th>Sr. No.</th><th>Particulars</th><th>Annex.</th><th>Page No.</th></tr><tr><td>1</td><td>Synopsis</td><td></td><td></td></tr><tr><td>2</td><td>Bail application under Section 483 of BNSS with affidavit</td><td></td><td></td></tr><tr><td>3</td><td>Copy of order rejecting earlier bail application</td><td>A-1</td><td></td></tr><tr><td>4</td><td>Copy of FIR</td><td>A-2</td><td></td></tr><tr><td>5</td><td>Vakalatnama</td><td></td><td></td></tr></table>'],['sig',['{{place}}','Date: {{date}}','{{counsel}}','Counsel for the Applicant']],['h','SYNOPSIS'],['p','{{story}}'],['h','IN THE COURT OF THE HON’BLE SESSIONS JUDGE, {{district}} (C.G.)'],['h','Bail Application No. ______ of 2026'],
['r','{{pname}}, S/o {{pfather}}, aged about {{page}} years, R/o {{paddr}}, P.O. {{po}}, P.S. {{ps_addr}}, PIN {{pin}} ---------- Applicant'],['h','VERSUS'],['p','State of Chhattisgarh, through Police Station {{ps}} ---------- Respondent'],
['p','Crime No. {{crime_no}} (FIR {{fir_no}}), offence under {{sections}}'],['h','APPLICATION UNDER SECTION 483 OF BNSS, 2023 (EARLIER SECTION 439 CrPC) FOR GRANT OF REGULAR BAIL'],['t','<table><tr><th>Particulars</th><th>Details (review and update)</th></tr><tr><td>Applicant</td><td>{{pname}}</td></tr><tr><td>Crime / FIR no.</td><td>{{crime_no}} / {{fir_no}}</td></tr><tr><td>Police station</td><td>{{ps}}</td></tr><tr><td>Offence sections</td><td>{{sections}}</td></tr><tr><td>Custody / arrest date</td><td>{{arrest_date}}</td></tr></table>'],
['p','The applicant respectfully submits as under:'],
['p','1. That, the applicant has been implicated in Crime No. {{crime_no}} registered at Police Station {{ps}} for offence under {{sections}}.'],
['p','2. That, the applicant was arrested on {{arrest_date}} and is in judicial custody.'],['p','3. That, the applicant is innocent and has been falsely implicated in the present case.'],['h','PROSECUTION STORY'],['p','{{story}}'],['h','GROUNDS'],['p','{{grounds_txt}}'],
['p','4. {{bprev_txt}}'],['p','5. That, the applicant is a permanent resident of the address given above and there is no possibility of absconding.'],
['p','6. That, if released on bail, the applicant shall abide by all conditions and cooperate with the investigation and trial.'],['h','PRAYER'],
['p','It is, therefore, prayed that this Hon’ble Court may kindly be pleased to release the applicant on bail in Crime No. {{crime_no}}.'],
['sig',['{{place}}','Date: {{date}}','{{counsel}}','Counsel for the Applicant']],['h','AFFIDAVIT'],
['p','I, {{aff_name}}, aged about {{aff_age}} years, {{aff_rel}} of the applicant {{pname}}, do hereby solemnly affirm on oath that the contents of the above application are true and correct to the best of my knowledge and belief.'],['p','DEPONENT']],
abail:[['h','INDEX'],['t','<table><tr><th>Sl.No.</th><th>Particulars</th><th>Annex.</th><th>Page</th></tr><tr><td>1.</td><td>Synopsis</td><td></td><td></td></tr><tr><td>2.</td><td>Application U/s. 482 of the Bharatiya Nagarik Suraksha Sanhita, 2023 with Certificate</td><td></td><td></td></tr><tr><td>3.</td><td>Affidavit</td><td></td><td></td></tr><tr><td>4.</td><td>Certified copy of the order dated {{order_date}}</td><td>A-1</td><td></td></tr><tr><td>5.</td><td>Copy of FIR dated {{fir_date}}</td><td>A-2</td><td></td></tr><tr><td>6.</td><td>Vakalatnama</td><td></td><td></td></tr></table>'],['sig',['{{place}}','Date: {{date}}','{{counsel}}','Counsel for the Applicant']],['h','IN THE HIGH COURT OF CHHATTISGARH AT BILASPUR'],['h','M.Cr.C.(A) No. ________ of ______'],['p','APPLICANT : {{pname}}'],['h','VERSUS'],['p','NON-APPLICANT : State of Chhattisgarh'],['h','SYNOPSIS'],['p','{{story}}'],['h','LIST OF DATES AND EVENTS'],['t','<table><tr><th>Particulars</th><th>Details</th></tr><tr><td>B.A. No.</td><td>{{sess_ba_no}}</td></tr><tr><td>Crime No.</td><td>{{crime_no}}</td></tr><tr><td>Police Station</td><td>{{ps}}, District {{district}} (C.G.)</td></tr><tr><td>Offence U/s.</td><td>{{sections}}</td></tr><tr><td>Status</td><td>{{stage}}</td></tr></table>'],['sig',['{{place}}','Date: {{date}}','{{counsel}}','Counsel for the Applicant']],['h','IN THE HIGH COURT OF CHHATTISGARH AT BILASPUR'],['h','M.Cr.C.(A) No. ________ of ______'],['p','APPLICANT : {{pname}}, S/o {{pfather}}, aged about {{page}} years, R/o {{paddr}}, P.O. {{po}}, P.S. {{ps_addr}}, PIN {{pin}}.'],['h','VERSUS'],['p','NON-APPLICANT : State of Chhattisgarh, through Station House Officer, P.S. {{ps}}, District {{district}} (C.G.)'],['h','PART A: CASE DETAILS'],['t','<table><tr><th>Particulars</th><th>Details</th></tr><tr><td>FIR No. &amp; Date</td><td>{{crime_no}} / {{fir_no}}, {{fir_date}}</td></tr><tr><td>Police Station</td><td>{{ps}}, District {{district}} (C.G.)</td></tr><tr><td>Sections invoked</td><td>{{sections}}</td></tr></table>'],['h','PART B: CUSTODY &amp; PROCEDURAL COMPLIANCE'],['t','<table><tr><th>Particulars</th><th>Details</th></tr><tr><td>Date of arrest</td><td>N/A</td></tr><tr><td>Total custody undergone</td><td>N/A</td></tr></table>'],['h','PART C: STATUS OF TRIAL'],['t','<table><tr><th>Particulars</th><th>Details</th></tr><tr><td>Stage of proceedings</td><td>{{stage}}</td></tr><tr><td>Witnesses cited in charge sheet</td><td>N/A</td></tr><tr><td>Prosecution witnesses examined</td><td>N/A</td></tr></table>'],['h','PART D: CRIMINAL ANTECEDENTS'],['t','<table><tr><th>Particulars</th><th>Details</th></tr><tr><td>Criminal antecedents</td><td>{{antec_txt}}</td></tr></table>'],['h','PART E: PREVIOUS BAIL APPLICATIONS'],['t','<table><tr><th>Particulars</th><th>Details</th></tr><tr><td>Previous bail applications</td><td>Nil</td></tr><tr><td>Court / case no. / outcome</td><td>Order dated {{order_date}} of {{sess_court}} in B.A. {{sess_ba_no}}</td></tr></table>'],['h','PART F: COERCIVE PROCESS'],['t','<table><tr><th>Particulars</th><th>Details</th></tr><tr><td>Non-bailable warrant issued</td><td>No</td></tr><tr><td>Declared proclaimed offender</td><td>No</td></tr></table>'],['p','The above named applicant most humbly and respectfully begs to submit as under:-'],['p','1. That, the applicant preferred an application under Section 482 of BNSS for anticipatory bail before the {{sess_court}}, which was rejected vide order dated {{order_date}} in B.A. No. {{sess_ba_no}}. Certified copy of the order dated {{order_date}} is filed as ANNEXURE A-1.'],['p','2. That, this is the first bail application before this Hon’ble Court. No other application of the nature is pending before this Hon’ble Court or before the Court below.'],['p','3. That, the applicant is apprehending arrest in connection with Crime No. {{crime_no}} registered at Police Station {{ps}}, District {{district}} (C.G.) for the alleged offences punishable under {{sections}}.'],['p','4. {{antec_txt}}'],['p','5. PROSECUTION STORY: {{story}} Copy of FIR dated {{fir_date}} is filed as ANNEXURE A-2.'],['h','6. GROUNDS'],['p','6.1 {{grounds_txt}}'],['p','7. That, the applicant is a permanent resident as mentioned in the cause title and is ready to abide by all conditions imposed by this Hon’ble Court.'],['h','PRAYER'],['p','It is therefore prayed that this Hon’ble Court may kindly be pleased to grant anticipatory bail to the applicant in Crime No. {{crime_no}}, in the interest of justice.'],['sig',['{{place}}','Date: {{date}}','{{counsel}}','Counsel for the Applicant']],['h','CERTIFICATE'],['p','It is certified that due care has been taken in the case to comply with the provisions of Chhattisgarh High Court Rules.'],['sig',['{{place}}','Date: {{date}}','{{counsel}}','Counsel for the Applicant']],['h','AFFIDAVIT'],['p','I, {{pname}} S/o {{pfather}}, aged about {{page}} years, R/o {{paddr}}, P.O. {{po}}, P.S. {{ps_addr}}, PIN {{pin}}, do hereby state on oath as under:-'],['p','1. That, this is the first bail application of the applicant before this Hon’ble Court; no other application of the nature is pending before the Hon’ble Supreme Court, this Hon’ble Court or the Court below.'],['p','2. That, I am the applicant and fully conversant with the facts of the case.'],['p','3. That, I have engaged {{counsel}}, Advocate, as my counsel to move and argue the bail application on my behalf.'],['p','4. That, the statement of facts in the bail application is true to my personal knowledge.'],['p','DEPONENT']],
general:[['h','IN THE HIGH COURT OF CHHATTISGARH AT BILASPUR'],['p','']],
wpc:[['h','INDEX'],['t','<table><tr><th>Sr.</th><th>Particulars</th><th>Annex.</th><th>Page</th></tr><tr><td>1</td><td>Synopsis</td><td></td><td>A</td></tr><tr><td>2</td><td>Writ petition under Article 226/227 with affidavit, certificate</td><td></td><td></td></tr><tr><td>3</td><td>Copy of the impugned order / document</td><td>P/1</td><td></td></tr><tr><td>4</td><td>Vakalatnama</td><td></td><td></td></tr></table>'],['sig',['{{place}}','Date: {{date}}','{{counsel}}','Counsel for the Petitioner']],['h','IN THE HIGH COURT OF CHHATTISGARH AT BILASPUR'],['h','Writ Petition (C) No. ________ of ______'],['p','PETITIONER : {{pname}}'],['h','VERSUS'],['p','RESPONDENTS : {{resp_short}}'],['h','SYNOPSIS'],['p','{{facts_txt}}'],['h','DATE AND EVENTS'],['t','<table><tr><th>Date</th><th>Events</th></tr><tr><td></td><td></td></tr><tr><td></td><td></td></tr></table>'],['sig',['{{place}}','Date: {{date}}','{{counsel}}','Counsel for the Petitioner']],['h','IN THE HIGH COURT OF CHHATTISGARH AT BILASPUR'],['h','Writ Petition (C) No. ________ of ______'],['p','PETITIONER : {{pname}}, S/o {{pfather}}, aged about {{page}} years, Occupation – {{occ}}, R/o {{paddr}}, P.O. {{po}}, P.S. {{ps_addr}}, PIN {{pin}}.'],['h','VERSUS'],['p','RESPONDENTS : {{resp}}'],['p','(Matter arising from District: {{district}})'],['h','WRIT PETITION UNDER ARTICLE 226/227 OF THE CONSTITUTION OF INDIA'],['p','The petitioner most humbly begs to submit as under:-'],['p','1. Particulars of the petitioner(s): As stated in the cause title.'],['p','2. Particulars of the respondent(s): As stated in the cause title.'],['p','3. Particulars of the cause/order against which the petition is made, subject matter in brief: {{order_txt}}'],['p','4. Whether caveat filed, if yes, whether copy of the petition supplied to the caveator: No caveat has been filed to the knowledge of the petitioner.'],['p','5. Details of remedies exhausted: {{remedy_txt}}'],['p','6. Matter not previously filed or pending with any other court of law: {{prev_txt}}'],['p','7. Delay, if any, in filing the petition: There is no delay in filing the instant petition.'],['h','8. Facts of the case'],['p','8.1 That, the petitioner is a citizen of India and is entitled to all rights guaranteed by the Constitution of India.'],['p','8.2 {{facts_txt}}'],['h','9. Grounds (distinct grounds to be raised separately)'],['p','9.1 {{grounds_txt}}'],['h','10. Relief(s) sought'],['p','10.1 That, this Hon’ble Court may call for the entire records of the case.'],['p','10.2 {{relief_txt}}'],['p','10.3 That, any other relief which this Hon’ble Court deems fit may be granted along with costs.'],['p','An affidavit is filed herewith in support of this petition.'],['sig',['{{place}}','Date: {{date}}','{{counsel}}','Counsel for the Petitioner']],['h','CERTIFICATE'],['p','It is certified that due care has been taken to comply with the Chhattisgarh High Court Rules.'],['p','Typed by: ____________ (capacity: ____________)'],['sig',['{{place}}','Date: {{date}}','{{counsel}}','Counsel for the Petitioner']],['h','IN THE HIGH COURT OF CHHATTISGARH AT BILASPUR'],['h','Writ Petition (C) No. ________ of ______'],['p','PETITIONER : {{pname}}'],['h','VERSUS'],['p','RESPONDENTS : {{resp_short}}'],['h','AFFIDAVIT'],['p','I, {{pname}}, S/o {{pfather}}, aged about {{page}} years, Occupation – {{occ}}, R/o {{paddr}}, P.O. {{po}}, P.S. {{ps_addr}}, PIN {{pin}}, do hereby state on oath as under:-'],['p','1. That, I am the petitioner in the instant writ petition and I am fully conversant with the facts and circumstances of the case.'],['p','2. That, the accompanying writ petition has been drafted under my instructions and I have understood the same.'],['p','3. That, the contents of paras 1 to 10 of the writ petition are true and correct to the best of my knowledge.'],['p','DEPONENT'],['h','VERIFICATION'],['p','I, {{pname}}, the above named deponent, do hereby verify that the contents of the affidavit and paras 1 to 3 above are true and correct to the best of my knowledge and belief.'],['p','Signed and verified on ______________ at Bilaspur (C.G.).'],['p','DEPONENT']],
pil:[['h','INDEX'],['t','<table><tr><th>Sr.</th><th>Particulars</th><th>Annex.</th><th>Page</th></tr><tr><td>1</td><td>Synopsis</td><td></td><td>A</td></tr><tr><td>2</td><td>Writ petition under Article 226/227 with affidavit, certificate</td><td></td><td></td></tr><tr><td>3</td><td>Copy of the impugned order / document</td><td>P/1</td><td></td></tr><tr><td>4</td><td>Vakalatnama</td><td></td><td></td></tr></table>'],['sig',['{{place}}','Date: {{date}}','{{counsel}}','Counsel for the Petitioner']],['h','IN THE HIGH COURT OF CHHATTISGARH AT BILASPUR'],['h','Writ Petition (PIL) No. ________ of ______'],['p','({{pil_subject}})'],['p','PETITIONER : {{pname}}'],['h','VERSUS'],['p','RESPONDENTS : {{resp_short}}'],['h','SYNOPSIS'],['p','{{facts_txt}}'],['h','DATE AND EVENTS'],['t','<table><tr><th>Date</th><th>Events</th></tr><tr><td></td><td></td></tr><tr><td></td><td></td></tr></table>'],['sig',['{{place}}','Date: {{date}}','{{counsel}}','Counsel for the Petitioner']],['h','IN THE HIGH COURT OF CHHATTISGARH AT BILASPUR'],['h','Writ Petition (PIL) No. ________ of ______'],['p','({{pil_subject}})'],['p','PETITIONER : {{pname}}, S/o {{pfather}}, aged about {{page}} years, Occupation – {{occ}}, R/o {{paddr}}, P.O. {{po}}, P.S. {{ps_addr}}, PIN {{pin}}.'],['h','VERSUS'],['p','RESPONDENTS : {{resp}}'],['p','(Matter arising from District: {{district}})'],['h','WRIT PETITION UNDER ARTICLE 226/227 OF THE CONSTITUTION OF INDIA'],['p','The petitioner most humbly begs to submit as under:-'],['p','1. Particulars of the petitioner(s): As stated in the cause title.'],['p','2. Particulars of the respondent(s): As stated in the cause title.'],['p','3. Particulars of the cause/order against which the petition is made, subject matter in brief: {{order_txt}}'],['p','3A. Public interest involved and locus of the petitioner: {{interest}}'],['p','4. Whether caveat filed, if yes, whether copy of the petition supplied to the caveator: No caveat has been filed to the knowledge of the petitioner.'],['p','5. Details of remedies exhausted: {{remedy_txt}}'],['p','6. Matter not previously filed or pending with any other court of law: {{prev_txt}}'],['p','7. Delay, if any, in filing the petition: There is no delay in filing the instant petition.'],['h','8. Facts of the case'],['p','8.1 That, the petitioner is a citizen of India and is entitled to all rights guaranteed by the Constitution of India.'],['p','8.2 {{facts_txt}}'],['h','9. Grounds (distinct grounds to be raised separately)'],['p','9.1 {{grounds_txt}}'],['h','10. Relief(s) sought'],['p','10.1 That, this Hon’ble Court may call for the entire records of the case.'],['p','10.2 {{relief_txt}}'],['p','10.3 That, any other relief which this Hon’ble Court deems fit may be granted along with costs.'],['p','An affidavit is filed herewith in support of this petition.'],['sig',['{{place}}','Date: {{date}}','{{counsel}}','Counsel for the Petitioner']],['h','CERTIFICATE'],['p','It is certified that due care has been taken to comply with the Chhattisgarh High Court Rules.'],['p','Typed by: ____________ (capacity: ____________)'],['sig',['{{place}}','Date: {{date}}','{{counsel}}','Counsel for the Petitioner']],['h','IN THE HIGH COURT OF CHHATTISGARH AT BILASPUR'],['h','Writ Petition (PIL) No. ________ of ______'],['p','({{pil_subject}})'],['p','PETITIONER : {{pname}}'],['h','VERSUS'],['p','RESPONDENTS : {{resp_short}}'],['h','AFFIDAVIT'],['p','I, {{pname}}, S/o {{pfather}}, aged about {{page}} years, Occupation – {{occ}}, R/o {{paddr}}, P.O. {{po}}, P.S. {{ps_addr}}, PIN {{pin}}, do hereby state on oath as under:-'],['p','1. That, I am the petitioner in the instant writ petition and I am fully conversant with the facts and circumstances of the case.'],['p','2. That, the accompanying writ petition has been drafted under my instructions and I have understood the same.'],['p','3. That, the contents of paras 1 to 10 of the writ petition are true and correct to the best of my knowledge.'],['p','DEPONENT'],['h','VERIFICATION'],['p','I, {{pname}}, the above named deponent, do hereby verify that the contents of the affidavit and paras 1 to 3 above are true and correct to the best of my knowledge and belief.'],['p','Signed and verified on ______________ at Bilaspur (C.G.).'],['p','DEPONENT']]};
const bailFields=SPEC.bail[0].f,previousBailIndex=bailFields.findIndex(f=>f.k==='bprev');
bailFields.splice(previousBailIndex,0,{k:'sess_court',l:'Sessions Court which rejected bail'},{k:'sess_ba_no',l:'Lower court bail application no.'},{k:'order_date',l:'Date of lower court order'},{k:'stage',l:'Investigation / charge-sheet status'});
bailFields.push({k:'antec',l:'Criminal antecedent except this case?',t:'yn',y:[{k:'antec_det',l:'Antecedent details',t:'area'}],n:[]});
T.bail=[
 ['h','IN THE HON’BLE HIGH COURT OF CHHATTISGARH AT BILASPUR'],
 ['h','M.Cr.C. No. ________ / ________'],
 ['p','APPLICANT (IN-JAIL) : {{pname}}, S/o. {{pfather}}, aged about {{page}} years, R/o {{paddr}}, P.S. {{ps_addr}}, District {{district}} (C.G.).'],
 ['h','VERSUS'],
 ['p','NON-APPLICANT : State of Chhattisgarh, through Station House Officer, P.S. {{ps}}, District {{district}} (C.G.).'],
 ['h','APPLICATION U/S. 483 OF BNSS'],
 ['t','<table><tr><th>Particulars</th><th>Details</th></tr><tr><td>B.A. No.</td><td>{{sess_ba_no}}</td></tr><tr><td>Crime No.</td><td>{{crime_no}}</td></tr><tr><td>Date of order</td><td>{{order_date}}</td></tr><tr><td>Date of arrest</td><td>{{arrest_date}}</td></tr><tr><td>P.S.</td><td>{{ps}}, District {{district}} (C.G.)</td></tr><tr><td>Offence U/S</td><td>{{sections}}</td></tr><tr><td>Status</td><td>{{stage}}</td></tr></table>'],
 ['p','The applicant named above respectfully begs to submit as under:'],
 ['p','1. {{bprev_txt}} The present application arises out of Crime No. {{crime_no}} registered at P.S. {{ps}}, District {{district}} (C.G.), for the offences under {{sections}}.'],
 ['p','2. That, the applicant had preferred an application for release on bail before the {{sess_court}}, which was dismissed vide order dated {{order_date}} passed in Bail Application No. {{sess_ba_no}}. A copy of the said order is filed herewith as Annexure A-1.'],
 ['p','3. That, during investigation the applicant was arrested on {{arrest_date}} and is in judicial custody. The charge-sheet status is: {{stage}}.'],
 ['p','4. That, the affidavit has been given by {{aff_rel}} of the applicant, namely {{aff_name}}, aged about {{aff_age}} years, who is fully conversant with the facts of the case and authorized by the applicant to move this application for bail.'],
 ['p','4(a). {{antec_txt}}'],
 ['h','5. PROSECUTION STORY'],
 ['p','5.1 {{story}} A copy of the FIR is filed herewith as Annexure A-2.'],
 ['h','6. GROUNDS'],
 ['p','6.1 {{grounds_txt}}'],
 ['p','7. That, the applicant is a permanent resident of the address given in the cause title and there is no likelihood of absconding or tampering with evidence.'],
 ['p','8. That, the applicant is ready and willing to furnish adequate surety and abide by all conditions imposed by this Hon’ble Court, including regular appearance before the trial Court.'],
 ['h','PRAYER'],
 ['p','It is therefore prayed that this Hon’ble Court may kindly be pleased to allow this application and grant bail to the applicant in Crime No. {{crime_no}}.'],
 ['sig',['{{place}}','Date: {{date}}','{{counsel}}','Counsel for the Applicant']],
 ['pb'],
 ['h','AFFIDAVIT'],
 ['p','I, {{aff_name}}, aged about {{aff_age}} years, {{aff_rel}} of the applicant {{pname}}, do hereby solemnly affirm on oath as under:'],
 ['p','1. That, I am fully conversant with the facts of the case and competent to swear this affidavit.'],
 ['p','2. That, the contents of the accompanying bail application are true and correct to my knowledge and belief.'],
 ['p','DEPONENT'],
 ['h','VERIFICATION'],
 ['p','Verified at {{place}} on {{date}} that the contents above are true and correct to my knowledge and belief.'],
 ['p','DEPONENT'],
 ['pb'],
 ...titleBlock('M.Cr.C. No. {{case_no}}','APPLICANT','{{pname}}','NON-APPLICANT','State of Chhattisgarh'),
 ['h','VAKALATNAMA'],
 ['p','I, {{pname}}, the above named applicant, appoint {{counsel}} (Advocate) to appear, act and conduct this matter on my behalf.'],
 ['sig',['{{place}}','Date: {{date}}','{{counsel}}','Counsel for the Applicant']]
];
function titleBlock(caseTitle,partyRole='PETITIONER',party='{{pname}}',respondentRole='RESPONDENTS',respondent='{{resp_short}}'){
 return [['h','IN THE HIGH COURT OF CHHATTISGARH AT BILASPUR'],['h',caseTitle],['p',partyRole+' : '+party],['h','VERSUS'],['p',respondentRole+' : '+respondent]]
}
function signature(role){return['sig',['{{place}}','Date: {{date}}','{{counsel}}','Counsel for '+role]]}
function writTemplate(caseTitle,petitionTitle,pil){
 const dateEvent=caseTitle.includes('(S)')?'<table><tr><th>Date</th><th>Events</th></tr><tr><td>{{appt_date}}</td><td>Initial appointment as {{post}}.</td></tr><tr><td>{{order_date}}</td><td>Impugned order passed by {{order_by}}.</td></tr></table>':'<table><tr><th>Date</th><th>Events</th></tr><tr><td></td><td></td></tr><tr><td></td><td></td></tr></table>';
 const out=[
  ...titleBlock(caseTitle),
  ['h','INDEX'],
  ['t','<table><tr><th>Sr. No.</th><th>Particulars</th><th>Annex.</th><th>Page No.</th></tr><tr><td>1</td><td>Synopsis</td><td></td><td></td></tr><tr><td>2</td><td>'+petitionTitle+' with certificate and affidavit</td><td></td><td></td></tr><tr><td>3</td><td>Copy of the impugned order dated {{order_date}}</td><td>P/1</td><td></td></tr><tr><td>4</td><td>Application for interim relief with affidavit</td><td></td><td></td></tr><tr><td>5</td><td>Vakalatnama</td><td></td><td></td></tr></table>'],
  signature('the Petitioner'),
  ['pb'],
  ...titleBlock(caseTitle),
  ['h','SYNOPSIS'],['p','{{facts_txt}}'],['h','DATE AND EVENTS'],['t',dateEvent],
  signature('the Petitioner'),
  ['pb'],
  ...titleBlock(caseTitle,'PETITIONER','{{pname}}, S/o {{pfather}}, aged about {{page}} years, Occupation – {{occ}}, R/o {{paddr}}, P.O. {{po}}, P.S. {{ps_addr}}, PIN {{pin}}.','RESPONDENTS','{{resp}}'),
  ['h',petitionTitle],
  ['p','The petitioner most humbly begs to submit as under:-'],
  ['p','1. PARTICULARS OF THE PETITIONER: As stated in the cause title.'],
  ['p','2. PARTICULARS OF THE RESPONDENTS: As stated in the cause title.'],
  ['p','3. PARTICULARS OF THE CAUSE / ORDER CHALLENGED: {{order_txt}}'],
  ...(pil?[['p','3A. PUBLIC INTEREST AND LOCUS OF THE PETITIONER: {{interest}}']]:[]),
  ['p','4. WHETHER CAVEAT HAS BEEN FILED: {{caveat_detail}}'],
  ['p','5. DETAILS OF REMEDIES EXHAUSTED: {{remedy_txt}}'],
  ['p','6. MATTER NOT PREVIOUSLY FILED OR PENDING: {{prev_txt}}'],
  ['p','7. DELAY, IF ANY, IN FILING: {{delay_detail}}'],
  ['h','8. FACTS OF THE CASE'],['p','8.1 {{facts_txt}}'],
  ['h','9. GROUNDS'],['p','9.1 {{grounds_txt}}'],
  ['h','10. RELIEF(S) SOUGHT'],['p','10.1 {{relief_txt}}'],
  ['p','An affidavit in support of this petition is filed herewith.'],
  signature('the Petitioner'),
  ['h','CERTIFICATE'],['p','It is certified that due care has been taken in the case to comply with the provisions of the Chhattisgarh High Court Rules.'],
  signature('the Petitioner'),
  ['pb'],
  ...titleBlock(caseTitle),
  ['h','AFFIDAVIT'],
  ['p','I, {{pname}}, S/o {{pfather}}, aged about {{page}} years, R/o {{paddr}}, do hereby affirm on oath as under:-'],
  ['p','1. That, I am the petitioner in the instant matter and am fully conversant with its facts and circumstances.'],
  ['p','2. That, the accompanying petition has been drafted under my instructions and I have understood its contents.'],
  ['p','3. That, the contents of the petition are true and correct to the best of my knowledge and belief.'],
  ['p','DEPONENT'],['h','VERIFICATION'],['p','Verified at {{place}} on {{date}} that the contents above are true and correct to my knowledge and belief.'],['p','DEPONENT'],
  ['pb'],
  ...titleBlock(caseTitle),
  ['h','APPLICATION FOR INTERIM RELIEF'],
  ['p','The petitioner respectfully submits that {{interim_facts}}'],
  ['h','PRAYER'],['p','It is therefore prayed that this Hon’ble Court may kindly {{interim_prayer}}.'],
  signature('the Petitioner'),
  ['pb'],
  ...titleBlock(caseTitle),
  ['h','AFFIDAVIT IN SUPPORT OF INTERIM APPLICATION'],
  ['p','I, {{pname}}, do hereby affirm that the statements in the accompanying interim application are true and correct to the best of my knowledge and belief.'],
  ['p','DEPONENT'],['h','VERIFICATION'],['p','Verified at {{place}} on {{date}}.'],['p','DEPONENT'],
  ['pb'],...titleBlock(caseTitle),['h','VAKALATNAMA'],['p','I, {{pname}}, the above named petitioner, appoint {{counsel}} (Advocate) to appear, act and conduct this matter on my behalf.'],signature('the Petitioner')
 ];
 return out
}
T.service=writTemplate('Writ Petition (S) No. {{case_no}}','WRIT PETITION UNDER ARTICLE 226 OF THE CONSTITUTION OF INDIA',false);
T.wpc=writTemplate('Writ Petition (C) No. {{case_no}}','WRIT PETITION UNDER ARTICLE 226 OF THE CONSTITUTION OF INDIA',false);
T.pil=writTemplate('Writ Petition (PIL) No. {{case_no}}','WRIT PETITION UNDER ARTICLE 226 OF THE CONSTITUTION OF INDIA',true);
T.bail=[
 ['h','INDEX'],
 ['t','<table><tr><th>Sr. No.</th><th>Particulars</th><th>Annex.</th><th>Page No.</th></tr><tr><td>1</td><td>Synopsis</td><td></td><td></td></tr><tr><td>2</td><td>Bail application under Section 483 of BNSS with affidavit</td><td></td><td></td></tr><tr><td>3</td><td>Copy of bail rejection order dated {{order_date}}</td><td>A-1</td><td></td></tr><tr><td>4</td><td>Copy of FIR</td><td>A-2</td><td></td></tr><tr><td>5</td><td>Vakalatnama</td><td></td><td></td></tr></table>'],
 signature('the Applicant'),
 ['pb'],
 ...titleBlock('M.Cr.C. No. {{case_no}}','APPLICANT','{{pname}}','NON-APPLICANT','State of Chhattisgarh'),
 ['h','SYNOPSIS'],['p','{{story}}'],['h','LIST OF DATES AND EVENTS'],
 ['t','<table><tr><th>Date / Particular</th><th>Details</th></tr><tr><td>Crime No.</td><td>{{crime_no}}</td></tr><tr><td>Police Station</td><td>{{ps}}, District {{district}}</td></tr><tr><td>Offence sections</td><td>{{sections}}</td></tr><tr><td>Arrest date</td><td>{{arrest_date}}</td></tr><tr><td>Lower court order</td><td>{{order_date}}</td></tr></table>'],
 signature('the Applicant'),
 ['pb'],
 ...titleBlock('M.Cr.C. No. {{case_no}}','APPLICANT (IN-JAIL)','{{pname}}, S/o {{pfather}}, aged about {{page}} years, R/o {{paddr}}, P.S. {{ps_addr}}, District {{district}} (C.G.)','NON-APPLICANT','State of Chhattisgarh, through Station House Officer, P.S. {{ps}}, District {{district}} (C.G.)'),
 ['h','APPLICATION U/S. 483 OF BNSS'],
 ['t','<table><tr><th>Particulars</th><th>Details</th></tr><tr><td>B.A. No.</td><td>{{sess_ba_no}}</td></tr><tr><td>Crime No.</td><td>{{crime_no}}</td></tr><tr><td>Date of order</td><td>{{order_date}}</td></tr><tr><td>Date of arrest</td><td>{{arrest_date}}</td></tr><tr><td>Police station</td><td>{{ps}}, District {{district}} (C.G.)</td></tr><tr><td>Offence U/S</td><td>{{sections}}</td></tr><tr><td>Status</td><td>{{stage}}</td></tr></table>'],
 ['p','The applicant named above respectfully begs to submit as under:-'],
 ['p','1. {{bprev_txt}} The present application arises out of Crime No. {{crime_no}} registered at P.S. {{ps}}, District {{district}} (C.G.), for offences under {{sections}}.'],
 ['p','2. That, the applicant’s earlier bail application before {{sess_court}} was decided on {{order_date}} in Bail Application No. {{sess_ba_no}}. A copy of the order is filed as Annexure A-1.'],
 ['p','3. That, the applicant was arrested on {{arrest_date}} and is in judicial custody. The charge-sheet status is {{stage}}.'],
 ['p','4. That, the affidavit is given by {{aff_rel}}, namely {{aff_name}}, aged about {{aff_age}} years, who is conversant with the facts and authorized to move this application.'],
 ['p','4(a). {{antec_txt}}'],
 ['h','5. PROSECUTION STORY'],['p','5.1 {{story}} A copy of the FIR is filed as Annexure A-2.'],
 ['h','6. GROUNDS'],['p','6.1 {{grounds_txt}}'],
 ['p','7. That, the applicant is a permanent resident at the address stated above and there is no likelihood of absconding or tampering with evidence.'],
 ['p','8. That, the applicant is ready and willing to furnish adequate surety and abide by conditions imposed by this Hon’ble Court.'],
 ['h','PRAYER'],['p','It is therefore prayed that this Hon’ble Court may kindly grant bail to the applicant in Crime No. {{crime_no}}.'],
 signature('the Applicant'),
 ['pb'],
 ...titleBlock('M.Cr.C. No. {{case_no}}','APPLICANT','{{pname}}','NON-APPLICANT','State of Chhattisgarh'),
 ['h','AFFIDAVIT'],
 ['p','I, {{aff_name}}, aged about {{aff_age}} years, {{aff_rel}} of the applicant {{pname}}, do hereby solemnly affirm on oath as under:-'],
 ['p','1. That, I am fully conversant with the facts of the case and competent to swear this affidavit.'],
 ['p','2. That, the contents of the accompanying bail application are true and correct to the best of my knowledge and belief.'],
 ['p','DEPONENT'],['h','VERIFICATION'],['p','Verified at {{place}} on {{date}} that the contents above are true and correct to my knowledge and belief.'],['p','DEPONENT'],
 ['pb'],
 ...titleBlock('M.Cr.C. No. {{case_no}}','APPLICANT','{{pname}}','NON-APPLICANT','State of Chhattisgarh'),
 ['h','VAKALATNAMA'],['p','I, {{pname}}, the above named applicant, appoint {{counsel}} (Advocate) to appear, act and conduct this matter on my behalf.'],
 signature('the Applicant')
];
SPEC.abail[0].f.push({k:'provision',l:'Applicable provision (verify current law)'});
SPEC.abail[0].f.push({k:'bprev',l:'Earlier anticipatory bail application?',t:'yn',y:[{k:'bprev_court',l:'Where filed',t:'sel',o:['Sessions Court','High Court','Both']},{k:'bprev_det',l:'Case no. / result',t:'area'}],n:[]});
T.abail=[
 ...titleBlock('M.Cr.C.(A) No. {{case_no}}','APPLICANT','{{pname}}','NON-APPLICANT','State of Chhattisgarh'),
 ['h','INDEX'],['t','<table><tr><th>Sr. No.</th><th>Particulars</th><th>Annex.</th><th>Page No.</th></tr><tr><td>1</td><td>Synopsis and dates / events</td><td></td><td></td></tr><tr><td>2</td><td>Anticipatory bail application with certificate</td><td></td><td></td></tr><tr><td>3</td><td>Affidavit</td><td></td><td></td></tr><tr><td>4</td><td>Copy of order dated {{order_date}}</td><td>A-1</td><td></td></tr><tr><td>5</td><td>Copy of FIR dated {{fir_date}}</td><td>A-2</td><td></td></tr><tr><td>6</td><td>Vakalatnama</td><td></td><td></td></tr></table>'],signature('the Applicant'),
 ['pb'],...titleBlock('M.Cr.C.(A) No. {{case_no}}','APPLICANT','{{pname}}','NON-APPLICANT','State of Chhattisgarh'),
 ['h','SYNOPSIS'],['p','{{story}}'],['h','LIST OF DATES AND EVENTS'],
 ['t','<table><tr><th>Date / Particular</th><th>Details</th></tr><tr><td>Crime No.</td><td>{{crime_no}}</td></tr><tr><td>Police Station</td><td>{{ps}}, District {{district}}</td></tr><tr><td>Offence sections</td><td>{{sections}}</td></tr><tr><td>Lower court order</td><td>{{order_date}}</td></tr></table>'],signature('the Applicant'),
 ['pb'],...titleBlock('M.Cr.C.(A) No. {{case_no}}','APPLICANT','{{pname}}, S/o {{pfather}}, aged about {{page}} years, R/o {{paddr}}, P.S. {{ps_addr}}, District {{district}} (C.G.)','NON-APPLICANT','State of Chhattisgarh through Station House Officer, P.S. {{ps}}, District {{district}} (C.G.)'),
 ['h','APPLICATION FOR ANTICIPATORY BAIL UNDER {{provision}}'],
 ['p','1. That, the applicant apprehends arrest in connection with Crime No. {{crime_no}} registered at Police Station {{ps}}, District {{district}} for alleged offences under {{sections}}.'],
 ['p','2. That, this is the first application for anticipatory bail before this Hon’ble Court. {{bprev_txt}}'],
 ['p','3. That, the applicant has no criminal antecedent except as stated here: {{antec_txt}}'],
 ['h','PROSECUTION STORY'],['p','{{story}}'],['h','GROUNDS'],['p','{{grounds_txt}}'],
 ['h','PRAYER'],['p','It is therefore prayed that this Hon’ble Court may kindly grant anticipatory bail to the applicant in Crime No. {{crime_no}}.'],signature('the Applicant'),
 ['h','CERTIFICATE'],['p','It is certified that due care has been taken in the case to comply with the provisions of the Chhattisgarh High Court Rules.'],signature('the Applicant'),
 ['pb'],...titleBlock('M.Cr.C.(A) No. {{case_no}}','APPLICANT','{{pname}}','NON-APPLICANT','State of Chhattisgarh'),['h','AFFIDAVIT'],
 ['p','I, {{pname}}, do hereby affirm that the contents of the accompanying application are true and correct to the best of my knowledge and belief.'],['p','DEPONENT'],['h','VERIFICATION'],['p','Verified at {{place}} on {{date}}.'],['p','DEPONENT']
];
T.second_appeal=[
 ...titleBlock('Second Appeal No. {{case_no}}'),['h','INDEX'],
 ['t','<table><tr><th>Sr. No.</th><th>Particulars</th><th>Annex.</th><th>Page No.</th></tr><tr><td>1</td><td>Synopsis and dates / events</td><td></td><td></td></tr><tr><td>2</td><td>Second appeal with certificate and affidavit</td><td></td><td></td></tr><tr><td>3</td><td>Impugned judgment / decree</td><td>P/1</td><td></td></tr><tr><td>4</td><td>Vakalatnama</td><td></td><td></td></tr></table>'],signature('the Appellant'),
 ['pb'],...titleBlock('Second Appeal No. {{case_no}}'),['h','SYNOPSIS'],['p','{{facts_txt}}'],['h','DATE AND EVENTS'],['t','<table><tr><th>Date</th><th>Events</th></tr><tr><td></td><td></td></tr><tr><td></td><td></td></tr></table>'],signature('the Appellant'),
 ['pb'],...titleBlock('Second Appeal No. {{case_no}}','APPELLANT','{{pname}}, S/o {{pfather}}, aged about {{page}} years, R/o {{paddr}}.','RESPONDENTS','{{resp}}'),
 ['h','SECOND APPEAL'],['p','The appellant respectfully submits as under:-'],['h','FACTS OF THE CASE'],['p','{{facts_txt}}'],['h','GROUNDS'],['p','{{grounds_txt}}'],['h','PRAYER'],['p','{{relief_txt}}'],signature('the Appellant'),
 ['h','CERTIFICATE'],['p','It is certified that due care has been taken in the case to comply with the provisions of the Chhattisgarh High Court Rules.'],signature('the Appellant'),
 ['pb'],...titleBlock('Second Appeal No. {{case_no}}'),['h','AFFIDAVIT'],['p','I, {{pname}}, do hereby affirm that the contents of the accompanying appeal are true and correct to the best of my knowledge and belief.'],['p','DEPONENT'],['h','VERIFICATION'],['p','Verified at {{place}} on {{date}}.'],['p','DEPONENT']
];
T.condonation=[
 ...titleBlock('I.A. No. {{case_no}}','APPLICANT','{{pname}}','RESPONDENTS','{{resp_short}}'),['h','APPLICATION FOR CONDONATION OF DELAY IN FILING THE APPEAL'],
 ['p','The above named applicant most humbly and respectfully begs to submit as under:-'],['p','1. That, the applicant has filed the above-mentioned {{appeal_type}}, which is pending consideration before this Hon’ble Court.'],
 ['p','2. That, there is a delay of {{delay_days}} days in filing the appeal.'],['p','3. That, the delay occurred for the following reasons: {{delay_reason}}'],
 ['h','PRAYER'],['p','It is therefore prayed that this Hon’ble Court may kindly allow the application and condone the delay in filing the appeal.'],signature('the Applicant'),
 ['pb'],...titleBlock('I.A. No. {{case_no}}','APPLICANT','{{pname}}','RESPONDENTS','{{resp_short}}'),['h','INDEX'],
 ['t','<table><tr><th>Sr. No.</th><th>Particulars</th><th>Page No.</th></tr><tr><td>1</td><td>Application for condonation of delay</td><td></td></tr><tr><td>2</td><td>Affidavit in support</td><td></td></tr></table>'],signature('the Applicant'),
 ['pb'],...titleBlock('I.A. No. {{case_no}}','APPLICANT','{{pname}}','RESPONDENTS','{{resp_short}}'),['h','AFFIDAVIT'],
 ['p','I, {{pname}}, do hereby affirm that the contents of the accompanying delay application are true and correct to the best of my knowledge and belief.'],['p','DEPONENT'],['h','VERIFICATION'],['p','Verified at {{place}} on {{date}}.'],['p','DEPONENT']
];
T.interim=[
 ...titleBlock('Application No. {{case_no}}'),['h','APPLICATION FOR INTERIM RELIEF'],['p','The above named applicant respectfully submits as under:-'],['p','1. {{interim_facts}}'],['h','PRAYER'],['p','It is therefore prayed that this Hon’ble Court may kindly {{interim_prayer}}.'],signature('the Applicant'),
 ['pb'],...titleBlock('Application No. {{case_no}}'),['h','AFFIDAVIT IN SUPPORT'],['p','I, {{pname}}, do hereby affirm that the statements in the accompanying application are true and correct to the best of my knowledge and belief.'],['p','DEPONENT'],['h','VERIFICATION'],['p','Verified at {{place}} on {{date}}.'],['p','DEPONENT']
];
T.mcc=[
 ...titleBlock('M.C.C. No. {{case_no}}'),['h','APPLICATION FOR RESTORATION OF {{original_case}} DISMISSED FOR WANT OF PROSECUTION'],
 ['p','The applicant most humbly and respectfully submits as under:-'],['p','1. That, the present application seeks restoration of {{original_case}}, dismissed on {{dismissal_date}}.'],['p','2. That, the reason for non-appearance / dismissal is: {{restore_reason}}'],['p','3. That, the application is bona fide and made in the interest of justice.'],['p','An affidavit in support of this application is filed herewith.'],['h','PRAYER'],['p','It is therefore prayed that this Hon’ble Court may kindly {{relief_txt}}.'],signature('the Applicant'),
 ['h','CERTIFICATE'],['p','It is certified that due care has been taken in the case to comply with the provisions of the Chhattisgarh High Court Rules.'],signature('the Applicant'),
 ['pb'],...titleBlock('M.C.C. No. {{case_no}}'),['h','AFFIDAVIT'],['p','I, {{aff_name}}, aged about {{aff_age}} years, {{aff_rel}}, do hereby affirm that the accompanying restoration application is true and correct to the best of my knowledge and belief.'],['p','DEPONENT'],['h','VERIFICATION'],['p','Verified at {{place}} on {{date}}.'],['p','DEPONENT'],
 ['pb'],...titleBlock('M.C.C. No. {{case_no}}'),['h','INDEX'],['t','<table><tr><th>Sr. No.</th><th>Particulars</th><th>Annex.</th><th>Page No.</th></tr><tr><td>1</td><td>Application for restoration with certificate</td><td></td><td></td></tr><tr><td>2</td><td>Affidavit in support</td><td></td><td></td></tr><tr><td>3</td><td>Copy of dismissal order</td><td>A/1</td><td></td></tr><tr><td>4</td><td>Vakalatnama</td><td></td><td></td></tr></table>'],signature('the Applicant')
];
T.bail_objection=[
 ...titleBlock('M.Cr.C. No. {{case_no}}','APPLICANT','{{applicants}}','NON-APPLICANT','State of Chhattisgarh'),
 ['p','OBJECTOR : {{objector_name}}, {{objector_address}}'],['h','APPLICATION ON BEHALF OF THE OBJECTOR FOR RAISING OBJECTION TO THE BAIL APPLICATION'],
 ['p','The above named objector most humbly and respectfully begs to submit as under:-'],['p','1. That, the objector is a victim / affected person in the matter.'],['p','2. {{objection_facts}}'],
 ['h','PRAYER'],['p','It is therefore prayed that this Hon’ble Court may kindly {{relief_txt}}.'],signature('the Objector'),
 ['pb'],...titleBlock('M.Cr.C. No. {{case_no}}','APPLICANT','{{applicants}}','NON-APPLICANT','State of Chhattisgarh'),['p','OBJECTOR : {{objector_name}}'],['h','AFFIDAVIT'],
 ['p','I, {{aff_name}}, aged about {{aff_age}} years, {{aff_rel}} of the objector, do hereby affirm that the contents of the objection application are true and correct to the best of my knowledge and belief.'],['p','DEPONENT'],['h','VERIFICATION'],['p','Verified at {{place}} on {{date}}.'],['p','DEPONENT'],
 ['pb'],...titleBlock('M.Cr.C. No. {{case_no}}','APPLICANT','{{applicants}}','NON-APPLICANT','State of Chhattisgarh'),['h','INDEX'],
 ['t','<table><tr><th>Sr. No.</th><th>Particulars</th><th>Page No.</th></tr><tr><td>1</td><td>Application for raising objection to bail</td><td></td></tr><tr><td>2</td><td>Affidavit</td><td></td></tr><tr><td>3</td><td>Memo of appearance / Vakalatnama</td><td></td></tr></table>'],signature('the Objector')
];
T.covering_memo=[
 ...titleBlock('M.Cr.C. No. {{case_no}}','APPLICANT','{{pname}}','NON-APPLICANT','{{resp_short}}'),['h','COVERING MEMO'],
 ['p','{{memo_text}}'],['p','The document is filed herewith as Annexure {{annexure}}. It is prayed that it may kindly be taken on record.'],signature('the Applicant')
];
T.criminal_revision=[
 ...titleBlock('Criminal Revision No. {{case_no}}','APPLICANT','{{pname}}','RESPONDENT','{{resp_short}}'),['h','CRIMINAL REVISION UNDER {{provision}}'],
 ['h','IMPUGNED ORDERS'],['p','Trial court: {{trial_order}}'],['p','Appellate court: {{appeal_order}}'],
 ['h','FACTS OF THE CASE'],['p','{{facts_txt}}'],['h','GROUNDS'],['p','{{grounds_txt}}'],['h','PRAYER'],['p','{{relief_txt}}'],signature('the Applicant'),
 ['h','CERTIFICATE'],['p','It is certified that due care has been taken in the case to comply with the provisions of the Chhattisgarh High Court Rules.'],signature('the Applicant'),
 ['pb'],...titleBlock('Criminal Revision No. {{case_no}}','APPLICANT','{{pname}}','RESPONDENT','{{resp_short}}'),['h','INDEX'],
 ['t','<table><tr><th>Sr. No.</th><th>Particulars</th><th>Annex.</th><th>Page No.</th></tr><tr><td>1</td><td>Synopsis</td><td></td><td></td></tr><tr><td>2</td><td>Memo of criminal revision</td><td></td><td></td></tr><tr><td>3</td><td>Impugned judgment / order</td><td>P/1</td><td></td></tr><tr><td>4</td><td>Application for suspension / interim relief</td><td></td><td></td></tr><tr><td>5</td><td>Vakalatnama</td><td></td><td></td></tr></table>'],signature('the Applicant'),
 ['pb'],...titleBlock('Criminal Revision No. {{case_no}}','APPLICANT','{{pname}}','RESPONDENT','{{resp_short}}'),['h','SYNOPSIS'],['p','{{facts_txt}}'],signature('the Applicant'),
 ['pb'],...titleBlock('Criminal Revision No. {{case_no}}','APPLICANT','{{pname}}','RESPONDENT','{{resp_short}}'),['h','APPLICATION FOR SUSPENSION OF SENTENCE / INTERIM RELIEF'],['p','{{interim_facts}}'],['h','PRAYER'],['p','{{interim_prayer}}'],signature('the Applicant')
];
T.crmp=[
 ...titleBlock('Criminal Miscellaneous Petition No. {{case_no}}','PETITIONER','{{pname}}, S/o {{pfather}}, aged about {{page}} years, R/o {{paddr}}','RESPONDENTS','{{resp}}'),
 ['h','APPLICATION UNDER {{provision}}'],['p','Crime No. {{crime_no}}, FIR {{fir_no}}, Police Station {{ps}}, offences under {{sections}}.'],['p','Being aggrieved by the order dated {{order_date}} passed by {{order_by}}, the petitioner respectfully submits as under. A copy of the impugned order is filed as Annexure A-1.'],
 ['h','FACTS OF THE CASE'],['p','{{facts_txt}}'],['h','GROUNDS'],['p','{{grounds_txt}}'],['h','PRAYER'],['p','{{relief_txt}}'],signature('the Petitioner'),
 ['h','CERTIFICATE'],['p','It is certified that due care has been taken in the case to comply with the provisions of the Chhattisgarh High Court Rules.'],signature('the Petitioner'),
 ['pb'],...titleBlock('Criminal Miscellaneous Petition No. {{case_no}}'),['h','AFFIDAVIT'],['p','I, {{pname}}, do hereby affirm that the accompanying petition is true and correct to the best of my knowledge and belief.'],['p','DEPONENT'],['h','VERIFICATION'],['p','Verified at {{place}} on {{date}}.'],['p','DEPONENT']
];
T.contempt=[
 ...titleBlock('Contempt Case No. {{case_no}}'),['h','INDEX'],
 ['t','<table><tr><th>Sr. No.</th><th>Particulars</th><th>Annex.</th><th>Page No.</th></tr><tr><td>1</td><td>Synopsis</td><td></td><td></td></tr><tr><td>2</td><td>Contempt petition with affidavit</td><td></td><td></td></tr><tr><td>3</td><td>Order requiring compliance</td><td>C/1</td><td></td></tr><tr><td>4</td><td>Documents showing non-compliance</td><td>C/2</td><td></td></tr></table>'],signature('the Petitioner'),
 ['pb'],...titleBlock('Contempt Case No. {{case_no}}'),['h','SYNOPSIS'],['p','{{facts_txt}}'],signature('the Petitioner'),
 ['pb'],...titleBlock('Contempt Case No. {{case_no}}','PETITIONER','{{pname}}','RESPONDENTS','{{resp}}'),['h','CONTEMPT PETITION'],
 ['p','The petitioner respectfully submits that the order dated {{order_date}} required the respondents to do the following: {{order_txt}}'],
 ['h','FACTS OF NON-COMPLIANCE'],['p','{{facts_txt}}'],['h','PRAYER'],['p','{{relief_txt}}'],signature('the Petitioner'),
 ['pb'],...titleBlock('Contempt Case No. {{case_no}}','PETITIONER','{{pname}}','RESPONDENTS','{{resp}}'),
 ['h','AFFIDAVIT'],['p','I, {{pname}}, do hereby affirm that the facts stated in the petition are true and correct to the best of my knowledge and belief.'],['p','DEPONENT'],['h','VERIFICATION'],['p','Verified at {{place}} on {{date}}.'],['p','DEPONENT']
];
T.caveat=[
 ...titleBlock('Caveat Application No. {{case_no}}','PROPOSED PETITIONER','{{pname}}','PROPOSED RESPONDENTS','{{resp_short}}'),['h','CAVEAT APPLICATION'],
 ['p','The caveator apprehends that {{proposed_case}} may be instituted without notice to the caveator. The caveator requests that notice and an opportunity of hearing be given before any order is passed.'],signature('the Caveator'),
 ['pb'],...titleBlock('Caveat Application No. {{case_no}}','PROPOSED PETITIONER','{{pname}}','PROPOSED RESPONDENTS','{{resp_short}}'),['h','AFFIDAVIT'],
 ['p','I, {{aff_name}}, aged about {{aff_age}} years, {{aff_rel}} of the caveator, do hereby affirm that the contents of the caveat application are true and correct to the best of my knowledge and belief.'],['p','DEPONENT'],['h','VERIFICATION'],['p','Verified at {{place}} on {{date}}.'],['p','DEPONENT'],
 ['pb'],...titleBlock('Caveat Application No. {{case_no}}','PROPOSED PETITIONER','{{pname}}','PROPOSED RESPONDENTS','{{resp_short}}'),['h','VAKALATNAMA'],['p','I, {{pname}}, the above named caveator, appoint {{counsel}} (Advocate) to appear, act and conduct this matter on my behalf.'],signature('the Caveator')
];
T.affidavit=[
 ...titleBlock('Case No. {{case_no}}'),['h','AFFIDAVIT'],['p','I, {{aff_name}}, aged about {{aff_age}} years, {{aff_rel}}, resident of {{paddr}}, do hereby solemnly affirm on oath as under:-'],
 ['p','1. {{affidavit_text}}'],['p','2. That, the contents above are true and correct to the best of my knowledge and belief.'],['p','DEPONENT'],['h','VERIFICATION'],['p','Verified at {{place}} on {{date}} that the contents above are true and correct to my knowledge and belief.'],['p','DEPONENT']
];
T.vakalatnama=[
 ...titleBlock('Case No. {{case_no}}','PETITIONER','{{pname}}','RESPONDENTS','{{resp_short}}'),['h','VAKALATNAMA'],
 ['p','I, {{pname}}, the above named {{client_role}}, appoint {{counsel}} (Advocate) to appear, act and conduct this matter on my behalf, including filing petitions, affidavits and other necessary documents and taking steps required in the matter.'],
 ['p','This Vakalatnama is executed on {{execution_date}} at {{place}}.'],['p','Accepted subject to the above conditions.'],signature('the Client')
];
function stamp(el,kind){if(!el||el.nodeType!==1)return;if(!el.dataset.id){let m=0;E.querySelectorAll('[data-id]').forEach(x=>{const n=+String(x.dataset.id).replace(/\D/g,'')||0;if(n>m)m=n});el.dataset.id='b'+(m+1)}
 if(kind)el.dataset.kind=kind;else if(!el.dataset.kind){const s=(el.textContent||'').trim();el.dataset.kind=el.classList.contains('h')?'heading':el.tagName==='TABLE'?'table':/^8[ .]/.test(s)?'fact':/^9[ .]/.test(s)?'ground':/^10[ .]/.test(s)?'relief':'body'}}
function normalizePartyLines(root=E){root.querySelectorAll('p').forEach(p=>{
 if(p.querySelector('.party-name'))return;
 const text=p.textContent.trim(),m=text.match(/^(PROPOSED[- ]?(?:PETITIONER|RESPONDENTS?)|PETITIONER|APPLICANTS?|RESPONDENTS?|NON-APPLICANT|OBJECTOR)\s*:\s*/i);
 if(!m)return;
 let remove=m[0].length;const walker=document.createTreeWalker(p,NodeFilter.SHOW_TEXT),nodes=[];
 while(walker.nextNode())nodes.push(walker.currentNode);
 for(const node of nodes){if(!remove)break;const n=Math.min(remove,node.length);node.deleteData(0,n);remove-=n}
 const value=document.createElement('span');value.className='party-name';
 [...p.childNodes].forEach(node=>{if(node.nodeType===Node.TEXT_NODE&&!node.nodeValue.trim())node.remove()});
 while(p.firstChild)value.append(p.firstChild);
 const role=document.createElement('span');role.className='party-label';role.textContent=m[1].toUpperCase();
 const colon=document.createElement('span');colon.className='party-colon';colon.textContent=':';
 p.replaceChildren(role,colon,value);p.dataset.kind='cause-title';
})}
function tagLegalSections(){let section='';E.querySelectorAll('p').forEach(p=>{const text=p.textContent.trim().toLowerCase(),serial=text.match(/^(\d+(?:\.\d+)*)(?:\([a-z]\))?(?:[.)])?\s+/i),fixed=serial&&/^\d+$/.test(serial[1])&&Number(serial[1])>=1&&Number(serial[1])<=7;
 p.classList.toggle('numbered-paragraph',!!serial);p.classList.toggle('fixed-paragraph',!!fixed);
 if(p.classList.contains('page-break')){section='';return}if(/facts of the case/.test(text)){section='fact';return}if(/grounds/.test(text)){section='ground';return}if(/relief|prayer/.test(text)){section='relief';return}if(p.classList.contains('h')&&section){section='';return}if(p.classList.contains('signature')){section='';return}if(/^deponent$/i.test(text)){p.dataset.kind='deponent';return}if(/counsel for (the )?(petitioner|applicant)/i.test(text)){p.dataset.kind='counsel-signature';return}if(/^(place|date)\s*:/i.test(text)){p.dataset.kind='place-date';return}if(/^(applicant|petitioner)\s*:/.test(text)||/(?:applicant|petitioner)\s*$/.test(text)){p.dataset.kind='cause-title';return}if(section)p.dataset.kind=section});normalizePartyLines()}
function markFluidContent(){const nodes=[];const walk=document.createTreeWalker(E,NodeFilter.SHOW_TEXT);while(walk.nextNode())if(!walk.currentNode.parentElement.closest('.ph,.fluid'))nodes.push(walk.currentNode);const re=/\[[^\]\r\n]{2,100}\]|_{3,}/g;nodes.forEach(node=>{const text=node.nodeValue,matches=[...text.matchAll(re)];if(!matches.length)return;const fragment=document.createDocumentFragment();let offset=0;matches.forEach(match=>{if(match.index>offset)fragment.append(document.createTextNode(text.slice(offset,match.index)));const span=document.createElement('span');span.className='fluid';span.title='Likely placeholder: review and replace';span.textContent=match[0];fragment.append(span);offset=match.index+match[0].length});if(offset<text.length)fragment.append(document.createTextNode(text.slice(offset)));node.replaceWith(fragment)})}
function normalizeSignatureBlocks(){E.querySelectorAll('p').forEach(p=>{const copy=p.cloneNode(true);copy.querySelectorAll('br').forEach(br=>br.replaceWith('\n'));const lines=copy.textContent.replace(/\t+/g,'\n').split(/\r?\n| {4,}/).map(x=>x.trim()).filter(Boolean),role=lines.findIndex(x=>/^(counsel|advocate)\s+for\b/i.test(x));if(role<0||lines.length<2)return;let left=lines.filter(x=>/^(place|date)\b/i.test(x)),right=lines.filter(x=>!left.includes(x));if(!left.length){const count=Math.max(1,role-1);left=lines.slice(0,count);right=lines.slice(count)}p.replaceChildren();p.classList.add('signature');const add=(cls,items)=>{const span=document.createElement('span');span.className=cls;items.forEach((line,i)=>{if(i)span.append(document.createElement('br'));span.append(document.createTextNode(line))});p.append(span)};add('sig-left',left);add('sig-right',right)})}
function load(arr){
 if(arr[0]&&arr[0][0]==='h'&&/^INDEX$/i.test(String(arr[0][1]||''))){const raw=vals.documentType||vals.ctype||'general',type=raw==='service'?'wps':raw,label=ldb.LABEL[type]||'Proceeding',applicant=/^(?:bail|abail|crmp|criminal_appeal)$/.test(type)?'APPLICANT':'PETITIONER',respondent=applicant==='APPLICANT'?'NON-APPLICANT':'RESPONDENTS';arr=[...titleBlock(label+' No. __________ of __________',applicant,'{{pname}}',respondent,'{{resp_short}}'),...arr]}
 E.innerHTML='';tableTarget=null;tableTargetRow=null;
 arr.forEach(([t,x])=>{
  if(t==='p'&&/^\(Matter arising from District:/i.test(String(x)))return;
  if(t==='pb'){const p=document.createElement('p');p.className='page-break';p.textContent='— Page break —';stamp(p,'page-break');E.append(p);return}
  if(t==='t'){const d=document.createElement('div');d.innerHTML=importWordContent(x).html;[...d.children].forEach(el=>{stamp(el,el.classList.contains('h')?'heading':'body');E.append(el)});return}
  const p=document.createElement('p');
  if(t==='sig'){p.className='signature';p.innerHTML='<span class="sig-left">'+x[0]+'<br>'+x[1]+'</span><span class="sig-right">('+x[2]+')<br>'+x[3]+'</span>'}
  else{if(t==='h')p.className='h';p.innerText=x;if(t==='r'){p.dataset.kind='cause-title';p.style.textAlign='right'}}
  stamp(p,t==='h'?'heading':null);E.append(p)
 });
 let certificateSeen=false;
 [...E.children].forEach(el=>{
  const text=(el.textContent||'').trim();
  if(el.classList.contains('h')&&/^CERTIFICATE$/i.test(text))certificateSeen=true;
  const startsSection=/^(INDEX|SYNOPSIS|AFFIDAVIT|AFFIDAVIT IN SUPPORT|APPLICATION FOR INTERIM|INTERIM APPLICATION|VAKALATNAMA)$/i.test(text);
  const startsAfterCertificate=certificateSeen&&/^IN THE (?:HON['’]?BLE\s+)?HIGH COURT OF CHHATTISGARH/i.test(text);
  if(!startsSection&&!startsAfterCertificate)return;
  let anchor=el,previous=el.previousElementSibling,steps=0;
  while(previous&&steps++<8){
   if(previous.classList.contains('page-break'))return;
   if(/^IN THE (?:HON['’]?BLE\s+)?HIGH COURT OF CHHATTISGARH/i.test((previous.textContent||'').trim())){anchor=previous;break}
   if(previous.classList.contains('h')&&/^(INDEX|SYNOPSIS|AFFIDAVIT|APPLICATION FOR INTERIM|INTERIM APPLICATION|VAKALATNAMA)$/i.test((previous.textContent||'').trim()))break;
   previous=previous.previousElementSibling
  }
  if(anchor.previousElementSibling&&!anchor.previousElementSibling.classList.contains('page-break')){
   const pageBreak=document.createElement('p');pageBreak.className='page-break';pageBreak.textContent='— Page break —';stamp(pageBreak,'page-break');E.insertBefore(pageBreak,anchor)
  }
 });
 tagLegalSections();tokenize(E);cur=-1;sync();upd();renderPageContext()
}
function showEditor(){}
function setMT(){const b=$('#mTog').querySelector('span');if(b)b.textContent=showM?'Hide margins':'Show margins'}
async function showDashboard(){await flushSave();location.href='Library.html'}
let curRec=null;
function newDraft(type){const requested=type==='wps'?'service':type,kind=T[requested]?requested:'general',standalone=['interim','affidavit','vakalatnama'].includes(type);Object.keys(vals).forEach(k=>delete vals[k]);vals.ctype=kind;vals.documentType=type;pf=Object.assign({k:'cg'},PROF.cg);$('#prof').value='cg';showM=true;setMT();fillIns();load(standalone?[]:T[kind]);if(standalone)insertDocumentSection(type);side();$('#importNotice').style.display='none';applyPage();save()}
function captureDraft(){const c=E.cloneNode(true);c.querySelectorAll('.pbk').forEach(x=>x.remove());c.querySelectorAll('[contenteditable]').forEach(x=>x.removeAttribute('contenteditable'));c.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));return{format:'legal-drafter-draft',version:1,savedAt:new Date().toISOString(),values:Object.assign({},vals),page:Object.assign({},pf),showMargins:showM,html:c.innerHTML}}
function loadData(data){const d=validateDraft(data);Object.keys(vals).forEach(k=>delete vals[k]);Object.assign(vals,d.values);pf=d.page;showM=d.showMargins;E.innerHTML=d.html;if(E.querySelector('table'))E.innerHTML=importWordContent(E.innerHTML).html;tagLegalSections();cur=-1;[...E.children].forEach(el=>stamp(el));side();fillIns();setMT();sync();applyPage();if(P().length)pick(0)}
function editorPageUrl(type,id){const base=ldb.PAGE[type]||ldb.PAGE.general;return base+(base.includes('?')?'&':'?')+'id='+encodeURIComponent(id)}
async function retype(kind){const nt=kind==='service'?'wps':kind;if(!curRec||nt===curRec.type)return;clearTimeout(st);vals.documentType=nt;const rec=Object.assign({},curRec,{type:nt});rec.data=captureDraft();rec.updated=Date.now();try{await ldb.put(rec);await ldb.del(curRec.type,curRec.id);location.href=editorPageUrl(nt,rec.id)}catch(error){console.error('Could not move the draft to its document type',error);toast('Draft type could not be changed: '+error.message)}}
/* ---- Word export: keeps legal paper size and margins (Word section properties) ---- */
function wordHtml(){const g=PAPER[pf.paper],pt=x=>(x*28.3465).toFixed(1)+'pt',css=`@page WordSection1{size:${pt(g[0])} ${pt(g[1])};mso-page-orientation:portrait;margin:${pf.T}cm ${pf.R}cm ${pf.B}cm ${pf.L}cm;mso-header-margin:1.25cm;mso-footer-margin:1.25cm;mso-paper-source:0}
div.WordSection1{page:WordSection1}body{font-family:"${pf.font}","Mangal";font-size:${pf.size}pt}
p{margin:0 0 10pt;line-height:${Math.round(pf.lh*100)}%;text-align:justify;mso-pagination:widow-orphan}p.h{text-align:center;font-weight:bold;font-size:${pf.hd}pt}p.numbered-paragraph{padding-left:2.5em;text-indent:-2.5em;text-align:justify}p.fixed-paragraph{font-weight:bold}p.h.numbered-paragraph{text-align:left;text-decoration:underline}p.docx-grid-row{display:grid;gap:5px;align-items:start;text-align:left!important}p.docx-columns-2{grid-template-columns:minmax(120px,24%) minmax(0,1fr)}p.docx-columns-3{grid-template-columns:minmax(36px,10%) minmax(0,1fr) minmax(55px,18%)}p.docx-columns-4{grid-template-columns:minmax(34px,8%) minmax(0,1fr) minmax(55px,15%) minmax(55px,15%)}p.docx-grid-heading{font-weight:bold}
table{border-collapse:collapse;width:100%}td,th{border:1px solid #000;padding:3pt}table.party-table,table.signature-table{border:0;width:100%;margin:0 0 10pt}table.party-table td,table.signature-table td{border:0;padding:0 3pt;vertical-align:bottom}table.party-table .party-label{width:30%;font-weight:bold}table.party-table .party-colon{width:14px;text-align:center}table.party-table .party-name{white-space:pre-line}table.signature-table .sig-left{width:50%;white-space:pre-line}table.signature-table .sig-right{width:50%;white-space:pre-line;text-align:right}p.page-break{break-before:page;page-break-before:always;mso-break-type:page-break;display:block;height:1px;min-height:1px;line-height:1px;margin:0;padding:0;font-size:1pt;color:#fff}.ph[data-k=district]{font-weight:bold;text-decoration:underline;text-transform:uppercase}`;
 return '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>'+esc2($('#archiveName').value||'Draft')+'</title><!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom><w:DoNotOptimizeForBrowser/></w:WordDocument></xml><![endif]--><style>'+css+'</style></head><body><div class="WordSection1">'+clean()+'</div></body></html>'}
const esc2=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* ---- Print preview (separate tab). Print uses the same page, so print = preview ---- */
function previewHtml(auto){const g=PAPER[pf.paper],css=`@page{size:${g[0]}cm ${g[1]}cm;margin:0}
*{box-sizing:border-box}body{margin:0;background:#e3f2fb;font-family:DevaScaled,"${pf.font}",Times,serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.tb{position:sticky;top:0;z-index:5;background:linear-gradient(110deg,#5fc3f1,#167fb9);color:#fff;padding:8px 14px;display:flex;gap:10px;align-items:center;font:14px "Segoe UI",sans-serif}.tb button{background:#0878b4;color:#fff;border:0;border-radius:6px;padding:7px 14px;cursor:pointer;font:inherit}.tb button.g{background:#ffffff22}.tb span{opacity:.85;font-size:12px}
.sheet{width:${g[0]}cm;height:${g[1]}cm;margin:18px auto;background:#fff;color:#000;padding:${pf.T}cm ${pf.R}cm ${pf.B}cm ${pf.L}cm;box-shadow:0 2px 14px #0005;overflow:visible;font-size:${pf.size}pt;line-height:${pf.lh}}
.sheet p{margin:0 0 10pt;text-align:justify;padding:2px 4px}.sheet p.h{text-align:center;font-weight:bold;font-size:${pf.hd}pt}.sheet p.numbered-paragraph{padding-left:2.5em;text-indent:-2.5em;text-align:justify}.sheet p.fixed-paragraph{font-weight:bold}.sheet p.h.numbered-paragraph{text-align:left;text-decoration:underline}
.sheet p.signature{display:flex;justify-content:space-between;align-items:flex-end;text-align:left;white-space:pre-wrap}.sheet p.signature .sig-left,.sheet p.signature .sig-right{white-space:pre-line}.sheet p.signature .sig-right{text-align:right}.sheet p.docx-grid-row{display:grid;gap:5px;align-items:start;text-align:left!important}.sheet p.docx-columns-2{grid-template-columns:minmax(120px,24%) minmax(0,1fr)}.sheet p.docx-columns-3{grid-template-columns:minmax(36px,10%) minmax(0,1fr) minmax(55px,18%)}.sheet p.docx-columns-4{grid-template-columns:minmax(34px,8%) minmax(0,1fr) minmax(55px,15%) minmax(55px,15%)}.sheet p.docx-grid-heading{font-weight:bold}
.sheet p[data-kind=deponent],.sheet p[data-kind=cause-title],.sheet p[data-kind=counsel-signature]{text-align:right}
.sheet table{border-collapse:collapse;width:100%;margin-bottom:10pt}.sheet td,.sheet th{border:1px solid #000;padding:3px}
.sheet p.page-break{display:block;height:1px;margin:0;padding:0;border:0;color:transparent}.sheet table.party-table,.sheet table.signature-table{border:0;width:100%;margin:0 0 10pt}.sheet table.party-table td,.sheet table.signature-table td{border:0;padding:0 3px;vertical-align:bottom}.sheet table.party-table .party-label{width:30%;font-weight:bold}.sheet table.party-table .party-colon{width:14px;text-align:center}.sheet table.party-table .party-name{white-space:pre-line}.sheet table.signature-table .sig-left{width:50%;white-space:pre-line}.sheet table.signature-table .sig-right{width:50%;white-space:pre-line;text-align:right}.ph[data-k=district]{font-weight:bold;text-decoration:underline;text-transform:uppercase}
.page-count{position:fixed;right:12px;bottom:12px;z-index:5;padding:6px 10px;border-radius:8px;background:#173c56;color:#fff;font:12px "Segoe UI",sans-serif}
@media print{body{background:#fff}.tb,.page-count{display:none}.sheet{width:${g[0]}cm;height:${g[1]}cm;margin:0;box-shadow:none;break-after:page;page-break-after:always;overflow:visible}}
`;
 return '<!doctype html><html><head><meta charset="utf-8"><title>'+esc2($('#archiveName').value||'Draft')+' – Print preview</title><style>'+css+'</style></head><body><div class="tb"><b>Print preview</b><span>Chhattisgarh High Court filing format · 14 pt · 1.5 line spacing · 2 in left margin</span><span style="flex:1"></span><span id="pages">Preparing pages…</span><button onclick="print()">Print / Save as PDF</button><button class="g">Close</button></div><div class="sheet" id="sh">'+clean()+'</div><div class="page-count" id="pageCount"></div><script>(function(){function paginate(){var first=document.getElementById("sh"),nodes=[...first.childNodes],pages=[first],current=first;nodes.forEach(function(n){n.remove()});nodes.forEach(function(node){if(node.nodeType===1&&node.classList.contains("page-break")){if(current.childElementCount)current=makePage();node.remove();return}current.appendChild(node);if(current.scrollHeight>current.clientHeight+1&&current.childElementCount>1){current.removeChild(node);current=makePage();current.appendChild(node)}});function makePage(){var p=document.createElement("div");p.className="sheet";document.body.insertBefore(p,document.getElementById("pageCount"));pages.push(p);return p}var label="Page "+pages.length+" of "+pages.length;document.getElementById("pages").textContent=label;document.getElementById("pageCount").textContent=label;'+(auto?'setTimeout(function(){print()},250)':'')+'}if(document.fonts&&document.fonts.ready)document.fonts.ready.then(paginate);else setTimeout(paginate,80)})()<\/script></body></html>'
}
function openPreview(auto){const w=window.open('','_blank');if(!w){toast('Allow pop-ups for this page, then try again');return}w.document.open();w.document.write(previewHtml(auto));w.document.close();const closeButton=w.document.querySelector('.tb button.g'),returnTo=location.href;if(closeButton)closeButton.onclick=()=>{if(w.opener&&!w.opener.closed)w.opener.focus();w.close();setTimeout(()=>{if(!w.closed)w.location.replace(returnTo)},150)}}
$('#bDashboard').onclick=showDashboard;$('#bPreview').onclick=()=>openPreview(false);$('#bPrint').onclick=()=>openPreview(true);
$('#archiveName').oninput=()=>{document.title=($('#archiveName').value||'Draft')+' – Legal Drafter';save()};
document.querySelectorAll('.rtab').forEach(b=>b.onclick=()=>{document.querySelectorAll('.rtab').forEach(x=>x.classList.toggle('on',x===b));document.querySelectorAll('.rpane').forEach(p=>p.hidden=p.id!=='r-'+b.dataset.t)});
addEventListener('pagehide',()=>flushSave());
/* page profiles (CG HC Rules 2007, R.123 / R.130) */
const PROF={cg:{paper:'legal',T:2.54,R:2.54,B:2.54,L:5.08,font:'Times New Roman',size:14,hd:14,lh:1.5,lock:1},delhi:{paper:'a4',T:4.5,R:3,B:3,L:4.5,font:'Times New Roman',size:12,hd:14,lh:1.5}};
const PAPER={legal:[21.59,35.56],a4:[21,29.7],letter:[21.59,27.94]},FONTS=['Times New Roman','Liberation Serif','Arial','Liberation Sans','Bitstream Charter','Bookman Old Style'];
let pf=Object.assign({k:'cg'},PROF.cg),showM=true,zm=1,fit=true,Z=1,lt;
const cm=x=>x*37.795,DESK=()=>matchMedia('(min-width:900px)').matches;
const geo=()=>{const w=PAPER[pf.paper];return{W:cm(w[0]),H:cm(w[1]),T:cm(pf.T),R:cm(pf.R),B:cm(pf.B),L:cm(pf.L)}};
const padTop=()=>showM?geo().T:24;
function place(){}
function hindiFace(){let st=document.getElementById('deva');if(!st){st=document.createElement('style');st.id='deva';document.head.append(st)}
 const target=(pf.k==='cg'||pf.lock)?16:pf.size;st.textContent='@font-face{font-family:DevaScaled;src:local("Mangal"),local("Nirmala UI"),local("Noto Sans Devanagari"),local("Noto Serif Devanagari");unicode-range:U+0900-097F,U+A8E0-A8FF;size-adjust:'+(target/pf.size*100).toFixed(2)+'%}'}
function applyPage(){hindiFace();const g=geo(),d=DESK(),s=E.style,pad=showM?[g.T,g.R,g.B,g.L]:[24,24,24,24];
 s.setProperty('--hd',pf.hd+'pt');s.fontFamily='DevaScaled,"'+pf.font+'",Times,serif';s.fontSize=pf.size+'pt';s.lineHeight=pf.lh;
 ['--pt','--pr','--pb','--pl'].forEach((v,i)=>s.setProperty(v,pad[i]+'px'));
 if(d){const cw=g.W-g.L-g.R,wp=cw+pad[1]+pad[3];s.width=wp+'px';s.padding=pad.map(x=>x+'px').join(' ');s.minHeight='';Z=fit?Math.max(.3,Math.min(2.2,(M.clientWidth-30)/wp)):zm;s.zoom=Z}
 else{s.width='100%';s.padding='14px 12px';s.zoom=1;Z=1}
 E.classList.toggle('mg',d&&showM);
 let ps=$('#pgs');if(!ps){ps=document.createElement('style');ps.id='pgs';document.head.append(ps)}
 const w=PAPER[pf.paper];ps.textContent='@page{size:'+w[0]+'cm '+w[1]+'cm;margin:'+pf.T+'cm '+pf.R+'cm '+pf.B+'cm '+pf.L+'cm}';layout();upd()}
function layout(){clearTimeout(lt);lt=setTimeout(doLayout,350)}
function doLayout(){E.querySelectorAll('.pbk').forEach(x=>x.remove());const g=geo(),pt=padTop(),pb=showM?g.B:24,Hc=g.H-g.T-g.B,n=Math.max(1,Math.ceil((E.scrollHeight-pt-pb)/Hc));
 if(DESK())for(let k=1;k<n;k++){const m=document.createElement('div');m.className='pbk';m.style.top=(pt+k*Hc)+'px';m.textContent='page '+(k+1)+' starts (approx.)';E.append(m)}
 NP=Math.max(n,...[...E.children].map(el=>pageOf(el)+1));pgInfo()}
let NP=1;function pgInfo(){const y=M.getBoundingClientRect().top+M.clientHeight/3,p=P().find(el=>el.getBoundingClientRect().bottom>=y),k=p?pageOf(p):0,a=$('#pgn'),z=$('#zl');if(a)a.textContent='Page '+(k+1)+' of '+NP;if(z)z.textContent=Math.round(Z*100)+'%'}
M.addEventListener('scroll',pgInfo);
$('#prof').onchange=e=>{const k=e.target.value;pf=k==='custom'?Object.assign({},pf,{k:'custom',lock:0}):Object.assign({k:k},PROF[k]);applyPage();side();save()};
$('#mTog').onclick=()=>{showM=!showM;setMT();applyPage();save()};
$('#zi').onclick=()=>{fit=false;zm=Z*1.1;applyPage()};$('#zo').onclick=()=>{fit=false;zm=Z/1.1;applyPage()};$('#zf').onclick=()=>{fit=true;applyPage()};
addEventListener('resize',()=>{place();applyPage()});
function pageUI(d){const row=(l,k,o)=>{const x=document.createElement('div');x.className='f';x.innerHTML='<label>'+l+'</label>';let i;if(o){i=document.createElement('select');o.forEach(v=>i.add(new Option(v,v)))}else{i=document.createElement('input');i.type='number';i.step='any'}i.value=pf[k];i.disabled=!!pf.lock;i.onchange=()=>{pf[k]=o?i.value:parseFloat(i.value);applyPage();save()};x.append(i);d.append(x)};
 d.insertAdjacentHTML('beforeend','<div style="font-size:12px;color:var(--mut)">'+(pf.lock?'Chhattisgarh profile: legal paper, 4.5 cm top/left, 3 cm right/bottom, English 14 pt, Hindi 16 pt, 1.5 spacing. Confirm margins against the current official Rules before filing.':'Editable page setup. Delhi font size is not taken from a fetched rule.')+'</div>');
 row('Paper','paper',['legal','a4','letter']);[['Top cm','T'],['Right cm','R'],['Bottom cm','B'],['Left cm','L']].forEach(a=>row(a[0],a[1]));row('Font','font',FONTS);row('Font size (pt)','size');row('Heading size (pt)','hd');row('Line spacing','lh')}
function estLines(){return Math.floor((PAPER[pf.paper][1]-pf.T-pf.B)/(pf.size*pf.lh*0.0352778))}
function checks(){const tx=E.innerText.toUpperCase(),cg=pf.k==='cg'||!!pf.lock,addr=!!(vals.paddr&&vals.po&&vals.ps_addr&&vals.pin);
 if(!cg)return[['This list is the Chhattisgarh High Court check. Delhi font size is not confirmed from a rule.','info'],['Delhi margins top 4.5, left 4.5, right 3, bottom 3 cm',pf.k==='delhi'&&pf.T===4.5&&pf.L===4.5&&pf.R===3&&pf.B===3]];
 return[['Paper is legal size. Rule 123(2) says foolscap; legal (21.59 × 35.56 cm) is the size set for this court',pf.paper==='legal'],
 ['Margins are set to 4.5 cm top/left and 3 cm right/bottom; confirm against the current official Rules','info'],
 ['English 14 pt and 1.5 line spacing (Rule 123(6))',pf.size>=14&&pf.lh==1.5],
 ['Hindi is drawn at 16 pt on this profile (Rule 123(6))',true],
 ['Font is on the permitted list. The notification spells the names Time New Roman and Bitstream Chater (Rule 123(6))',FONTS.includes(pf.font)],
 ['District stands in the cause title for capitals, bold and underline (Rule 124)',!!(vals.district&&E.querySelector('.ph[data-k=district]'))],
 ['Index is present (Rule 130)',/INDEX/.test(tx)],
 ['Synopsis is present (Rule 130)',/SYNOPSIS/.test(tx)],
 ['An annexure number is present (Rule 130)',/P\/1|ANNEXURE|C\/1/.test(tx)],
 ['About '+estLines()+' lines fit on this page. Rule 130 says approximately 24 lines. That number is not forced, because 14 pt and 1.5 spacing are also required','info'],
 ['The filing is headed IN THE HIGH COURT OF CHHATTISGARH AT BILASPUR (Rule 121)',/IN THE (?:HON['’]?BLE\s+)?HIGH COURT OF CHHATTISGARH AT BILASPUR/.test(tx)],
 ['Address has post office, police station and PIN (Rule 131(1))',addr],
 ['A provision of law is named (Rule 131(4))',/ARTICLE 226|ARTICLE 227|SECTION|BNSS|CRPC/.test(tx)],
 ['Relief is set out (Rule 131(6))',/RELIEF/.test(tx)],
 ['Counsel, date and typist capacity are present (Rule 123(3) and (4))',!!(vals.counsel&&vals.date)&&/TYPED BY/.test(tx)],
 ['The certificate line from your drafts is present. No rule number for that sentence was found in the 10.01.2025 PDF',/DUE CARE HAS BEEN TAKEN/.test(tx)],
 ['Court-fee sufficiency (Rule 131(3)) is not checked here','info'],
 ['Service on the Advocate General or the other side (Rule 131(2)) is not checked here','info'],
 ['Tenth-line numbering (Rule 178) is for paper books and is not applied to this draft','info']]}

function renderImportReport(fileName,messages,layout,layoutWarning){const results=checks(),bad=results.filter(x=>x[1]===false).length,known=results.filter(x=>x[1]===true).length,notice=$('#importNotice');notice.replaceChildren();const summary=document.createElement('strong');summary.textContent=fileName+': '+known+' checks passed, '+bad+' need attention.';notice.append(summary);const list=document.createElement('ul');results.forEach(([label,status])=>{const item=document.createElement('li');item.textContent=(status===true?'PASS: ':status===false?'REVIEW: ':'NOT CHECKED: ')+label;list.append(item)});notice.append(list);const source=document.createElement('section');const heading=document.createElement('strong');heading.textContent='Word file layout found in document.xml';source.append(heading);const details=document.createElement('ul');const addLine=text=>{const item=document.createElement('li');item.textContent=text;details.append(item)};if(layout){const fmt=n=>n===null||n===undefined?'not declared':n.toFixed(2)+' cm';if(layout.pageSize){const expected=PAPER[pf.paper],same=Math.abs(layout.pageSize.width-expected[0])<0.1&&Math.abs(layout.pageSize.height-expected[1])<0.1;addLine('Paper: '+fmt(layout.pageSize.width)+' × '+fmt(layout.pageSize.height)+' ('+(same?'matches':'differs from')+' selected editor profile)')}else addLine('Paper size is not declared in the main document section.');if(layout.pageMargins){const expected={top:pf.T,right:pf.R,bottom:pf.B,left:pf.L},same=Object.keys(expected).every(k=>layout.pageMargins[k]!==null&&Math.abs(layout.pageMargins[k]-expected[k])<0.05);addLine('Margins T/R/B/L: '+['top','right','bottom','left'].map(k=>fmt(layout.pageMargins[k])).join(' / ')+' ('+(same?'matches':'differs from')+' selected editor profile)')}else addLine('Margins are not declared in the main document section.');addLine('Declared line spacing: '+(layout.spacing.join(', ')||'none; may be inherited from Word styles'));addLine('Declared font sizes: '+(layout.fontSizes.join(', ')||'none; may be inherited from Word styles'));addLine('Declared fonts: '+(layout.fonts.join(', ')||'none; may be inherited from Word styles'));addLine('Paragraph alignments (left/right/center/justify): '+Object.values(layout.alignments).join(' / '));addLine('Explicit page breaks detected: '+layout.pageBreaks)}else addLine('Layout metadata unavailable: '+(layoutWarning||'The file did not expose readable Word XML.'));source.append(details);notice.append(source);if(messages.length){const warning=document.createElement('p');warning.textContent='Word conversion warnings: '+messages.join(' · ');notice.append(warning)}const limitation=document.createElement('p');limitation.textContent='Blue highlights mark likely blanks to review. This report reads settings declared in the main document XML; styles inherited from Word templates and headers/footers may not be included. Verify the final layout in Word before filing.';notice.append(limitation);const review=document.createElement('button');review.textContent='Open full rule checklist';review.onclick=()=>{side();const panel=[...A.querySelectorAll('details')].find(x=>x.textContent.includes('Rule check'));if(panel)panel.open=true};notice.append(review);notice.style.display='block';side();const panel=[...A.querySelectorAll('details')].find(x=>x.textContent.includes('Rule check'));if(panel)panel.open=true}
function identifyCaseType(text){
	if(/w\.?\s*p\.?\s*\(\s*hc\s*\)|habeas corpus/i.test(text))return'whc';
	if(/w\.?\s*p\.?\s*\(\s*pil\s*\)|public interest litigation/i.test(text))return'pil';
	if(/\bWPS\b|w\.?\s*p\.?\s*\(\s*s\s*\)|writ petition\s*\(service\)|service matter/i.test(text))return'service';
	if(/w\.?\s*p\.?\s*\(\s*l\s*\)|labour and industrial matter/i.test(text))return'wpl';
	if(/w\.?\s*p\.?\s*\(\s*t\s*\)|tax matter/i.test(text))return'wpt';
	if(/w\.?\s*p\.?\s*\(\s*art\.?\s*227\s*\)|article\s*227/i.test(text))return'wpa227';
	if(/w\.?\s*p\.?\s*\(\s*cr\.?\s*\)|criminal writ/i.test(text))return'wpcr';
	if(/\bWPC\b|w\.?\s*p\.?\s*\(\s*c\s*\)|writ petition\s*\(civil\)/i.test(text))return'wpc';
	if(/writ appeal/i.test(text))return'writ_appeal';
	if(/writ petition/i.test(text))return/appointment|promotion|pension|seniority|\bservice\b|post of/i.test(text)?'service':'wpc';
	if(/first appeal\s*\(\s*mat|f\.a\.\s*\(\s*mat/i.test(text))return'first_appeal_mat';
	if(/first appeal\s*\(\s*misc|f\.a\.\s*\(\s*misc/i.test(text))return'first_appeal_misc';
	if(/first appeal|f\.a\.\s*(?:no\.?|number)/i.test(text))return'first_appeal';
	if(/second appeal|\bs\.a\.\s*(?:no|number)/i.test(text))return'second_appeal';
	if(/miscellaneous appeal|\bm\.a\.\s*(?:no|number)/i.test(text))return'misc_appeal';
	if(/m\.a\.c\.|compensation appeal/i.test(text))return'mac';
	if(/civil revision|\bc\.r\.\s*(?:no|number)/i.test(text))return'civil_revision';
	if(/review petition/i.test(text))return'review_petition';
	if(/transfer petition\s*\(\s*civil|tr\.\s*pet\.\s*\(\s*civil/i.test(text))return'transfer_civil';
	if(/transfer petition\s*\(\s*criminal|tr\.\s*pet\.\s*\(\s*criminal/i.test(text))return'transfer_criminal';
	if(/criminal appeal|\bcr\.a\./i.test(text))return'criminal_appeal';
	if(/acquittal appeal|acq\.\s*app\./i.test(text))return'acquittal_appeal';
	if(/criminal reference|cr\.\s*ref\./i.test(text))return'criminal_reference';
	if(/contempt case/i.test(text))return'contempt_case';
	if(/election petition|\be\.p\./i.test(text))return'election_petition';
	if(/tax case/i.test(text))return'tax_case';
	if(/company petition|comp\.\s*pet\./i.test(text))return'company_petition';
	if(/arbitration request/i.test(text))return'arbitration_request';
	if(/arbitration appeal/i.test(text))return'arbitration_appeal';
	if(/arbitration application/i.test(text))return'arbitration_application';
	if(/miscellaneous petition|m\.cr\.p\.|c\.p\.cvt/i.test(text))return'misc_petition';
	if(/civil reference|cvlref/i.test(text))return'civil_reference';
	if(/interlocutory application|\bi\.a\./i.test(text))return'interim';
 if(/condonation of delay/i.test(text))return'condonation';
 if(/\bM\.?\s*C\.?\s*C\.?\b[\s\S]{0,160}restoration|application for restoration/i.test(text))return'mcc';
 if(/objection to (?:the )?bail application|application .* raising objection to bail/i.test(text))return'bail_objection';
 if(/covering memo/i.test(text))return'covering_memo';
 if(/criminal revision/i.test(text))return'criminal_revision';
 if(/criminal miscellaneous petition|application\s+u\/s\.?\s*482\s+of\s+cr\.?p\.?c/i.test(text))return'crmp';
 if(/contempt (?:case|petition)/i.test(text))return'contempt';
 if(/caveat application/i.test(text))return'caveat';
 if(/second appeal|\bS\.?\s*A\.?\s*No\.?/i.test(text))return'second_appeal';
 if(/application for interim (?:relief|stay)/i.test(text)&&!/writ petition|criminal revision/i.test(text))return'interim';
 if(/^\s*VAKALATNAMA\b/i.test(text))return'vakalatnama';
 if(/^\s*AFFIDAVIT\b/i.test(text))return'affidavit';
 if(/anticipatory bail|m\.?\s*cr\.?\s*c\.?\s*\(\s*a\s*\)|section\s*(438|482)\b|\b482\s*(of\s*)?(the\s*)?b\.?n\.?s\.?s/i.test(text))return'abail';
 if(/\b(bail application|regular bail|anticipatory bail)\b|m\.?\s*cr\.?\s*c\.?|section\s*(438|483)\b/i.test(text))return'bail';
 if(/public interest litigation|\bPIL\b|W\.?P\.?\s*\(\s*PIL/i.test(text))return'pil';
 if(/\bWPC\b|\b(writ petition\s*\(?c\)?|w\.?p\.?\s*\(\s*c\s*\))/i.test(text))return'wpc';
 if(/\bWPS\b|writ petition\s*\(\s*s\s*\)|w\.?p\.?\s*\(\s*s\s*\)|service matter/i.test(text))return'service';
 if(/writ petition/i.test(text))return/appointment|promotion|pension|seniority|\bservice\b|post of/i.test(text)?'service':'wpc';
 return'general'
}
/* paragraphs & navigation */
let cur=-1,tableTarget=null,tableTargetRow=null;const P=()=>[...E.children].filter(e=>e.tagName==='P');
function pick(i,scroll=true){const ps=P();if(!ps.length)return;i=Math.max(0,Math.min(ps.length-1,i));
 const o=ps[cur];if(o)o.classList.remove('sel');
cur=i;tableTarget=null;tableTargetRow=null;const p=ps[i];p.classList.add('sel');
 if(scroll)scrollEditorTo(p);upd();renderPageContext()}
function upd(){let s=(cur+1)+' / '+P().length;const p=P()[cur];if(p)s+=' · p.'+(pageOf(p)+1);$('#cnt').textContent=s}
$('#up').onclick=()=>pick(cur<0?0:cur-1);$('#dn').onclick=()=>pick(cur+1);
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();$('#bLocalSave').click()}if(e.altKey&&e.key==='ArrowUp'){e.preventDefault();pick(cur-1)}if(e.altKey&&e.key==='ArrowDown'){e.preventDefault();pick(cur+1)}});
E.addEventListener('click',e=>{const link=e.target.closest('a[href^="#annex-"]');if(link){e.preventDefault();const target=document.getElementById(decodeURIComponent(link.getAttribute('href').slice(1))),p=target&&target.closest('#doc > p');if(p)pick(P().indexOf(p));else if(target)target.scrollIntoView({behavior:'smooth',block:'center'})}const p=e.target.closest('#doc>p');if(p)pick(P().indexOf(p),false);
 const ph=e.target.closest('.ph');if(ph&&!vals[ph.dataset.k]){const r=document.createRange();r.selectNodeContents(ph);const s=getSelection();s.removeAllRanges();s.addRange(r)}});
E.addEventListener('keydown',e=>{if(e.ctrlKey&&e.key==='Enter'){e.preventDefault();document.querySelector('[data-c="pb"]').click();return}if(e.key!=='Enter'||e.shiftKey)return;const sel=getSelection();if(!sel.rangeCount)return;const a=sel.anchorNode,p=(a.nodeType===Node.ELEMENT_NODE?a:a.parentElement)?.closest('#doc > p');if(!p)return;e.preventDefault();
 const r=sel.getRangeAt(0);r.deleteContents();const t=document.createRange();t.setStart(r.endContainer,r.endOffset);
 if(p.lastChild)t.setEndAfter(p.lastChild);else t.setEnd(p,0);const fr=t.extractContents(),n=p.cloneNode(false);n.classList.remove('sel');n.removeAttribute('contenteditable');n.append(fr);if(!n.textContent&&!n.querySelector('*'))n.innerHTML='<br>';
 if(!p.textContent)p.innerHTML='<br>';const i=P().indexOf(p);n.removeAttribute('data-id');n.removeAttribute('data-kind');p.after(n);stamp(n,'body');pick(i+1,false);const q=document.createRange();q.setStart(n,0);q.collapse(true);sel.removeAllRanges();sel.addRange(q)});
let editedPlaceholder=null;
E.addEventListener('input',e=>{const s=getSelection(),a=s.anchorNode,host=e.target.nodeType===Node.ELEMENT_NODE?e.target:e.target.parentElement,anchor=a&&(a.nodeType===Node.ELEMENT_NODE?a:a.parentElement),ph=host?.closest('.ph')||anchor?.closest('.ph');
 if(ph){const k=ph.dataset.k;editedPlaceholder=ph;vals[k]=ph.textContent.trim();const value=vals[k]||'['+(LBL[k]||k)+']';
  E.querySelectorAll('.ph').forEach(x=>{if(x!==ph&&x.dataset.k===k){x.textContent=value;x.classList.toggle('unf',!vals[k])}});
  S.querySelectorAll('[data-k]').forEach(x=>{if(x.dataset.k===k&&x!==document.activeElement)x.value=vals[k]||''})}upd();save()});
E.addEventListener('focusout',()=>{if(!editedPlaceholder)return;editedPlaceholder=null;sync();side()});
let lastR=null;document.addEventListener('selectionchange',()=>{const s=getSelection();if(s.rangeCount&&E.contains(s.anchorNode))lastR=s.getRangeAt(0).cloneRange()});
/* format bar */
document.querySelectorAll('[data-c]').forEach(b=>{b.onmousedown=e=>e.preventDefault();b.onclick=()=>{const p=P()[cur],c=b.dataset.c;
 if(c==='b')return document.execCommand('bold');if(c==='u')return document.execCommand('underline');
 if(c==='add'){const n=document.createElement('p');n.innerHTML='<br>';stamp(n,'body');(p||E.lastElementChild)?(p||E.lastElementChild).after(n):E.append(n);return pick(P().indexOf(n))}
 if(c==='pb'){const n=document.createElement('p');n.className='page-break';n.textContent='— Page break —';stamp(n,'page-break');(p||E.lastElementChild)?(p||E.lastElementChild).after(n):E.append(n);save();return pick(P().indexOf(n))}
 if(!p)return toast('Select a para first');
 if(c==='del'){p.remove();return pick(Math.min(cur,P().length-1),false)}
 if(c==='h'){p.classList.toggle('h');p.style.textAlign=''}else p.style.textAlign={l:'left',c:'center',r:'right',j:'justify'}[c];save()}});
function fillIns(){const s=$('#ins');s.innerHTML='<option value="">Insert field…</option>'+allFields().map(f=>f.t==='yn'?'':`<option value="${f.k}">${f.l}</option>`).join('')}
$('#ins').onchange=e=>{const k=e.target.value;if(!k||!lastR)return toast('Click in the draft first');const s=document.createElement('span');s.className='ph';s.dataset.k=k;lastR.deleteContents();lastR.insertNode(s);e.target.value='';sync()};
const sectionSelect=document.createElement('select');sectionSelect.id='insertSection';sectionSelect.title='Add a formatted document section';sectionSelect.setAttribute('aria-label','Add a formatted document section');sectionSelect.innerHTML='<option value="">Add section…</option><option value="index">Index</option><option value="synopsis">Synopsis and dates</option><option value="dates">List of dates and events</option><option value="interim">I.A. (interim application)</option><option value="affidavit">Affidavit</option><option value="vakalatnama">Vakalatnama</option><option value="certificate">Certificate</option>';$('#ins').after(sectionSelect);
function insertDocumentSection(kind){
 const label=vals.documentType||vals.ctype||'general',caseTitle=({wps:'W. P. (S)',service:'W. P. (S)',wpc:'W. P. (C)',pil:'W. P. (PIL)',whc:'W. P. (H.C.)',wpl:'W. P. (L)',wpt:'W. P. (T)',wpa227:'W. P. (Art. 227)',wpcr:'W. P. (Cr.)',bail:'M.Cr.C.',abail:'M.Cr.C. (A)',first_appeal:'F.A.',second_appeal:'S.A.',criminal_appeal:'Cr.A.'}[label]||ldb.LABEL[label]||'Petition')+' No. '+(vals.case_no||'________')+' of ________';
 const petitionerRole=/^(?:bail|abail|crmp|criminal_appeal)$/.test(label)?'APPLICANT':'PETITIONER',respondentRole=petitionerRole==='APPLICANT'?'NON-APPLICANT':'RESPONDENTS',nodes=[];
 const para=(text,cls='',kind='')=>{const p=document.createElement('p');if(cls)p.className=cls;if(kind)p.dataset.kind=kind;p.textContent=text;nodes.push(p);return p},heading=text=>para(text,'h'),party=(role,value)=>{const p=document.createElement('p','','cause-title'),l=document.createElement('span'),c=document.createElement('span'),n=document.createElement('span');l.className='party-label';l.textContent=role;c.className='party-colon';c.textContent=':';n.className='party-name';n.textContent=value||'________________________________';p.append(l,c,n);nodes.push(p)},signature=()=>{const p=document.createElement('p','signature'),left=document.createElement('span'),right=document.createElement('span');left.className='sig-left';right.className='sig-right';left.textContent=(vals.place||'BILASPUR')+'\nDATE: '+(vals.date||'____________');right.textContent=(vals.counsel||'____________________________')+'\nCOUNSEL FOR THE '+(petitionerRole==='APPLICANT'?'APPLICANT':'PETITIONER');p.append(left,right);nodes.push(p)},caseHeader=()=>{heading('IN THE HON’BLE HIGH COURT OF CHHATTISGARH AT BILASPUR');heading(caseTitle);party(petitionerRole,vals.pname||'Name and particulars of the '+petitionerRole.toLowerCase());heading('VERSUS');party(respondentRole,vals.resp||vals.resp_short||'Name and particulars of the '+respondentRole.toLowerCase())},grid=(parts,cols=2,header=false)=>{const p=document.createElement('p');p.className='docx-grid-row docx-columns-'+cols+(header?' docx-grid-heading':'');parts.forEach(text=>{const span=document.createElement('span');span.textContent=text;p.append(span)});nodes.push(p)};
 if(E.children.length){const pb=document.createElement('p');pb.className='page-break';pb.textContent='— Page break —';nodes.push(pb)}caseHeader();
 if(kind==='index'){heading('INDEX');grid(['Sr. No.','Particulars','Annexure','Page No.'],4,true);[['1','Synopsis and list of dates','',''],['2','Petition / application with affidavit and certificate','',''],['3','Impugned order / relevant document','P/1',''],['4','Interlocutory application with affidavit','',''],['5','Vakalatnama','','']].forEach(r=>grid(r,4));signature()}
 else if(kind==='synopsis'||kind==='dates'){heading(kind==='dates'?'LIST OF DATES AND EVENTS':'SYNOPSIS');if(kind==='synopsis'){para('Brief facts and the relief sought: ________________________________________________');heading('LIST OF DATES AND EVENTS')}grid(['Date','Event'],2,true);for(let i=0;i<5;i++)grid(['____________','____________________________________________________________'],2);signature()}
 else if(kind==='interim'){heading('I.A. No. ________ of ________');heading('INTERLOCUTORY APPLICATION FOR INTERIM RELIEF');para('The applicant respectfully states as follows:');para('1. That, ________________________________________________________________.','numbered-paragraph');para('2. That, the interim protection is necessary because __________________________.','numbered-paragraph');heading('PRAYER');para('It is, therefore, prayed that this Hon’ble Court may be pleased to ______________________________ pending final disposal of the matter.');signature()}
 else if(kind==='affidavit'){heading('AFFIDAVIT');para('I, '+(vals.pname||'________________')+', aged about ______ years, residing at ______________________________, do hereby affirm on oath as under:');para('1. That I am the '+petitionerRole.toLowerCase()+' in this matter and am acquainted with the facts stated herein.','numbered-paragraph');para('2. That the contents of the accompanying petition/application are true to my knowledge and belief.','numbered-paragraph');heading('VERIFICATION');para('Verified at '+(vals.place||'Bilaspur')+' on __________ that the statements above are true and correct to my knowledge and belief.');para('DEPONENT','', 'deponent')}
 else if(kind==='vakalatnama'){heading('VAKALATNAMA');para('I, '+(vals.pname||'________________')+', the above named '+petitionerRole.toLowerCase()+', appoint ______________________________, Advocate, to appear, act and plead on my behalf in this matter.');para('I agree to ratify all lawful acts done by my counsel in the conduct of this case.');signature()}
 else if(kind==='certificate'){heading('CERTIFICATE');para('It is certified that the papers in this matter have been checked for compliance with the applicable filing rules and that the index, pagination and annexure references have been reviewed.');signature()}
 const sectionName=sectionSelect.options[sectionSelect.selectedIndex]?.textContent||kind;nodes.forEach(node=>{stamp(node,node.classList.contains('h')?'heading':node.classList.contains('page-break')?'page-break':'body');E.append(node)});tagLegalSections();tokenize(E);normalizePartyLines();if(P().length)pick(P().length-nodes.length);save();sectionSelect.value='';toast('Added '+sectionName)
}
sectionSelect.onchange=e=>{const value=e.target.value;if(value)insertDocumentSection(value)};
const pageBreakButton=document.querySelector('[data-c="pb"]');pageBreakButton.title='Insert page at the selected paragraph';pageBreakButton.querySelector('span').textContent='Insert page';
const pageGroup=document.createElement('div');pageGroup.className='rg';pageGroup.innerHTML='<div class="row"><button class="rb" id="bRemovePage" title="Remove selected page"><svg class="ic"><use href="#i-trash"/></svg><span>Remove page</span></button><button class="rb" id="bUpdateIndex" title="Update annexure index and navigation links"><svg class="ic"><use href="#i-check"/></svg><span>Update index</span></button></div><div class="gl">Page management</div>';$('#r-home').append(pageGroup);
const tableTools=document.createElement('div');tableTools.id='tableTools';tableTools.hidden=true;tableTools.setAttribute('contenteditable','false');tableTools.innerHTML='<button data-table-action="add-row" title="Add a row below the selected row">+ Row</button><button data-table-action="remove-row" title="Remove the selected row">− Row</button>';document.body.append(tableTools);
function positionTableTools(){if(!tableTarget||!E.contains(tableTarget)){tableTools.hidden=true;return}const r=tableTarget.getBoundingClientRect();tableTools.style.top=Math.max(4,r.top-38)+'px';tableTools.style.left=Math.max(4,Math.min(window.innerWidth-tableTools.offsetWidth-4,r.right-tableTools.offsetWidth))+'px'}
function showTableTools(cell){tableTarget=cell.closest('table');tableTargetRow=cell.closest('tr');tableTools.hidden=false;requestAnimationFrame(positionTableTools)}
function tableHeaderRow(table,row){return row.parentElement.tagName==='THEAD'||(row===table.rows[0]&&[...row.cells].every(c=>c.tagName==='TH'))}
function addTableRow(table=tableTarget){
 if(!table)return false;const rows=[...table.rows];if(!rows.length)return false;
 let row=tableTargetRow&&table.contains(tableTargetRow)&&!tableHeaderRow(table,tableTargetRow)?tableTargetRow:rows[rows.length-1];if(tableHeaderRow(table,row))row=null;
 const parent=row?row.parentElement:(table.tBodies[0]||table),parentRows=[...parent.rows],index=row?parentRows.indexOf(row)+1:-1,newRow=parent.insertRow(index),columns=Math.max(1,...rows.map(r=>r.cells.length));
 for(let i=0;i<columns;i++)newRow.insertCell();const headers=[...table.rows[0].cells];if(/^(?:sr\b|s\.?\s*no|serial)/i.test(headers[0]?.textContent||''))newRow.cells[0].textContent=String([...table.rows].filter(r=>!tableHeaderRow(table,r)).length);
 tableTarget=table;tableTargetRow=newRow;save();renderPageContext(sectionForElement(table));return true
}
function removeTableRow(table=tableTarget,row=tableTargetRow){
 if(!table)return false;const rows=[...table.rows],candidates=rows.filter(r=>!tableHeaderRow(table,r));if(!candidates.length)return toast('This table has no removable data rows'),false;if(rows.length===1)return toast('Keep at least one row in the table'),false;
 const target=row&&table.contains(row)&&!tableHeaderRow(table,row)?row:candidates[candidates.length-1];target.remove();tableTarget=table;tableTargetRow=null;save();renderPageContext(sectionForElement(table));return true
}
E.addEventListener('pointerover',e=>{const cell=e.target.closest('#doc table td,#doc table th');if(cell)showTableTools(cell);else if(!tableTools.contains(e.relatedTarget))tableTools.hidden=true});
E.addEventListener('pointerout',e=>{if(!tableTools.contains(e.relatedTarget)&&!(tableTarget&&tableTarget.contains(e.relatedTarget)))tableTools.hidden=true});
E.addEventListener('click',e=>{const cell=e.target.closest('#doc table td,#doc table th');if(cell){showTableTools(cell);renderPageContext()}});
tableTools.addEventListener('pointerleave',e=>{if(!tableTarget?.contains(e.relatedTarget))tableTools.hidden=true});
tableTools.addEventListener('click',e=>{const b=e.target.closest('[data-table-action]');if(!b)return;const action=b.dataset.tableAction;if(action==='add-row')addTableRow();else if(action==='remove-row')removeTableRow()});
M.addEventListener('scroll',positionTableTools);addEventListener('resize',positionTableTools);
function pageOf(el){const g=geo(),h=g.H-g.T-g.B,base=Math.max(0,Math.floor((el.offsetTop-padTop())/h));let minimum=0;for(const child of E.children){if(child.tagName==='P'&&child.classList.contains('page-break'))minimum=Math.max(minimum+1,Math.ceil(Math.max(0,(child.offsetTop-padTop())/h)));if(child===el)return Math.max(base,minimum)}return Math.max(base,minimum)}
function removeCurrentPage(){const selected=P()[cur];if(!selected)return toast('Select a paragraph on the page first');const page=pageOf(selected),children=[...E.children].filter(el=>pageOf(el)===page);
 if(children.length<=0)return toast('No removable content was found on this page');if(children.some(el=>el.dataset.kind==='fact'||el.dataset.kind==='ground'||/^\s*(?:8(?:\.\d+)?|9(?:\.\d+)?)[.)\s]|FACTS OF THE CASE|GROUNDS\b/i.test(el.textContent||''))){showModal('<h3>Page cannot be removed</h3><div>This page contains facts or grounds. Remove or edit the specific paragraph instead.</div>');return}
 if(children.length>=E.children.length){showModal('<h3>Page cannot be removed</h3><div>The last page of a document cannot be removed.</div>');return}
 if(!confirm('Remove page '+(page+1)+' and all of its contents? This cannot be undone.'))return;children.forEach(el=>el.remove());const remain=P();if(remain.length)pick(Math.min(cur,remain.length-1),false);layout();save()}
function updateAnnexureIndex(){const table=[...E.querySelectorAll('table')].find(t=>{if(!t.rows.length)return false;const h=[...t.rows[0].cells].map(c=>c.textContent.toLowerCase());return h.some(x=>x.includes('particular'))&&h.some(x=>x.includes('annex'))&&h.some(x=>x.includes('page'))});
 if(!table)return toast('No annexure index table was found in this document');const headers=[...table.rows[0].cells].map(c=>c.textContent.toLowerCase()),particulars=headers.findIndex(x=>x.includes('particular')),annex=headers.findIndex(x=>x.includes('annex')),page=headers.findIndex(x=>x.includes('page')),items=new Map(),normal=s=>String(s||'').replace(/\s+/g,'').toUpperCase();
 [...E.querySelectorAll('p,td,th')].filter(el=>el.closest('table')!==table).forEach(p=>{const text=p.textContent.trim(),re=/\b(?:ANNEXURE\s+)?([PCA])\s*([/-])\s*(\d+)\b/gi;let m;while((m=re.exec(text))){const label=m[1].toUpperCase()+m[2]+m[3],key=normal(label);if(items.has(key))continue;const id='annex-'+label.toLowerCase().replace(/[^a-z0-9]+/g,'-');if(!p.id)p.id=id;else if(p.id!==id){const marker=document.createElement('span');marker.id=id;p.insertBefore(marker,p.firstChild)}items.set(key,{label,id,page:String(pageOf(p)+1),description:text.replace(m[0],'').replace(/^\s*[:.,-]+\s*/,'').trim().slice(0,180)||'Annexure '+label})}});
 let added=0;items.forEach(item=>{let row=[...table.rows].slice(1).find(r=>normal(r.cells[annex]?.textContent)===normal(item.label));if(!row){row=table.insertRow();for(let i=0;i<headers.length;i++)row.insertCell();row.cells[0].textContent=String(table.rows.length-1);added++}
 if(particulars>=0&&!row.cells[particulars].textContent.trim())row.cells[particulars].textContent=item.description;
 const a=document.createElement('a');a.href='#'+item.id;a.textContent=item.label;row.cells[annex].replaceChildren(a);if(page>=0)row.cells[page].textContent=item.page});
 toast(items.size+' annexure reference(s) indexed; '+added+' new row(s) added. Page numbers are approximate.');save()}
$('#bRemovePage').onclick=removeCurrentPage;$('#bUpdateIndex').onclick=updateAnnexureIndex;
/* open / export */
$('#bOpenDocx').onclick=()=>$('#file').click();$('#bOpenDraft').onclick=()=>$('#draftFile').click();
async function extractDocxXml(buffer){const bytes=new Uint8Array(buffer),view=new DataView(buffer),min=Math.max(0,bytes.length-65557);let end=-1;for(let i=bytes.length-22;i>=min;i--)if(view.getUint32(i,true)===0x06054b50){end=i;break}if(end<0)throw new Error('The Word file ZIP directory is missing.');const count=view.getUint16(end+10,true),dir=view.getUint32(end+16,true);let offset=dir;
 for(let i=0;i<count;i++){if(view.getUint32(offset,true)!==0x02014b50)throw new Error('The Word file ZIP directory is invalid.');const method=view.getUint16(offset+10,true),compressed=view.getUint32(offset+20,true),uncompressed=view.getUint32(offset+24,true),nameLength=view.getUint16(offset+28,true),extraLength=view.getUint16(offset+30,true),commentLength=view.getUint16(offset+32,true),local=view.getUint32(offset+42,true),name=new TextDecoder().decode(bytes.subarray(offset+46,offset+46+nameLength));if(name==='word/document.xml'){if(uncompressed>12*1024*1024)throw new Error('The Word document XML exceeds the 12 MB safety limit.');if(view.getUint32(local,true)!==0x04034b50)throw new Error('The Word document XML entry is invalid.');const start=local+30+view.getUint16(local+26,true)+view.getUint16(local+28,true),data=bytes.slice(start,start+compressed);let result;if(method===0)result=data;else if(method===8){if(typeof DecompressionStream==='undefined')throw new Error('This browser cannot inspect compressed Word layout metadata.');const stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));result=new Uint8Array(await new Response(stream).arrayBuffer())}else throw new Error('This Word file uses an unsupported compression method.');if(result.length!==uncompressed)throw new Error('The Word document XML could not be fully decompressed.');return new TextDecoder('utf-8').decode(result)}offset+=46+nameLength+extraLength+commentLength}
 throw new Error('The Word document XML part was not found.')}
function inspectDocxXml(xml){const W='http://schemas.openxmlformats.org/wordprocessingml/2006/main',doc=new DOMParser().parseFromString(xml,'application/xml');if(doc.querySelector('parsererror'))throw new Error('The Word document XML is malformed.');const attr=(el,name)=>el&&(el.getAttributeNS(W,name)||el.getAttribute('w:'+name)||''),paragraphs=[...doc.getElementsByTagNameNS(W,'p')],spacing=new Set(),sizes=new Set(),fonts=new Set(),alignments={left:0,right:0,center:0,justify:0},source=[];
 paragraphs.forEach(p=>{const props=[...p.children].find(x=>x.localName==='pPr'),jc=props&&[...props.children].find(x=>x.localName==='jc'),line=props&&[...props.children].find(x=>x.localName==='spacing'),lineValue=attr(line,'line'),lineRule=attr(line,'lineRule'),alignment=attr(jc,'val'),br=[...p.getElementsByTagNameNS(W,'br')].some(x=>attr(x,'type')==='page'),before=!!(props&&[...props.children].some(x=>x.localName==='pageBreakBefore')),text=[...p.getElementsByTagNameNS(W,'t')].map(x=>x.textContent).join('');if(lineValue){const n=Number(lineValue);spacing.add(lineRule==='auto'?(n/240).toFixed(2)+'× line':n+' twips ('+(lineRule||'unspecified')+')')}const mapped={start:'left',end:'right',both:'justify',distribute:'justify'}[alignment]||alignment;if(mapped&&alignments[mapped]!==undefined)alignments[mapped]++;source.push({text,alignment:mapped,before,after:br||!!(props&&[...props.children].some(x=>x.localName==='pageBreakAfter'))})});
 [...doc.getElementsByTagNameNS(W,'sz')].forEach(x=>{const n=Number(attr(x,'val'));if(n)sizes.add((n/2)+' pt')});['ascii','hAnsi','eastAsia','cs'].forEach(key=>[...doc.getElementsByTagNameNS(W,'rFonts')].forEach(x=>{const n=attr(x,key);if(n)fonts.add(n)}));
 const sections=[...doc.getElementsByTagNameNS(W,'sectPr')],section=sections[sections.length-1],getChild=(parent,name)=>parent&&[...parent.children].find(x=>x.localName===name),size=getChild(section,'pgSz'),margins=getChild(section,'pgMar'),cm=twips=>{const n=Number(twips);return Number.isFinite(n)?n/1440*2.54:null},pageSize=size?{width:cm(attr(size,'w')),height:cm(attr(size,'h'))}:null,pageMargins=margins?{top:cm(attr(margins,'top')),right:cm(attr(margins,'right')),bottom:cm(attr(margins,'bottom')),left:cm(attr(margins,'left'))}:null;
 return{pageSize,pageMargins,spacing:[...spacing],fontSizes:[...sizes],fonts:[...fonts],alignments,paragraphs:source,pageBreaks:source.filter(x=>x.before||x.after).length}}
function applyDocxMetadata(root,metadata){if(!metadata)return;const htmlParagraphs=[...root.querySelectorAll('p')],normalize=s=>(s||'').replace(/\s+/g,' ').trim().toLowerCase();let cursor=0,last=null;const topBlock=p=>{let node=p;while(node.parentElement&&node.parentElement!==root)node=node.parentElement;return node},marker=(target,before)=>{if(!target)return;const block=topBlock(target),existing=before?block.previousElementSibling:block.nextElementSibling;if(existing&&existing.classList.contains('page-break'))return;const p=document.createElement('p');p.className='page-break';p.dataset.kind='page-break';p.textContent='— Page break —';before?block.before(p):block.after(p)};
 metadata.paragraphs.forEach(source=>{const key=normalize(source.text);let target=null;if(key){let index=htmlParagraphs.findIndex((p,i)=>i>=cursor&&normalize(p.textContent)===key);if(index<0&&key.length>12)index=htmlParagraphs.findIndex((p,i)=>i>=cursor&&normalize(p.textContent).includes(key));if(index>=0){target=htmlParagraphs[index];cursor=index+1;last=target;if(source.alignment&&['left','right','center','justify'].includes(source.alignment))target.style.textAlign=source.alignment}}if(source.before&&target)marker(target,true);if(source.after)marker(target||last,false)})}
function autoAddMissingHeadings(kind){
 const patterns=kind==='bail'||kind==='abail'?[
  ['SYNOPSIS',/\bSYNOPSIS\b/,1],['GROUNDS',/\bGROUNDS\b/,5],['PRAYER',/\bPRAYER\b|\bRELIEF\b/,6],['AFFIDAVIT',/\bAFFIDAVIT\b/,7]
 ]:[
  ['INDEX',/\bINDEX\b/,0],['SYNOPSIS',/\bSYNOPSIS\b/,1],['DATE AND EVENTS',/DATE\s*(?:AND|&)\s*EVENTS|CHRONOLOGY/,2],['FACTS OF THE CASE',/FACTS(?:\s+OF\s+(?:THE\s+)?CASE)?/,4],['GROUNDS',/\bGROUNDS\b/,5],['RELIEF(S) SOUGHT',/\bRELIEFS?\s+SOUGHT\b|\bPRAYER\b/,6],['AFFIDAVIT',/\bAFFIDAVIT\b/,7],['CERTIFICATE',/\bCERTIFICATE\b/,8]
 ];
 const nodes=[...E.children],text=E.innerText.toUpperCase(),hasCourtTitle=/IN THE (?:HON['’]?BLE\s+)?HIGH COURT OF CHHATTISGARH AT BILASPUR/i.test(text);
 const rank=el=>{const s=(el.textContent||'').trim().toUpperCase();if(!s||s.length>120)return 99;if(/\bINDEX\b/.test(s))return 0;if(/\bSYNOPSIS\b/.test(s))return 1;if(/DATE\s*(AND|&)\s*EVENTS|CHRONOLOGY/.test(s))return 2;if(/IN THE (HIGH|COURT)|WRIT PETITION|BAIL APPLICATION|^VERSUS$/.test(s)||/^(PETITIONER|APPLICANT|RESPONDENTS?)\s*:/.test(s))return 3;if(/FACTS(?: OF (THE )?CASE)?/.test(s))return 4;if(/\bGROUNDS\b/.test(s))return 5;if(/\bRELIEF|\bPRAYER\b/.test(s))return 6;if(/\bAFFIDAVIT\b/.test(s))return 7;if(/\bCERTIFICATE\b/.test(s))return 8;return 99};
 let count=0;
 if(['service','wpc','pil'].includes(kind)&&!hasCourtTitle){
  const p=document.createElement('p');p.className='h auto-added';p.textContent='IN THE HIGH COURT OF CHHATTISGARH AT BILASPUR';stamp(p,'heading');
  const target=nodes.find(el=>/WRIT PETITION|W\.?P\.?/i.test(el.textContent||''));target?E.insertBefore(p,target):E.prepend(p);count++;
 }
 if(!['service','wpc','pil','bail','abail'].includes(kind))return count;
 patterns.forEach(([title,re,order])=>{
  if([...E.children].some(el=>el.textContent.trim().length<120&&re.test(el.textContent.toUpperCase())))return;
  const p=document.createElement('p');p.className='h auto-added';p.textContent=title;stamp(p,'heading');
  const before=[...E.children].find(el=>rank(el)>order);
  if(before)E.insertBefore(p,before);else E.append(p);
  count++;
 });
 return count;
}
function reviewFindings(kind=vals.ctype){
 const ps=P().map(p=>({text:p.textContent.trim(),heading:p.classList.contains('h')})),tx=E.innerText.toUpperCase(),items=[];
 const add=(label,ok)=>items.push({label,ok});
 const sectionHasContent=(start,end)=>{
  const i=ps.findIndex(p=>start.test(p.text)&&p.text.length<140);if(i<0)return false;
  for(let j=i+1;j<ps.length;j++){if(end.test(ps[j].text)&&ps[j].text.length<140)return false;if(!ps[j].heading&&ps[j].text.replace(/\[[^\]]+\]|_{2,}/g,'').replace(/[\s._-]/g,'').length>12)return true}
  return false;
 };
 if(kind==='service'||kind==='wpc'||kind==='pil'){
  add('High Court title is present',/IN THE (?:HON['’]?BLE\s+)?HIGH COURT OF CHHATTISGARH AT BILASPUR/i.test(tx));
  add('Index heading is present',/\bINDEX\b/.test(tx));
  add('Synopsis heading is present',/\bSYNOPSIS\b/.test(tx));
  add('Date-and-events section is present',/DATE\s*(?:AND|&)\s*EVENTS|CHRONOLOGY/.test(tx));
  add('Facts section contains draft text',sectionHasContent(/FACTS(?:\s+OF\s+(?:THE\s+)?CASE)?/i,/GROUNDS|RELIEF|PRAYER|AFFIDAVIT/i));
  add('Grounds section contains draft text',sectionHasContent(/GROUNDS/i,/RELIEF|PRAYER|AFFIDAVIT|CERTIFICATE/i));
  add('Relief or prayer contains draft text',sectionHasContent(/RELIEF|PRAYER/i,/AFFIDAVIT|CERTIFICATE/i));
  add('Affidavit contains draft text',sectionHasContent(/AFFIDAVIT/i,/CERTIFICATE|VAKALATNAMA/i));
  add('Certificate heading is present',/\bCERTIFICATE\b/.test(tx));
  add('Annexure is marked (for example P/1 or C/1)',/\b(?:P|C)\/\d+\b|ANNEXURE\s+[PC]\/\d+/i.test(tx));
  add('Impugned order or challenged action is identified',/IMPUGNED|CHALLENGED ORDER|ORDER UNDER CHALLENGE/i.test(tx));
 }else if(kind==='bail'||kind==='abail'){
  add('High Court title is present',/IN THE (?:HON['’]?BLE\s+)?HIGH COURT OF CHHATTISGARH AT BILASPUR/i.test(tx));
  add('Crime or FIR number is present',!!(vals.crime_no||vals.fir_no));
  add('Police station is identified',!!vals.ps);
  add('Offence sections are identified',!!vals.sections);
  if(kind==='bail'){
   add('Affidavit authority paragraph 4 is present',/^\s*4\.\s/i.test(tx)&&/AFFIDAVIT HAS BEEN GIVEN|AFFIDAVIT IS GIVEN/i.test(tx));
   add('Antecedents paragraph 4(a) is present',/4\s*\(A\)\s*\./i.test(tx));
   add('Prosecution story section is present',/\bPROSECUTION STORY\b/i.test(tx));
  }
  add('Grounds section contains draft text',sectionHasContent(/GROUNDS/i,/PRAYER|AFFIDAVIT/i));
  add('Prayer section contains draft text',sectionHasContent(/PRAYER|RELIEF/i,/AFFIDAVIT/i));
  add('Affidavit contains draft text',sectionHasContent(/AFFIDAVIT/i,/VERIFICATION/i));
  add('Earlier bail application status is answered',vals.bprev==='yes'||vals.bprev==='no');
 }else{
  add('Facts section is present',/FACTS|SYNOPSIS/i.test(tx));
  add('Grounds section is present',/\bGROUNDS\b/i.test(tx));
  add('Prayer or relief is present',/\bPRAYER\b|\bRELIEF\b/i.test(tx));
  add('Affidavit is present',/\bAFFIDAVIT\b/i.test(tx));
  add('Annexure is marked',/\b(?:P|C)\/\d+\b|ANNEXURE\s+[PC]\/\d+/i.test(tx));
 }
 return items;
}
function openReview(){
 const win=window.open('','_blank');if(!win){toast('Allow pop-ups to open the review tab, then try again');return}
 const items=reviewFindings(),failed=items.filter(x=>!x.ok).length,doc=safeDraftHtml(clean(true));
 const checksHtml=items.map(x=>'<li class="'+(x.ok?'ok':'error')+'">'+(x.ok?'PASS: ':'CHECK: ')+x.label+'</li>').join('');
 const g=PAPER[pf.paper],style='@page{size:'+g[0]+'cm '+g[1]+'cm;margin:'+pf.T+'cm '+pf.R+'cm '+pf.B+'cm '+pf.L+'cm}*{box-sizing:border-box}body{margin:0;background:#e6f4fb;color:#183445;font:14px "Segoe UI",Arial,sans-serif}.top{position:sticky;top:0;background:linear-gradient(110deg,#5fc3f1,#167fb9);color:white;padding:10px 18px;display:flex;align-items:center;gap:14px;z-index:2}.top button{border:0;border-radius:6px;padding:8px 12px;cursor:pointer}.top .count{font-size:13px;opacity:.9}.layout{max-width:1180px;margin:18px auto;padding:0 16px}.report{background:#fff;border:1px solid #c5dceb;border-radius:10px;padding:14px 20px;margin-bottom:16px}.report h2{margin:0 0 8px;font-size:18px}.report ul{margin:8px 0;padding-left:22px;display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:7px 20px}.error{text-decoration:underline wavy #c5222a;text-underline-offset:3px;color:#a01820}.ok{color:#26713d}.paper{background:white;color:#111;max-width:850px;margin:0 auto 30px;padding:48px;box-shadow:0 3px 14px #0002;font:14pt "Times New Roman",serif;line-height:1.5}.paper p{margin:0 0 10pt;text-align:justify}.paper p.h{text-align:center;font-weight:bold}.paper p.numbered-paragraph{padding-left:2.5em;text-indent:-2.5em;text-align:justify}.paper p.fixed-paragraph{font-weight:bold}.paper p.h.numbered-paragraph{text-align:left;text-decoration:underline}.paper p.auto-added{background:#e2f5ff}@media(max-width:700px){.paper{padding:22px;font-size:12pt}.report ul{display:block}.report li{margin:8px 0}}@media print{.top,.report{display:none!important}.layout{max-width:none;margin:0;padding:0}.paper{max-width:none;margin:0;padding:0;box-shadow:none;background:#fff;color:#000}.paper p.page-break{display:block;break-before:page!important;page-break-before:always!important;height:1px;min-height:1px;line-height:1px;margin:0;padding:0;font-size:1pt;color:transparent}.paper p.auto-added{background:none!important;box-shadow:none!important}}';
 win.document.open();win.document.write('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Draft review</title><style>'+style+'</style></head><body><header class="top"><strong>Draft review</strong><span class="count">'+failed+' item(s) to check · Review aid only</span><span style="flex:1"></span><button onclick="window.print()">Print</button><button onclick="window.close()">Close</button></header><main class="layout"><section class="report"><h2>Review suggestions</h2><p>Red-underlined items need attention. This check does not verify facts, legal merit, or current law.</p><ul>'+checksHtml+'</ul></section><article class="paper">'+doc+'</article></main></body></html>');win.document.close();const closeButton=win.document.querySelector('.top button:last-child'),returnTo=location.href;if(closeButton)closeButton.onclick=()=>{if(win.opener&&!win.opener.closed)win.opener.focus();win.close();setTimeout(()=>{if(!win.closed)win.location.replace(returnTo)},150)};
}
function importWordContent(html){
 const doc=new DOMParser().parseFromString(html,'text/html'),root=document.createElement('div');
 const cleanInline=(node,target)=>{if(node.nodeType===Node.TEXT_NODE){target.append(document.createTextNode(node.nodeValue.replace(/[\t\r\n]+/g,' ').replace(/ {2,}/g,' ')));return}if(node.nodeType!==Node.ELEMENT_NODE)return;const tag=node.tagName;if(tag==='BR'){target.append(document.createElement('br'));return}if(['B','STRONG','I','EM','U','S','SUB','SUP','SPAN','A'].includes(tag)){const out=document.createElement(tag.toLowerCase());if(tag==='A'){const href=node.getAttribute('href');if(href&&/^(https?:|mailto:)/i.test(href))out.href=href}node.childNodes.forEach(child=>cleanInline(child,out));target.append(out)}else node.childNodes.forEach(child=>cleanInline(child,target))};
 const isHeading=s=>s.length<110&&s.length>1&&(s===s.toUpperCase()&&/[A-Z]{3}/.test(s)||/^IN THE (?:HON['’]?BLE )?(?:HIGH COURT|COURT OF)\b/i.test(s)||/^VERSUS$/i.test(s)||/^(?:W\.?\s*P\.?|M\.?\s*Cr\.?\s*C\.?|F\.?\s*A\.?|S\.?\s*A\.?)\s*(?:\(|No\.?)/i.test(s));
 const appendRow=(row)=>{const cells=[...row.children].filter(x=>x.matches('td,th'));if(!cells.length)return;const values=cells.map(c=>c.innerText.replace(/\s+/g,' ').trim()),all=values.join(' ').trim();if(!all)return;
  const nonempty=values.filter(Boolean),role=/^(?:PETITIONER|APPLICANT|APPELLANT|PLAINTIFF|RESPONDENT|RESPONDENTS|NON-APPLICANT|DEFENDANT)\s*:?$/i.test(values[0]||''),colonIndex=values.findIndex((v,i)=>i>0&&/^:\s*$/.test(v)),counsel=/COUNSEL\s+FOR\s+THE\s+(?:PET\w*|APPLICANT|APPELLANT)/i.test(all),dateRow=/^DATE\s*:/i.test(values[0]||'')&&counsel;
  if(cells.length===1){const cell=cells[0],paras=[...cell.querySelectorAll(':scope > p')];if(paras.length){paras.forEach((source,index)=>{const text=source.innerText.replace(/\s+/g,' ').trim();if(!text)return;const p=document.createElement('p');if(isHeading(text))p.className='h';cleanInline(source,p);root.append(p)})}else{const p=document.createElement('p');if(isHeading(all))p.className='h';cleanInline(cell,p);root.append(p)}return}
  if(dateRow){const p=document.createElement('p');p.className='signature';const left=document.createElement('span'),right=document.createElement('span');left.className='sig-left';right.className='sig-right';left.textContent=values[0];right.textContent=values.slice(1).join(' ').replace(/\s+/g,' ').trim();p.append(left,right);root.append(p);return}
  if(role||colonIndex>=0&&/^(?:\s*)$/.test(values[0]||'')&&/^:$/.test(values[colonIndex]||'')){const p=document.createElement('p');p.dataset.kind='cause-title';const label=document.createElement('span'),colon=document.createElement('span'),name=document.createElement('span');label.className='party-label';colon.className='party-colon';name.className='party-name';label.textContent=(values[0]||'').replace(/\s*:?$/,'');colon.textContent=':';const nameParts=values.slice(colonIndex>=0?colonIndex+1:1).filter(Boolean);name.textContent=nameParts.join(' ');p.append(label,colon,name);root.append(p);return}
  const numbered=/^\(?\d+(?:\.\d+)*[.)]?$/i.test(values[0]||'');if(numbered&&cells.length<=2){const p=document.createElement('p');p.className='numbered-paragraph';p.textContent=(values[0]||'')+' '+values.slice(1).filter(Boolean).join(' ');root.append(p);return}
  const p=document.createElement('p');p.className='docx-grid-row docx-columns-'+Math.min(cells.length,4);if(cells.some(c=>c.tagName==='TH'))p.classList.add('docx-grid-heading');cells.slice(0,4).forEach(cell=>{const span=document.createElement('span');cleanInline(cell,span);p.append(span)});root.append(p)
 };
 const walk=(node)=>{if(node.nodeType!==Node.ELEMENT_NODE)return;const tag=node.tagName;if(tag==='TABLE'){[...node.querySelectorAll(':scope > tbody > tr, :scope > thead > tr, :scope > tfoot > tr, :scope > tr')].forEach(appendRow);return}if(tag==='P'||/^H[1-6]$/.test(tag)){const text=node.innerText.replace(/\s+/g,' ').trim();if(!text)return;const p=document.createElement('p');if(/^H/.test(tag)||isHeading(text))p.className='h';cleanInline(node,p);root.append(p);return}if(tag==='UL'||tag==='OL'){[...node.children].filter(x=>x.tagName==='LI').forEach((li,i)=>{const p=document.createElement('p');p.className='numbered-paragraph';p.textContent=(tag==='OL'?(i+1)+'. ':'• ')+li.innerText.trim();root.append(p)});return}node.childNodes.forEach(walk)};
 doc.body.childNodes.forEach(walk);const text=[...doc.body.querySelectorAll('table')].map(table=>[...table.querySelectorAll('tr')].map(row=>[...row.querySelectorAll(':scope > td,:scope > th')].map(cell=>cell.innerText.trim()).filter(Boolean).join(' ')).join('\n')).join('\n')+'\n'+doc.body.innerText;return{html:root.innerHTML||'<p><br></p>',text:text.replace(/\s+/g,' ').trim()}
}
$('#file').onchange=async e=>{const f=e.target.files[0];if(!f)return;if(!confirm('Replace the current draft with this Word document?')){e.target.value='';return}if(typeof mammoth==='undefined'){toast('Put mammoth.browser.min.js in the same folder as this file');e.target.value='';return}try{if(f.size>30*1024*1024)throw new Error('The .docx file is over the 30 MB import limit.');const buffer=await f.arrayBuffer();let metadata=null,metadataWarning='';try{metadata=inspectDocxXml(await extractDocxXml(buffer))}catch(error){console.warn('Could not inspect Word layout metadata',error);metadataWarning=error.message}const r=await mammoth.convertToHtml({arrayBuffer:buffer}),parsed=importWordContent(r.value);E.innerHTML=parsed.html;[...E.children].forEach(el=>stamp(el,el.classList.contains('h')?'heading':'body'));
 normalizeSignatureBlocks();pf={k:'custom',paper:'legal',T:2.54,R:2.54,B:2.54,L:5.08,font:'Times New Roman',size:14,hd:14,lh:1.5,lock:0};$('#prof').value='custom';showM=true;setMT();applyPage();$('#archiveName').value=f.name.replace(/\.docx?$/i,'').slice(0,120);const kind=identifyCaseType(parsed.text);autoAddMissingHeadings(kind);tagLegalSections();tokenize(E);markFluidContent();tagLegalSections();Object.keys(vals).forEach(k=>delete vals[k]);vals.ctype=kind;vals.documentType=kind==='service'?'wps':kind;autoFill();side();setTimeout(()=>retype(kind),900);fillIns();cur=-1;sync();upd();if(P().length)pick(0);showEditor();renderImportReport(f.name,(r.messages||[]).map(x=>x.message||'Word element could not be converted'),metadata,metadataWarning);toast('Opened '+f.name+'; category detected as '+(ldb.LABEL[kind==='service'?'wps':kind]||kind))}catch(x){console.error('Could not read Word document',x);toast('Could not read Word document: '+x.message)}finally{e.target.value=''}};
$('#tpl').onchange=e=>{const v=e.target.value;if(!v)return;if(confirm('Save the current draft to Previously saved drafts before starting a new one?\n\nOK = Yes, save it\nCancel = No, do not save'))$('#bArchive').click();Object.keys(vals).forEach(k=>delete vals[k]);vals.ctype=v;vals.documentType=v==='service'?'wps':v;fillIns();load(T[v]);side();e.target.value=''};
function clean(preserveHighlights=false){
 const c=E.cloneNode(true);
 c.querySelectorAll('.ph').forEach(s=>{if(s.dataset.k==='district'){const b=document.createElement('b'),u=document.createElement('u');u.textContent=s.textContent.toUpperCase();b.append(u);s.replaceWith(b)}else s.replaceWith(document.createTextNode(s.textContent))});
 c.querySelectorAll('[contenteditable]').forEach(x=>x.removeAttribute('contenteditable'));
 c.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));
 c.querySelectorAll('p').forEach(p=>p.innerHTML=p.innerHTML.replace(/\n/g,'<br>'));
 if(!preserveHighlights)c.querySelectorAll('.auto-added').forEach(p=>p.classList.remove('auto-added'));
 c.querySelectorAll('p[data-kind=cause-title]').forEach(p=>{
  const label=p.querySelector('.party-label'),colon=p.querySelector('.party-colon'),name=p.querySelector('.party-name');if(!label||!colon||!name)return;
  const table=document.createElement('table');table.className='party-table';const row=table.insertRow();
  [[label,'party-label'],[colon,'party-colon'],[name,'party-name']].forEach(([span,cls])=>{const cell=row.insertCell();cell.className=cls;if(cls==='party-name')cell.style.textAlign='right';cell.innerHTML=span.innerHTML});
  p.replaceWith(table);
 });
 c.querySelectorAll('p.signature').forEach(p=>{
  const left=p.querySelector('.sig-left'),right=p.querySelector('.sig-right');if(!left||!right)return;
  const table=document.createElement('table');table.className='signature-table';const row=table.insertRow();
  const l=row.insertCell(),r=row.insertCell();l.className='sig-left';r.className='sig-right';l.innerHTML=left.innerHTML;r.innerHTML=right.innerHTML;p.replaceWith(table);
 });
 c.querySelectorAll('.pbk').forEach(x=>x.remove());
 let o=c.innerHTML;if(pf.k==='cg')o=o.replace(/[ऀ-ॿ]+(?: +[ऀ-ॿ]+)*/g,m=>'<span style="font-size:16pt">'+m+'</span>');return o
}
const CSS=()=>'@page{size:'+PAPER[pf.paper][0]+'cm '+PAPER[pf.paper][1]+'cm;margin:'+pf.T+'cm '+pf.R+'cm '+pf.B+'cm '+pf.L+'cm}body{font:'+pf.size+'pt "'+pf.font+'"}p{margin:0 0 10pt;line-height:'+pf.lh*100+'%;text-align:justify}p.h{text-align:center;font-weight:bold;font-size:'+pf.hd+'pt}p.numbered-paragraph{padding-left:2.5em;text-indent:-2.5em;text-align:justify}p.fixed-paragraph{font-weight:bold}p.h.numbered-paragraph{text-align:left;text-decoration:underline}p.page-break{display:block;break-before:page!important;page-break-before:always!important;mso-break-type:page-break;height:1px;min-height:1px;line-height:1px;margin:0;padding:0;font-size:1pt;color:transparent}.fluid{background:#dbe8ff;color:#183a68}table{border-collapse:collapse}td,th{border:1px solid #000}table.party-table,table.signature-table{border:0;width:100%;margin:0 0 10pt}table.party-table td,table.signature-table td{border:0;padding:0 3pt;vertical-align:bottom}table.party-table .party-label{width:30%;font-weight:bold;text-align:left}table.party-table .party-colon{width:14px;text-align:center}table.party-table .party-name{white-space:pre-line;text-align:left}table.signature-table .sig-left{width:50%;text-align:left;white-space:pre-line}table.signature-table .sig-right{width:50%;text-align:right;white-space:pre-line}';
const draftFields=new Set(['ctype','documentType','prev_txt','remedy_txt','bprev_txt','antec_txt']);
[...COMMON,...Object.values(SPEC).flatMap(groups=>groups.flatMap(g=>g.f.flatMap(f=>[f,...(f.y||[]),...(f.n||[])])))].forEach(f=>draftFields.add(f.k));
const safeTags=new Set(['P','BR','B','STRONG','I','EM','U','S','SUB','SUP','SPAN','A','UL','OL','LI','TABLE','THEAD','TBODY','TFOOT','TR','TH','TD','IMG']);
function safeDraftHtml(html){
 const parsed=new DOMParser().parseFromString(html,'text/html'),blocked=new Set(['SCRIPT','STYLE','IFRAME','OBJECT','EMBED','SVG','MATH','FORM','INPUT','BUTTON','LINK','META','BASE']);
 function cleanNode(node){
  if(node.nodeType===Node.TEXT_NODE)return;
  if(node.nodeType!==Node.ELEMENT_NODE){node.remove();return}
  const tag=node.tagName;
  if(blocked.has(tag)){node.remove();return}
  const fieldKey=node.getAttribute('data-k'),cls=node.getAttribute('class')||'',kind=node.getAttribute('data-kind'),review=node.getAttribute('data-review'),reviewOriginal=node.getAttribute('data-review-original'),align=node.style.textAlign,href=node.getAttribute('href'),nodeId=node.getAttribute('id'),src=node.getAttribute('src'),alt=node.getAttribute('alt'),colSpan=node.getAttribute('colspan'),rowSpan=node.getAttribute('rowspan');
  [...node.childNodes].forEach(cleanNode);
  if(!safeTags.has(tag)){while(node.firstChild)node.parentNode.insertBefore(node.firstChild,node);node.remove();return}
  [...node.attributes].forEach(a=>node.removeAttribute(a.name));
  if(tag==='P')node.className=cls.split(/\s+/).filter(x=>['h','signature','page-break','auto-added','docx-grid-row','docx-grid-heading','docx-columns-2','docx-columns-3','docx-columns-4'].includes(x)).join(' ');
  if(['P','TD','TH','SPAN'].includes(tag)&&/^annex-[a-z0-9-]+$/i.test(nodeId||''))node.id=nodeId;
  if(tag==='P'&&['fact','ground','deponent','cause-title','counsel-signature','place-date','page-break'].includes(kind))node.dataset.kind=kind;
  if(tag==='P'&&review==='unchanged'&&['fact','ground'].includes(kind)&&reviewOriginal!==null){node.dataset.review='unchanged';node.dataset.reviewOriginal=reviewOriginal}
  if(tag==='P'&&['left','center','right','justify'].includes(align))node.style.textAlign=align;
  if(tag==='SPAN'&&cls.split(/\s+/).includes('ph')&&draftFields.has(fieldKey)){node.className='ph';node.dataset.k=fieldKey}
  else if(tag==='SPAN'&&['fluid','sig-left','sig-right','party-label','party-colon','party-name'].includes(cls))node.className=cls;
  if(tag==='TABLE'&&['party-table','signature-table'].includes(cls))node.className=cls;
  if(tag==='TD'&&['party-label','party-colon','party-name','sig-left','sig-right'].includes(cls))node.className=cls;
  if(tag==='A'&&href&&(/^(https?:|mailto:)/i.test(href)||/^#annex-[a-z0-9-]+$/i.test(href))){node.href=href;if(!href.startsWith('#'))node.rel='noopener noreferrer'}
  if(tag==='IMG'&&src&&/^data:image\/(?:png|jpeg|gif|webp);base64,[a-z0-9+/]+=*$/i.test(src)){node.src=src;if(alt)node.alt=alt.slice(0,500)}
  if((tag==='TD'||tag==='TH')&&colSpan&&/^\d+$/.test(colSpan)&&+colSpan<=20)node.colSpan=+colSpan;
  if((tag==='TD'||tag==='TH')&&rowSpan&&/^\d+$/.test(rowSpan)&&+rowSpan<=20)node.rowSpan=+rowSpan
 }
 [...parsed.body.childNodes].forEach(cleanNode);
 return parsed.body.innerHTML
}
function validateDraft(data){
 if(!data||data.format!=='legal-drafter-draft'||data.version!==1)throw new Error('This is not a supported Legal Drafter backup.');
 if(typeof data.html!=='string'||data.html.length>5*1024*1024)throw new Error('The draft content is missing or too large.');
 if(typeof data.showMargins!=='boolean'||!data.values||typeof data.values!=='object'||Array.isArray(data.values))throw new Error('The backup is incomplete.');
 const type=data.values.ctype;if(!['general',...ldb.TYPES,...Object.keys(SPEC)].includes(type))throw new Error('The backup has an unknown case type.');
 const documentTypes=[...ldb.TYPES,...Object.keys(SPEC)];const values={ctype:type};Object.keys(data.values).forEach(k=>{const v=data.values[k];if(k==='documentType'&&!documentTypes.includes(v))return;if(draftFields.has(k)&&k!=='ctype'&&typeof v==='string'&&v.length<=10000)values[k]=v});
 const page=data.page;
 if(!page||!['cg','delhi','custom'].includes(page.k)||!['legal','a4','letter'].includes(page.paper)||!FONTS.includes(page.font))throw new Error('The backup has invalid page settings.');
 if(page.k==='cg')return{values,page:Object.assign({k:'cg'},PROF.cg),showMargins:data.showMargins,html:safeDraftHtml(data.html)};
 if(page.k==='delhi')return{values,page:Object.assign({k:'delhi'},PROF.delhi),showMargins:data.showMargins,html:safeDraftHtml(data.html)};
 const number=(key,min,max)=>{const n=Number(page[key]);if(!Number.isFinite(n)||n<min||n>max)throw new Error('The backup has invalid page settings.');return n};
 return{values,page:{k:'custom',paper:page.paper,T:number('T',0,10),R:number('R',0,10),B:number('B',0,10),L:number('L',0,10),font:page.font,size:number('size',8,36),hd:number('hd',8,48),lh:number('lh',0.8,3),lock:0},showMargins:data.showMargins,html:safeDraftHtml(data.html)}
}
$('#bDraftSave').onclick=()=>{try{
 const c=E.cloneNode(true);c.querySelectorAll('.pbk').forEach(x=>x.remove());c.querySelectorAll('[contenteditable]').forEach(x=>x.removeAttribute('contenteditable'));c.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));
 const data={format:'legal-drafter-draft',version:1,savedAt:new Date().toISOString(),values:vals,page:pf,showMargins:showM,html:c.innerHTML};
 const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='legal-draft-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Draft backup downloaded')
 }catch(x){console.error('Could not export draft backup',x);toast('Could not export draft backup: '+x.message)}};
$('#draftFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{
 if(f.size>5*1024*1024)throw new Error('The backup file is too large (5 MB maximum).');
 const data=validateDraft(JSON.parse(await f.text()));
 if(!confirm('Replace the current draft with the contents of this backup?'))return;
 Object.keys(vals).forEach(k=>delete vals[k]);Object.assign(vals,data.values);pf=data.page;showM=data.showMargins;E.innerHTML=data.html;cur=-1;[...E.children].forEach(el=>stamp(el));
 side();fillIns();$('#prof').value=pf.k;setMT();sync();applyPage();if(P().length)pick(0);toast('Draft restored from '+f.name)
 }catch(x){console.error('Could not open draft backup',x);toast('Could not open draft: '+x.message)}finally{e.target.value=''}};
$('#bSave').onclick=()=>{try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+wordHtml()],{type:'application/msword'}));a.download=(($('#archiveName').value||'draft').replace(/[\\/:*?"<>|]/g,'_'))+'.doc';document.body.append(a);a.click();a.remove();toast('Word file saved: legal size, margins kept')}catch(x){toast('Use Copy for Word')}};
$('#bCopy').onclick=()=>{const h=document.createElement('div');h.innerHTML=clean();h.style.cssText='position:fixed;left:-9999px;font:'+pf.size+'pt "'+pf.font+'"';h.querySelectorAll('p').forEach(p=>{p.style.cssText='margin:0 0 10pt;line-height:'+pf.lh*100+'%;text-align:'+(p.style.textAlign||'justify')+(p.classList.contains('h')?';text-align:center;font-weight:bold;font-size:'+pf.hd+'pt':'')});document.body.append(h);const r=document.createRange();r.selectNodeContents(h);const s=getSelection();s.removeAllRanges();s.addRange(r);let ok=false;try{ok=document.execCommand('copy')}catch(x){}s.removeAllRanges();h.remove();toast(ok?'Copied: paste into Word':'Copy blocked: select text and copy manually')};
const helpEntries={writ:[{rule:'Rules 43–44',title:'Prior petition disclosure',text:'That an application on the same cause of action was [not previously filed / previously filed before this Court as __________ and resulted in __________].'},{rule:'Rule 44(1)',title:'Synopsis and chronology',text:'SYNOPSIS: The material dates and events are set out chronologically below, together with the relevant provisions of law and the authorities relied upon.'},{rule:'Rule 44(2)',title:'Distinct ground',text:'Because, __________. [State one distinct ground at a time and support it with the relevant record or authority.]'},{rule:'Rule 45',title:'Supporting annexure',text:'The averment in paragraph __________ is supported by Annexure __________, being a copy of __________ dated __________.'},{rule:'Rule 46',title:'Separate interim request',text:'[Prepare a separate interim-relief application where a stay, injunction or other interim order is sought. Identify the exact order and the precise temporary relief requested.]'},{rule:'Rule 47',title:'Advance notice',text:'[Record whether advance notice with the petition and annexures was served on the appropriate law officer, and state the date and proof of service.]'}],bail:[{rule:'Rules 117–120',title:'Earlier bail applications',text:'The applicant states that bail applications concerning this crime number were [not previously filed / previously filed as __________ before __________ and were disposed of on __________].'},{rule:'Rule 120',title:'Co-accused status',text:'The applicant states that bail applications of the co-accused are [not pending / pending / disposed of]. Particulars: __________.'},{rule:'Rule 118',title:'Notice to prosecutor',text:'[Record service of notice of this bail application on the Public Prosecutor / Advocate General and the date of service.]'},{rule:'Rules 117, 120',title:'Affidavit support',text:'[Check that the affidavit is by the applicant or other person permitted by the applicable rule, and identify the deponent and source of knowledge.]'},{rule:'Drafting prompt',title:'Custody and case status',text:'The applicant has been in custody since __________. The present stage of the proceedings is __________. [Verify dates and case status against the record.]'},{rule:'Drafting prompt',title:'Ground',text:'Because, __________. [State the case-specific reason for the relief sought and connect it to the record.]'}],general:[{rule:'Rule 123',title:'Cause title and district',text:'[Check that the cause title gives the full party particulars and identifies the district from which the matter arises.]'},{rule:'Rule 130',title:'Chronology and index',text:'[Prepare a paginated index and a synopsis of the relevant dates and events. Check that annexures and page references agree with the final record.]'},{rule:'Drafting prompt',title:'Record-backed paragraph',text:'That __________. [Identify the supporting document or record page and verify the date and particulars.]'},{rule:'Drafting prompt',title:'Prayer',text:'It is, therefore, prayed that this Hon’ble Court may be pleased to __________. [State the exact relief and any consequential direction sought.]'}]};
const helpButton=document.createElement('button');helpButton.type='button';helpButton.className='tbtn draft-help-button';helpButton.id='bDraftHelp';helpButton.title='Show drafting prompts from the Chhattisgarh High Court Rules';helpButton.setAttribute('aria-label','Drafting help');helpButton.innerHTML='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6m-5 3h4m-2-20a7 7 0 0 0-4 12.75c.7.5 1 1.1 1 2.25h6c0-1.15.3-1.75 1-2.25A7 7 0 0 0 12 1z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Drafting help</span>';$('#titlebar').insertBefore(helpButton,$('#bPreview'));
const helpDialog=document.createElement('dialog');helpDialog.id='draftHelpDialog';helpDialog.className='draft-help-dialog';helpDialog.innerHTML='<header><div><h2>Drafting prompts</h2><p>Rule-based suggestions for you to review and adapt to this case.</p></div><button type="button" id="helpClose" aria-label="Close drafting help">Close</button></header><div class="help-content"><div id="helpChoices" class="help-choices"></div><section class="help-selected"><span id="helpRule">Select a prompt</span><p id="helpText">Choose an item to see suggested wording.</p><button type="button" id="helpInsert" disabled>Insert into draft</button></section><p class="help-source">Based on the supplied Chhattisgarh High Court Rules, 2007 (amended to 10 January 2025). Prompts are not legal advice; verify the current rule, facts, and required format before use. <a href="/CGHC_Rules_2007_as_on_2025-01-10.pdf" target="_blank" rel="noopener">Open the rules PDF</a></p></div>';document.body.append(helpDialog);let helpRange=null,selectedHelp=null;
function openDraftHelp(){const selection=getSelection();helpRange=selection&&selection.rangeCount&&E.contains(selection.anchorNode)?selection.getRangeAt(0).cloneRange():null;const kind=vals.documentType||vals.ctype||curRec?.type||'general',items=/^(service|wps|wpc|whc|wpl|wpt|wpa227|wpcr|pil)$/.test(kind)?helpEntries.writ:/^(bail|abail|bail_objection)$/.test(kind)?helpEntries.bail:helpEntries.general,choices=$('#helpChoices');choices.replaceChildren();selectedHelp=null;$('#helpRule').textContent='Select a prompt';$('#helpText').textContent='Choose an item to see suggested wording.';$('#helpInsert').disabled=true;items.forEach(item=>{const button=document.createElement('button');button.type='button';button.className='help-choice';button.innerHTML='<small>'+item.rule+'</small><strong>'+item.title+'</strong>';button.onclick=()=>{selectedHelp=item;choices.querySelectorAll('.help-choice').forEach(x=>x.classList.toggle('selected',x===button));$('#helpRule').textContent=item.rule;$('#helpText').textContent=item.text;$('#helpInsert').disabled=false};choices.append(button)});if(!helpDialog.open)helpDialog.showModal()}
helpButton.onclick=openDraftHelp;$('#helpClose').onclick=()=>helpDialog.close();helpDialog.addEventListener('click',e=>{if(e.target===helpDialog)helpDialog.close()});$('#helpInsert').onclick=async()=>{if(!selectedHelp)return;const p=document.createElement('p');p.textContent=selectedHelp.text;p.className='auto-added';if(helpRange&&E.contains(helpRange.startContainer)){const node=helpRange.startContainer.nodeType===1?helpRange.startContainer:helpRange.startContainer.parentElement,block=node&&node.closest("#doc > p");if(block)block.after(p);else E.append(p);helpRange=null}else E.append(p);stamp(p,'body');tagLegalSections();tokenize(E);save();helpDialog.close();await flushSave();toast('Prompt inserted. Replace every bracketed field before use.')};
$('#bSide').onclick=()=>{S.classList.toggle('hide');setTimeout(()=>{layout&&layout()},50)};$('#bChecks').title='Review draft';$('#bChecks').querySelector('span').textContent='Review';$('#bChecks').onclick=showChecks;const reviewButton=$('#bChecks');reviewButton.innerHTML='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l3 3v6M15 3v4h4M8 11h6M8 15h4M8 19h3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="17.5" cy="17.5" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m20.5 20.5 2 2" fill="none" stroke="currentColor" stroke-width="1.8"/></svg><span>Review</span>';reviewButton.title='Review this draft for missing filing details';
document.querySelectorAll('button,select').forEach(control=>{if(control.querySelector('svg')&&!control.title)control.title=control.getAttribute('aria-label')||control.querySelector('span')?.textContent.trim()||control.textContent.trim()||'Drafting tool'});

function extractFields(){
 const one=E.innerText.replace(/\u00a0/g,' ').replace(/\s+/g,' '),set=(k,v)=>{v=(v||'').trim().replace(/[\s,.;:–-]+$/,'');if(v&&!vals[k])vals[k]=v},mt=(s,re)=>(s.match(re)||[])[1];
 const cs=one.search(/(PETITIONER|APPLICANT)S?\s*:/i),cz=cs>=0?one.slice(cs,cs+900):'';
 if(cz){set('pname',mt(cz,/(?:PETITIONER|APPLICANT)S?\s*:\s*([^,]+?)(?:,|\s+[SDW]\/o|\s+VERSUS|$)/i));set('pfather',mt(cz,/[SDW]\/o\.?\s*([^,]+)/i));set('page',mt(cz,/aged about\s*(\d+)/i));set('occ',mt(cz,/Occupation\s*[–-]\s*([^,]+)/i));
  set('paddr',mt(cz,/R\/o\.?\s*[-–]?\s*(.+?)(?=,?\s*P\.O\.|,?\s*P\.S\.|,?\s*PIN|\s*VERSUS|\s*-{3,}|\.\s|$)/i));set('po',mt(cz,/P\.O\.?\s*[-–]?\s*([^,]+)/i));set('ps_addr',mt(cz,/P\.S\.?\s*[-–]?\s*([^,]+?)(?=,?\s*PIN|\s+VERSUS|\.|$)/i));set('pin',mt(cz,/PIN\s*[-–]?\s*(\d{6})/i))}
 set('district',mt(one,/Matter arising from District:\s*([A-Za-z ]+?)\)/i)||mt(one,/Police Station[^.]{0,50}?District\s*[-–:]?\s*([A-Za-z]+)/i));
 set('crime_no',mt(one,/Crime\s*No\.?\s*[-–:]?\s*(\d+\/\d{4})/i));set('fir_no',mt(one,/FIR\s*No\.?[^:]{0,12}:\s*(\d+\/\d{4})/i)||vals.crime_no);
 set('fir_date',mt(one,/FIR\s*No[^:]*:\s*[\d\/]+,\s*(\d\d\.\d\d\.\d{4})/i)||mt(one,/FIR\s*(?:dated|date)\s*:?\s*(\d\d[.\/]\d\d[.\/]\d{4})/i));
 set('ps',mt(one,/Police Station\s*[-–:]?\s*([A-Za-z ]+?)(?:,|\s+District)/i));set('sections',mt(one,/(?:OFFENCE\s*U\/S\.?|offences? punishable under(?: Sections?)?)\s*[-–:]?\s*([^.]{3,120})/i));
 set('order_date',mt(one,/order\s+dated\s*(\d\d\.\d\d\.\d{4})/i));set('sess_ba_no',mt(one,/B\.?\s?A\.?\s*(?:No\.?)?\s*[-–:]?\s*(\d+\/\d{4})/i));set('sess_court',mt(one,/before the (?:learned\s+)?([A-Z][A-Za-z ]+?(?:Judge|Court)[^,]*?)(?:,|\s+which)/));
 set('stage',mt(one,/STATUS\s*[-–:]\s*([^.]{3,80})/i));set('arrest_date',mt(one,/arrested on\s*(\d\d\.\d\d\.\d{4})/i));
 const ps=P().map(p=>p.innerText.trim()),strip=x=>x.replace(/^\d+(\.\d+)*\.?\s*/,''),
 sec=(a,b)=>{const i=ps.findIndex(x=>a.test(x)&&x.length<70);if(i<0)return'';const o=[];for(let j=i+1;j<ps.length&&!(b.test(ps[j])&&ps[j].length<70);j++)if(ps[j])o.push(strip(ps[j]));return o.join('\n')};
 let st=sec(/^\d*\.?\s*PROSECUTION STORY\s*$/i,/^\d*\.?\s*(GROUNDS|PRAYER)/i).split('\n')[0];if(!st){const x=ps.find(p=>/^\d*\.?\s*As per the prosecution/i.test(p));st=x?strip(x):''}
 set('story',st);set('facts_txt',sec(/^\d*\.?\s*FACTS OF THE CASE/i,/^\d*\.?\s*GROUNDS/i));set('grounds_txt',sec(/^\d*\.?\s*G\s?R\s?O\s?U\s?N\s?D\s?S\b/i,/^\d*\.?\s*(PRAYER|P R A Y E R|RELIEF)/i));
 const ri=ps.findIndex(p=>/^RESPONDENTS?\s*:/i.test(p));if(ri>=0){const o=[ps[ri].replace(/^RESPONDENTS?\s*:\s*/i,'')];for(let j=ri+1;j<ps.length&&o.length<25&&!/^(WRIT PETITION UNDER|The petitioner|\(Matter arising)/i.test(ps[j])&&!/^[A-Z .()\/-]{12,}$/.test(ps[j]);j++)o.push(ps[j]);set('resp',o.join('\n'))}
 set('relief_txt',sec(/^\d*\.?\s*RELIEF/i,/^(An affidavit|CERTIFICATE|C E R T|BILASPUR)/i));set('order_txt',(sec(/^\d*\.?\s*PARTICULARS OF THE CAUSE/i,/^(SUBJECT MATTER|\d*\.?\s*WHETHER CAVEAT)/i)||'').split('\n')[0]);set('pil_subject',mt(E.innerText,/\(\s*(SEEKING[^)]{10,400})\)/i));
 set('counsel',mt(E.innerText,/([A-Za-z][A-Za-z .]{3,40}?)\s*\n\s*COUNSEL FOR/i))}
function wrapCtx(re,k){const w=document.createTreeWalker(E,4,{acceptNode:n=>n.parentElement.closest('.ph')?2:1}),n=[];while(w.nextNode())n.push(w.currentNode);let c=0;
 n.forEach(t=>{const m=t.nodeValue.match(re);if(!m)return;const i=m.index+m[1].length,mid=t.splitText(i);mid.splitText(m[2].length);const s=document.createElement('span');s.className='ph';s.dataset.k=k;mid.replaceWith(s);c++});return c}
function linkAll(){let n=0;allFields().filter(f=>f.t!=='yn'&&f.t!=='sel'&&!['date','place','page','district'].includes(f.k)).map(f=>f.k).filter((k,i,a)=>a.indexOf(k)===i)
 .sort((a,b)=>(vals[b]||'').length-(vals[a]||'').length).forEach(k=>{const v=vals[k];if(v&&v.length>=3&&v.length<=500&&!E.querySelector('.ph[data-k="'+k+'"]'))n+=wrapAll(v,k)});
 if(vals.page&&!E.querySelector('.ph[data-k=page]'))n+=wrapCtx(/(aged about\s*)(\d{1,3})(\s*years)/i,'page');return n}
function autoFill(){extractFields();const n=linkAll();sync();toast(n?'Fields read from the draft; '+n+' place(s) now linked':'Fields read; nothing new to link')}
function showModal(h){const m=$('#modal');m.innerHTML='<div class="mbox">'+h+'<p><button id="mclose">Close</button></p></div>';m.style.display='flex';$('#mclose').onclick=()=>m.style.display='none'}
function showChecks(){openReview()}
function toast(m){const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(t._t);t._t=setTimeout(()=>t.style.display='none',2600)}
let st,maxSt;
async function persist(){if(!curRec)return true;try{const record=Object.assign({},curRec,{data:captureDraft(),name:($('#archiveName').value.trim()||curRec.name),pname:vals.pname||'',ref:vals.crime_no||vals.sess_ba_no||'',updated:Date.now()});await ldb.put(record);curRec=record;$('#saveStatus').textContent='Saved on this device · '+new Date().toLocaleTimeString();return true}catch(error){console.error('Save failed',error);$('#saveStatus').textContent='Save failed';toast('Could not save to the local database: '+error.message);return false}}
function flushSave(){clearTimeout(st);clearTimeout(maxSt);maxSt=null;return persist()}
function save(){layout();clearTimeout(st);$('#saveStatus').textContent='Saving…';st=setTimeout(()=>flushSave(),1200);if(!maxSt)maxSt=setTimeout(()=>flushSave(),5000)}
const dbSave=document.createElement('button');dbSave.type='button';dbSave.className='tbtn';dbSave.id='bLocalSave';dbSave.title='Save this draft now';dbSave.innerHTML='<svg class="ic"><use href="#i-save"/></svg><span>Save</span>';$('#titlebar').insertBefore(dbSave,$('#bSave'));dbSave.onclick=async()=>{clearTimeout(st);clearTimeout(maxSt);maxSt=null;E.querySelectorAll('.auto-added').forEach(p=>p.classList.remove('auto-added'));if(await persist())toast('Draft saved')};
const fileRow=document.querySelector('#r-file .rg .row');
['bDashboard','bOpenDocx','bOpenDraft','bLocalSave','bDraftSave','bCopy','bSave','bPreview','bPrint'].forEach(id=>{const b=$('#'+id);if(!b)return;b.classList.remove('tbtn');b.classList.add('rb');fileRow.append(b)});
const textOpenInput=document.createElement('input');textOpenInput.type='file';textOpenInput.accept='.txt,.md,.markdown,text/plain,text/markdown';textOpenInput.hidden=true;textOpenInput.id='textOpenInput';document.body.append(textOpenInput);
const textOpenButton=document.createElement('button');textOpenButton.type='button';textOpenButton.className='rb';textOpenButton.id='bOpenText';textOpenButton.title='Open a plain-text or Markdown draft';textOpenButton.innerHTML='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h10l4 4v14H5zM15 3v4h4M8 12h8M8 16h8" fill="none" stroke="currentColor" stroke-width="1.8"/></svg><span>Open text / MD</span>';fileRow.insertBefore(textOpenButton,$('#bOpenDraft'));textOpenButton.onclick=()=>textOpenInput.click();
function escapeImported(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
async function importPlainText(file){if(!confirm('Replace the current draft with this text or Markdown file?'))return;const text=await file.text();if(text.length>1000000)throw new Error('Text files are limited to 1 MB.');if(!text.trim())throw new Error('The file contains no text.');const kind=identifyCaseType(text),lines=text.replace(/\u0000/g,' ').replace(/\r\n?/g,'\n').split('\n'),blocks=[];let blank=false;for(let raw of lines){let line=raw.replace(/\t/g,' ').replace(/[\u00a0\u2007\u202f]/g,' ').replace(/ {2,}/g,' ').trim();if(!line){if(blocks.length&&!blank)blocks.push('<p><br></p>');blank=true;continue}blank=false;const md=line.match(/^(#{1,6})\s+(.+)$/);if(md)line=md[2].trim();if(/^---+$/.test(line))continue;let body=escapeImported(line).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\*(.+?)\*/g,'<em>$1</em>').replace(/`([^`]+)`/g,'<code>$1</code>');const heading=!!md||(/^[A-Z][A-Z\s/&()'-]{3,90}$/.test(line)&&/[A-Z]{3}/.test(line));const numbered=/^(?:\(?\d+(?:\.\d+)*\)?[.)]|[ivxlcdm]+[.)])\s+/i.test(line);blocks.push('<p'+(heading?' class="h"':numbered?' class="numbered-paragraph"':'')+'>'+body+'</p>')};E.innerHTML=blocks.join('')||'<p><br></p>';[...E.children].forEach(el=>stamp(el,el.classList.contains('h')?'heading':'body'));Object.keys(vals).forEach(k=>delete vals[k]);vals.ctype=kind;vals.documentType=kind==='service'?'wps':kind;pf={k:'custom',paper:'legal',T:2.54,R:2.54,B:2.54,L:5.08,font:'Times New Roman',size:14,hd:14,lh:1.5,lock:0};$('#prof').value='custom';showM=true;setMT();$('#archiveName').value=file.name.replace(/\.(txt|md|markdown)$/i,'').slice(0,120);normalizeSignatureBlocks();autoAddMissingHeadings(kind);tagLegalSections();tokenize(E);markFluidContent();fillIns();autoFill();applyPage();if(P().length)pick(0);showEditor();$('#importNotice').textContent='Text imported in Chhattisgarh filing format: 14 pt, 1.5 line spacing, 2 inch left margin. Review category and wording.';$('#importNotice').style.display='block';await flushSave();setTimeout(()=>retype(kind),700);toast('Opened '+file.name+' in the legal editor')}
textOpenInput.onchange=async e=>{const f=e.target.files[0];if(!f)return;try{await importPlainText(f)}catch(error){toast('Could not open text file: '+error.message)}finally{e.target.value=''}};
$('#bDashboard').title='New document / Library';$('#bDashboard span').textContent='New / Library';
const emptyClipboard=document.querySelector('#r-file .rg:nth-child(2)');if(emptyClipboard&&!emptyClipboard.querySelector('button,select'))emptyClipboard.remove();
(async function init(){try{await ldb.ready;ldb.migrationWarnings.forEach(message=>toast(message));const params=new URLSearchParams(location.search),rawType=params.get('type')||window.LD_TYPE||'general',requested=rawType==='service'?'wps':rawType,TYPE=ldb.TYPES.includes(requested)||Object.prototype.hasOwnProperty.call(SPEC,requested)?requested:'general',id=params.get('id'),rec=id?ldb.get(TYPE,id):null;place();
 if(rec&&rec.data){curRec=rec;$('#archiveName').value=rec.name||'';try{loadData(rec.data)}catch(error){console.error(error);toast('This draft could not be read: '+error.message)}}
 else{const name=(params.get('name')||'').trim().slice(0,120);curRec={id:ldb.newId(),type:TYPE,name:name||ldb.defaultName(TYPE),created:Date.now()};$('#archiveName').value=curRec.name;newDraft(TYPE);try{const next=new URLSearchParams();if(params.has('type'))next.set('type',TYPE);next.set('id',curRec.id);history.replaceState(null,'',location.pathname+'?'+next.toString())}catch(error){console.warn('Could not set the draft URL',error)}}
 const badge=[...document.querySelectorAll('#titlebar span')].find(x=>x.textContent.trim()==='Blank draft');if(badge)badge.textContent=ldb.LABEL[TYPE]||'Draft';document.title=($('#archiveName').value||'Draft')+' – Legal Drafter';setMT();applyPage();if(!DESK())S.classList.add('hide')
 }catch(error){console.error('Draft database initialization failed',error);$('#saveStatus').textContent='Database unavailable';toast('Draft database unavailable: '+error.message)}})();
