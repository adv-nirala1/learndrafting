
const $=s=>document.querySelector(s),esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const initialQuery=new URLSearchParams(location.search).get('q')||'';
let st={t:location.hash.slice(1)||'all',q:initialQuery,sort:'updated'},priorTimer=null,priorSearchId=0,selectedPriorCase=null,priorDocuments=[],caseDrafts=[],caseSearchTimer=null,caseSearchId=0;
const draftSearchCache=new WeakMap();
function draftSearchText(record){let cached=draftSearchCache.get(record);if(!cached||cached.updated!==record.updated){cached={updated:record.updated,text:((record.name||'')+' '+(record.pname||'')+' '+(record.ref||'')+' '+(ldb.LABEL[record.type]||'')+' '+JSON.stringify(record.data||{})).toLowerCase()};draftSearchCache.set(record,cached)}return cached.text}
function matchesKeywords(record,query){if(!query.trim())return true;const text=draftSearchText(record);return query.split(/[,;]/).map(group=>group.trim().toLowerCase().split(/\s+/).filter(Boolean)).filter(group=>group.length).some(group=>group.every(word=>text.includes(word)))}
function toast(m){const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(t._t);t._t=setTimeout(()=>t.style.display='none',2600)}
function dl(name,obj){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}));a.download=name;document.body.append(a);a.click();a.remove()}
function searchPrior(query){
 clearTimeout(priorTimer);const panel=$('#priorResults'),list=$('#priorResultsList'),id=++priorSearchId;
 if(!query.trim()){panel.hidden=true;list.textContent='';return}
 panel.hidden=false;const searchBox=$('#q').getBoundingClientRect();panel.style.top=Math.min(innerHeight-400,searchBox.bottom+6)+'px';panel.style.left=Math.max(12,Math.min(searchBox.left,innerWidth-600))+'px';panel.style.width=Math.min(600,innerWidth-24)+'px';list.textContent='Searching prior-case passages…';
 priorTimer=setTimeout(async()=>{try{
  const response=await fetch('/api/prior-cases/search?q='+encodeURIComponent(query),{credentials:'same-origin'});
  if(response.redirected)throw new Error('Your sign-in session expired. Sign in again.');
  if(!response.ok)throw new Error('Prior-case search failed. Try a shorter query.');
  const results=await response.json();if(id!==priorSearchId)return;
  const grouped=new Map();
  results.forEach(result=>{
   const group=grouped.get(result.documentId)||{record:result,passages:[]};
   group.passages.push(result);grouped.set(result.documentId,group)
  });
  const visible=[...grouped.values()].filter(({record})=>st.t==='all'||inferCopyType(record)===st.t||
   (st.t==='wpc'&&/habeas|article 227|labour|tax|criminal writ/i.test([record.title,record.caseCategory,record.topicTags].join(' '))));
  list.innerHTML=visible.length?visible.map(({record,passages})=>
   '<article class="prior-hit"><div><h3>'+esc(record.title||'Untitled prior case')+'</h3><p class="prior-meta"><span class="tag">'+esc(record.caseCategory||'Unclassified')+'</span> '+esc(record.topicTags||'')+
   (record.caseNumber?' · Case '+esc(record.caseNumber):'')+(record.court?' · '+esc(record.court):'')+(record.decisionDate?' · '+esc(record.decisionDate):'')+'</p></div>'+
   '<button class="preview-button" type="button" data-preview="'+esc(record.documentId)+'">Open read-only</button>'+
   passages.map(p=>'<blockquote><strong>'+esc(p.heading||'Document text')+'</strong><br>'+esc(p.excerpt||'')+'</blockquote>').join('')+
   '</article>').join(''):'<p class="empty">No prior-case passages match these keywords.</p>';
 }catch(error){if(id===priorSearchId)list.textContent=error.message}},250)
}
function searchNewCaseDrafts(query){
 clearTimeout(caseSearchTimer);const id=++caseSearchId;
 caseSearchTimer=setTimeout(async()=>{
  try{
   const response=await fetch('/api/cases/search?q='+encodeURIComponent(query),{credentials:'same-origin'});
   if(response.redirected)throw new Error('Your sign-in session expired. Sign in again.');
   if(!response.ok)throw new Error('New-case draft search failed. Try a shorter query.');
   const results=await response.json();if(id!==caseSearchId)return;
   caseDrafts=results;render()
  }catch(error){if(id===caseSearchId)toast(error.message)}
 },180)
}

function ensureCopyTypes(){
 const select=$('#copyType');
 if(select.options.length)return;
 [...ldb.TYPES].sort((a,b)=>ldb.LABEL[a].localeCompare(ldb.LABEL[b]))
  .forEach(type=>select.add(new Option(ldb.LABEL[type],type)))
}
function inferCopyType(sourceRecord){
 const text=[sourceRecord.title,sourceRecord.caseCategory,sourceRecord.topicTags].join(' ').toLowerCase();
 return classifyDraft(text)
}function priorSummaryType(record){return inferCopyType({title:record.title,caseCategory:record.caseCategory,topicTags:record.topicTags})}
async function loadPriorLibrary(){
 try{const response=await fetch('/api/prior-cases/library',{credentials:'same-origin'});if(!response.ok)throw new Error('Reference library could not be loaded.');priorDocuments=await response.json()}
 catch(error){console.error('Could not load prior-case library',error);priorDocuments=[]}
}
function renderPriorLibrary(){
 const panel=$('#priorLibrary'),list=$('#priorLibraryList'),q=st.q.trim().toLowerCase();
 const rows=priorDocuments.filter(r=>(st.t==='all'||priorSummaryType(r)===st.t||st.t==='wpc'&&/habeas|article 227|labour|tax|criminal writ/i.test([r.title,r.caseCategory,r.topicTags].join(' ')))&&(!q||[r.title,r.caseNumber,r.court,r.caseCategory,r.topicTags,r.sourceFilename].join(' ').toLowerCase().includes(q)));
 panel.hidden=!rows.length;
 list.innerHTML=rows.slice(0,100).map(r=>'<article class="prior-library-row"><div><strong>'+esc(r.title||r.sourceFilename||'Untitled reference')+'</strong><div class="draft-meta">'+esc(r.caseCategory||'Unclassified')+(r.topicTags?' · '+esc(r.topicTags):'')+(r.sourceFilename?' · '+esc(r.sourceFilename):'')+'</div></div><button type="button" data-prior-open="'+esc(r.id)+'">Preview</button></article>').join('')+(rows.length>100?'<p class="draft-meta">Showing the first 100 matches. Refine your search to narrow the list.</p>':'');
}
async function openPriorPreview(documentId){
 const panel=$('#priorPreview'),sections=$('#previewSections');
 ensureCopyTypes();
 selectedPriorCase=null;
 $('#copyPriorCase').disabled=true;
 $('#previewTitle').textContent='Loading prior-case example…';
 $('#previewMeta').textContent='';
 $('#previewStatus').textContent='Loading read-only source text…';
 sections.replaceChildren();
 $('#sourceRecordLink').href='/prior-cases/'+encodeURIComponent(documentId);
 if(!panel.open)panel.showModal();
 try{
  const response=await fetch('/api/prior-cases/'+encodeURIComponent(documentId),{credentials:'same-origin'});
  if(response.redirected)throw new Error('Your sign-in session expired. Sign in again.');
  if(!response.ok)throw new Error('The read-only preview could not be loaded.');
  const sourceRecord=await response.json();
  selectedPriorCase=sourceRecord;
  $('#previewTitle').textContent=sourceRecord.title||'Prior-case example';
  $('#previewMeta').textContent=[
   sourceRecord.caseCategory||'Unclassified',
   sourceRecord.caseNumber?'Case '+sourceRecord.caseNumber:'',
   sourceRecord.court||'',
   sourceRecord.decisionDate||'',
   (sourceRecord.sourceFiles||[]).join(', ')
  ].filter(Boolean).join(' · ');
  sections.replaceChildren();
  (sourceRecord.sections||[]).forEach(section=>{
   const article=document.createElement('article');
   article.className='preview-section';
   const heading=document.createElement('h3');
   heading.textContent=section.heading||section.type||'Extracted text';
   const body=document.createElement('pre');
   body.textContent=section.content||'';
   article.append(heading,body);
   sections.append(article)
  });
  $('#previewStatus').textContent=sourceRecord.sections&&sourceRecord.sections.length
   ?'Read-only preview. Creating a working copy will not change this source record.'
   :'No text was extracted from this document.';
  $('#copyType').value=inferCopyType(sourceRecord);
  $('#copyPriorCase').disabled=!(sourceRecord.sections||[]).length
 }catch(error){
  selectedPriorCase=null;
  $('#previewStatus').textContent=error.message;
  $('#copyPriorCase').disabled=true
 }
}
function escapeText(text){
 return String(text).replace(/[&<>"]/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[char]))
}
function highlightedCopyText(text,section){
 const body=String(text||'');
 const heading=(section.heading||'').toLowerCase(),type=(section.type||'').toLowerCase();
 const emphasize=/facts|prosecution_story|impugned|order/.test(heading+' '+type);
 const mark=value=>'<span class="fluid">'+value+'</span>';
 if(emphasize)return mark(escapeText(body));
 const pattern=/\b(?:\d{1,2}[./-]\d{1,2}[./-]\d{2,4}|\d{4}-\d{2}-\d{2}|impugned\s+(?:order|action)|order\s+(?:dated|passed)|date\s+of\s+(?:the\s+)?order)\b/gi;
 let result='',offset=0,match;
 while((match=pattern.exec(body))!==null){
  result+=escapeText(body.slice(offset,match.index))+mark(escapeText(match[0]));
  offset=match.index+match[0].length
 }
 return result+escapeText(body.slice(offset))
}
function makeEditableCopyHtml(sourceRecord){
 const content=[];
 let sourceCharacters=0;
 for(const section of sourceRecord.sections||[]){
  const heading=escapeText(section.heading||section.type||'Extracted text');
  content.push('<p class="h">'+heading+'</p>');
  const paragraphs=String(section.content||'').split(/\r?\n/);
  for(const paragraph of paragraphs){
   if(!paragraph.trim())continue;
   sourceCharacters+=paragraph.length;
   content.push('<p>'+highlightedCopyText(paragraph,section)+'</p>')
  }
 }
 const html=content.join('');
 if(sourceCharacters>1_000_000||html.length>4_500_000)
  throw new Error('This source is too large to copy into the editor safely. Download the original and create a smaller working extract.');
 return html
}
async function createEditableCopy(){
 if(!selectedPriorCase)return;
 try{
  const type=$('#copyType').value;
  const values={ctype:type==='wps'?'service':type,documentType:type};
  const html=makeEditableCopyHtml(selectedPriorCase);
  const record={
   id:ldb.newId(),
   type,
   name:('Working copy - '+(selectedPriorCase.title||'Prior case')).slice(0,120),
   pname:'',
   ref:'Prior-case example #'+selectedPriorCase.id,
   created:Date.now(),
   updated:Date.now(),
   data:{
    format:'legal-drafter-draft',
    version:1,
    savedAt:new Date().toISOString(),
    values,
    page:{k:'custom',paper:'legal',font:'Times New Roman',T:2.54,R:2.54,B:2.54,L:5.08,size:14,hd:14,lh:1.5,lock:0},
    showMargins:true,
    html
   }
  };
  await ldb.put(record);
  location.href=editorUrl(type,record.id)
 }catch(error){
  toast('Could not create the working copy: '+error.message)
 }
}
async function downloadWholeBackup(){
 const response=await fetch('/api/backup',{credentials:'same-origin'});
 if(response.redirected)throw new Error('Your sign-in session expired. Sign in again.');
 if(!response.ok)throw new Error('The whole-app backup could not be created.');
 const url=URL.createObjectURL(await response.blob()),link=document.createElement('a');
 link.href=url;link.download='legal-drafter-backup.zip';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
function classifyDraft(text,name=''){
 const s=(name+' '+text).toLowerCase();
 if(/w\.?\s*p\.?\s*\(\s*hc\s*\)|habeas corpus/i.test(s))return'whc';
 if(/w\.?\s*p\.?\s*\(\s*pil\s*\)|public interest litigation/i.test(s))return'pil';
 if(/\bWPS\b|w\.?\s*p\.?\s*\(\s*s\s*\)|writ petition\s*\(service\)|service matter/i.test(s))return'wps';
 if(/w\.?\s*p\.?\s*\(\s*l\s*\)|labour and industrial matter/i.test(s))return'wpl';
 if(/w\.?\s*p\.?\s*\(\s*t\s*\)|tax matter/i.test(s))return'wpt';
 if(/\bWPC\b|w\.?\s*p\.?\s*\(\s*c\s*\)|writ petition\s*\(civil\)/i.test(s))return'wpc';
 if(/w\.?\s*p\.?\s*\(\s*art\.?\s*227\s*\)|article\s*227/i.test(s))return'wpa227';
 if(/w\.?\s*p\.?\s*\(\s*cr\.?\s*\)|criminal writ/i.test(s))return'wpcr';
 if(/writ appeal/i.test(s))return'writ_appeal';
 if(/writ petition/i.test(s))return/appointment|promotion|pension|seniority|\bservice\b|post of/i.test(s)?'wps':'wpc';
 if(/first appeal\s*\(\s*mat|f\.a\.\s*\(\s*mat/i.test(s))return'first_appeal_mat';
 if(/first appeal\s*\(\s*misc|f\.a\.\s*\(\s*misc/i.test(s))return'first_appeal_misc';
 if(/first appeal|f\.a\.\s*(?:no\.?|number)/i.test(s))return'first_appeal';
 if(/second appeal|\bs\.a\.\s*(?:no|number)/i.test(s))return'second_appeal';
 if(/miscellaneous appeal|\bm\.a\.\s*(?:no|number)/i.test(s))return'misc_appeal';
 if(/m\.a\.c\.|compensation appeal/i.test(s))return'mac';
 if(/civil revision|\bc\.r\.\s*(?:no|number)/i.test(s))return'civil_revision';
 if(/review petition/i.test(s))return'review_petition';if(/transfer petition\s*\(\s*civil|tr\.\s*pet\.\s*\(\s*civil/i.test(s))return'transfer_civil';
 if(/transfer petition\s*\(\s*criminal|tr\.\s*pet\.\s*\(\s*criminal/i.test(s))return'transfer_criminal';
 if(/anticipatory|anticipation of bail|m\.cr\.c\.\s*\(a\)/i.test(s))return'abail';
 if(/bail application|regular bail|m\.cr\.c\./i.test(s))return'bail';
 if(/criminal appeal|\bcr\.a\./i.test(s))return'criminal_appeal';if(/acquittal appeal|acq\.\s*app\./i.test(s))return'acquittal_appeal';
 if(/criminal revision|cr\.rev\./i.test(s))return'criminal_revision';if(/criminal miscellaneous petition|cr\.m\.p\./i.test(s))return'crmp';
 if(/criminal reference|cr\.\s*ref\./i.test(s))return'criminal_reference';if(/contempt case/i.test(s))return'contempt_case';
 if(/election petition|\be\.p\./i.test(s))return'election_petition';if(/tax case/i.test(s))return'tax_case';
 if(/company petition|comp\.\s*pet\./i.test(s))return'company_petition';if(/arbitration request/i.test(s))return'arbitration_request';
 if(/arbitration appeal/i.test(s))return'arbitration_appeal';if(/arbitration application/i.test(s))return'arbitration_application';
 if(/m\.\s*\(w\.\)\s*p\.?|m\.cr\.p\.|c\.p\.cvt\.?|miscellaneous petition/i.test(s))return'misc_petition';
 if(/civil reference|cvlref/i.test(s))return'civil_reference';if(/miscellaneous civil case|m\.c\.c\./i.test(s))return'mcc';
 if(/interlocutory application|\bi\.a\./i.test(s))return'interim';if(/caveat/i.test(s))return'caveat';
 if(/contempt of court/i.test(s))return'contempt';if(/vakalatnama/i.test(s))return'vakalatnama';if(/affidavit/i.test(s))return'affidavit';
 if(/writ petition/i.test(s))return/appointment|promotion|pension|seniority|\bservice\b|post of/i.test(s)?'wps':'wpc';return'general'
}
function normalizedImportedHtml(text){
 const lines=String(text||'').replace(/\u0000/g,' ').replace(/\r\n?/g,'\n').split('\n');
 const out=[];let blank=false;
 for(let raw of lines){const cells=raw.split('\t').map(value=>value.replace(/[\u00a0\u2007\u202f]/g,' ').replace(/ {2,}/g,' ').trim()),values=cells.filter(Boolean);let line=values.join(' ').trim();
  if(!line){if(out.length&&!blank)out.push('<p><br></p>');blank=true;continue} blank=false;
  if(cells.length>1&&values.length>1){const role=/^(?:PETITIONER|APPLICANT|APPELLANT|PLAINTIFF|RESPONDENT|RESPONDENTS|NON-APPLICANT|DEFENDANT)\s*:?$/i.test(cells[0]||''),colonIndex=cells.findIndex((v,i)=>i>0&&/^:\s*$/.test(v));if(role||colonIndex>=0&&!(cells[0]||'').trim()){out.push('<p data-kind="cause-title"><span class="party-label">'+escapeText((cells[0]||'').replace(/\s*:?$/,''))+'</span><span class="party-colon">:</span><span class="party-name">'+escapeText(cells.slice(colonIndex>=0?colonIndex+1:1).filter(Boolean).join(' '))+'</span></p>');continue}if(/COUNSEL\s+FOR\s+THE\s+(?:PET\w*|APPLICANT|APPELLANT)/i.test(line)){out.push('<p class="signature"><span class="sig-left">'+escapeText(cells[0])+'</span><span class="sig-right">'+escapeText(cells.slice(1).filter(Boolean).join(' '))+'</span></p>');continue}if(cells.length<=2&&/^\(?\d+(?:\.\d+)*[.)]?$/i.test(cells[0]||'')){out.push('<p class="numbered-paragraph">'+escapeText(values.join(' '))+'</p>');continue}out.push('<p class="docx-grid-row docx-columns-'+Math.min(cells.length,4)+'">'+cells.slice(0,4).map(value=>'<span>'+escapeText(value)+'</span>').join('')+'</p>');continue}
  const md=line.match(/^(#{1,6})\s+(.+)$/);if(md)line=md[2].trim();
  const heading=!!md||(/^\(?\d{1,3}[.)]\s+[A-Z][A-Z\s/&()'-]{3,90}$/.test(line))||(/^[A-Z][A-Z\s/&()'-]{3,90}$/.test(line)&&/[A-Z]{3}/.test(line));
  const numbered=/^(?:\(?\d+(?:\.\d+)*\)?[.)]|[ivxlcdm]+[.)])\s+/i.test(line);
  out.push('<p'+(heading?' class="h"':numbered?' class="numbered-paragraph"':'')+'>'+escapeText(line)+'</p>')
 }
 return out.join('')||'<p><br></p>'
}
function normalizedWordHtml(html){
  const parsed=new DOMParser().parseFromString(html,'text/html'),allowed=new Set(['P','BR','STRONG','B','EM','I','U','S','SUB','SUP','TABLE','THEAD','TBODY','TFOOT','TR','TD','TH']);
  const isHeading=s=>s.length<110&&s.length>1&&(s===s.toUpperCase()&&/[A-Z]{3}/.test(s)||/^IN THE (?:HON['’]?BLE )?(?:HIGH COURT|COURT OF)\b/i.test(s)||/^VERSUS$/i.test(s)||/^(?:W\.?\s*P\.?|M\.?\s*Cr\.?\s*C\.?|F\.?\s*A\.?|S\.?\s*A\.?)\s*(?:\(|No\.?)/i.test(s));
 const cleanNode=node=>{if(node.nodeType===Node.TEXT_NODE)return document.createTextNode(node.nodeValue.replace(/[\t\r\n]+/g,' ').replace(/ {2,}/g,' '));if(node.nodeType!==Node.ELEMENT_NODE)return null;
   const tag=node.tagName;if(tag==='TABLE'){const fragment=document.createDocumentFragment();[...node.querySelectorAll(':scope > tbody > tr,:scope > thead > tr,:scope > tfoot > tr,:scope > tr')].forEach(row=>{const cells=[...row.children].filter(x=>x.matches('td,th'));if(!cells.length)return;const values=cells.map(x=>x.innerText.replace(/\s+/g,' ').trim()),all=values.join(' ').trim();if(!all)return;if(cells.length===1){const p=document.createElement('p');if(isHeading(all))p.className='h';p.textContent=all;fragment.append(p);return}const role=/^(?:PETITIONER|APPLICANT|APPELLANT|PLAINTIFF|RESPONDENT|RESPONDENTS|NON-APPLICANT|DEFENDANT)\s*:?$/i.test(values[0]||''),colonIndex=values.findIndex((v,i)=>i>0&&/^:\s*$/.test(v));if(role||colonIndex>=0&&!(values[0]||'').trim()&&/^:$/.test(values[colonIndex]||'')){const p=document.createElement('p'),label=document.createElement('span'),colon=document.createElement('span'),name=document.createElement('span');p.dataset.kind='cause-title';label.className='party-label';colon.className='party-colon';name.className='party-name';label.textContent=(values[0]||'').replace(/\s*:?$/,'');colon.textContent=':';name.textContent=values.slice(colonIndex>=0?colonIndex+1:1).filter(Boolean).join(' ');p.append(label,colon,name);fragment.append(p);return}if(/COUNSEL\s+FOR\s+THE\s+(?:PETITIONER|APPLICANT|APPELLANT)/i.test(all)){const p=document.createElement('p');p.className='signature';const left=document.createElement('span'),right=document.createElement('span');left.className='sig-left';right.className='sig-right';left.textContent=values[0];right.textContent=values.slice(1).filter(Boolean).join(' ');p.append(left,right);fragment.append(p);return}if(cells.length<=2&&/^\(?\d+(?:\.\d+)*[.)]?$/i.test(values[0]||'')){const p=document.createElement('p');p.className='numbered-paragraph';p.textContent=values[0]+' '+values.slice(1).filter(Boolean).join(' ');fragment.append(p);return}const p=document.createElement('p');p.className='docx-grid-row docx-columns-'+Math.min(cells.length,4);if(cells.some(x=>x.tagName==='TH'))p.classList.add('docx-grid-heading');cells.slice(0,4).forEach(cell=>{const span=document.createElement('span');span.textContent=cell.innerText.replace(/\s+/g,' ').trim();p.append(span)});fragment.append(p)});return fragment}if(/^H[1-6]$/.test(tag)){const p=document.createElement('p');p.className='h';p.textContent=node.textContent.replace(/\s+/g,' ').trim();return p}
  if(tag==='UL'||tag==='OL'){const fragment=document.createDocumentFragment();[...node.querySelectorAll(':scope > li')].forEach((li,index)=>{const p=document.createElement('p');p.className='numbered-paragraph';const marker=tag==='OL'?(index+1)+'. ':'• ';p.append(document.createTextNode(marker));[...li.childNodes].forEach(child=>{const clean=cleanNode(child);if(clean)p.append(clean)});fragment.append(p)});return fragment}
  if(!allowed.has(tag)){const fragment=document.createDocumentFragment();[...node.childNodes].forEach(child=>{const clean=cleanNode(child);if(clean)fragment.append(clean)});return fragment}
  const output=document.createElement(tag.toLowerCase());[...node.childNodes].forEach(child=>{const clean=cleanNode(child);if(clean)output.append(clean)});
  if(tag==='P'&&!output.textContent.trim()&&!output.querySelector('table'))return null;
   if(tag==='P'&&isHeading(output.textContent.trim()))output.classList.add('h');
  return output
 };
 const result=document.createDocumentFragment();[...parsed.body.childNodes].forEach(node=>{const clean=cleanNode(node);if(clean)result.append(clean)});
  const holder=document.createElement('div');holder.append(result);return holder.innerHTML||'<p><br></p>'
}
function importedWordText(html){const doc=new DOMParser().parseFromString(html,'text/html'),tables=[...doc.body.querySelectorAll('table')].map(table=>[...table.querySelectorAll('tr')].map(row=>[...row.querySelectorAll(':scope > td,:scope > th')].map(cell=>cell.innerText.trim()).filter(Boolean).join(' ')).join('\n')).join('\n');return (tables+'\n'+doc.body.innerText).replace(/\s+/g,' ').trim()}
async function importWordFiles(files){
 if(files.length>5)throw new Error('For this demo, import no more than 5 files at a time.');
 const opened=[];let failed=[];
 for(const file of files){try{
  if(file.size>50*1024*1024)throw new Error('Each file is limited to 50 MB.');
  const ext=file.name.toLowerCase().split('.').pop();let text='',detectedType='',importedHtml='';
  if(['txt','md','markdown'].includes(ext))text=await file.text();
  else if(ext==='docx'){
   if(typeof mammoth==='undefined')throw new Error('The Word converter did not load. Restart the app and try again.');
   if(file.size>50*1024*1024)throw new Error('Word files are limited to 50 MB.');
   const converted=await mammoth.convertToHtml({arrayBuffer:await file.arrayBuffer()});importedHtml=normalizedWordHtml(converted.value);text=importedWordText(converted.value);
  }else if(ext==='doc'){
   const form=new FormData();form.append('file',file,file.name);const csrf=await ldb.csrf();
   const response=await fetch('/api/drafts/import-text',{method:'POST',headers:{[csrf.headerName]:csrf.token},body:form,credentials:'same-origin'});
   if(response.redirected)throw new Error('Your sign-in session expired. Sign in again.');const result=await response.json();if(!response.ok)throw new Error(result.detail||'Word file could not be read.');text=result.text;detectedType=result.type;
  }else throw new Error('Choose .doc, .docx, .txt or .md files.');
  if(!text.trim())throw new Error('The file contains no readable text.');
  const type=detectedType||classifyDraft(text,file.name),now=Date.now(),name=file.name.replace(/\.(docx?|txt|md|markdown)$/i,'').slice(0,120)||'Imported draft';
  const record={id:ldb.newId(),type,name,pname:'',ref:'Imported from '+file.name,created:now,updated:now,data:{format:'legal-drafter-draft',version:1,savedAt:new Date().toISOString(),values:{ctype:type==='wps'?'service':type,documentType:type},page:{k:'custom',paper:'legal',T:2.54,R:2.54,B:2.54,L:5.08,font:'Times New Roman',size:14,hd:14,lh:1.5,lock:0},showMargins:true,html:importedHtml||normalizedImportedHtml(text)}};
  await ldb.put(record);opened.push(record)
 }catch(error){failed.push(file.name+': '+error.message)}}
 await ldb.refresh();await loadPriorLibrary();render();
 if(opened.length){toast(opened.length+' editable draft(s) imported using Chhattisgarh filing format.'+(failed.length?' '+failed.length+' file(s) could not be imported.':''));location.href=editorUrl(opened[0].type,opened[0].id)}
 else toast('No files were imported. '+failed.join(' | '))
}
function dlWord(record){
 const data=record.data;if(!data||data.format!=='legal-drafter-draft'||typeof data.html!=='string')throw new Error('This draft has no supported Word content.');
 const raw=data.page||{},paper=['legal','a4','letter'].includes(raw.paper)?raw.paper:'legal',sizes={legal:[21.59,35.56],a4:[21,29.7],letter:[21.59,27.94]},fonts=['Times New Roman','Liberation Serif','Arial','Liberation Sans','Bitstream Charter','Bookman Old Style'],font=fonts.includes(raw.font)?raw.font:'Times New Roman';
 const profile=raw.k==='cg'?{T:4.5,R:3,B:3,L:4.5,size:14,hd:14,lh:1.5}:{T:Number(raw.T),R:Number(raw.R),B:Number(raw.B),L:Number(raw.L),size:Number(raw.size),hd:Number(raw.hd),lh:Number(raw.lh)};
 if(Object.values(profile).some(n=>!Number.isFinite(n)))throw new Error('This draft has invalid page settings.');
 const doc=new DOMParser().parseFromString(data.html,'text/html'),body=doc.body,values=data.values||{},allowed=new Set(['P','BR','B','STRONG','I','EM','U','S','SUB','SUP','SPAN','A','UL','OL','LI','TABLE','THEAD','TBODY','TFOOT','TR','TH','TD','IMG']),blocked=new Set(['SCRIPT','STYLE','IFRAME','OBJECT','EMBED','SVG','MATH','FORM','INPUT','BUTTON','LINK','META','BASE']);
 body.querySelectorAll('.pbk,.sel').forEach(el=>el.remove());
 body.querySelectorAll('.ph').forEach(el=>{const key=el.dataset.k,value=values[key]||el.textContent;if(key==='district'){const b=doc.createElement('b'),u=doc.createElement('u');u.textContent=value.toUpperCase();b.append(u);el.replaceWith(b)}else el.replaceWith(doc.createTextNode(value))});
 body.querySelectorAll('p[data-kind="cause-title"]').forEach(p=>{const label=p.querySelector('.party-label'),colon=p.querySelector('.party-colon'),name=p.querySelector('.party-name');if(!label||!colon||!name)return;const table=doc.createElement('table');table.className='party-table';const row=table.insertRow();[[label,'party-label'],[colon,'party-colon'],[name,'party-name']].forEach(([span,cls])=>{const cell=row.insertCell();cell.className=cls;cell.innerHTML=span.innerHTML;if(cls==='party-name')cell.style.textAlign='right'});p.replaceWith(table)});
 body.querySelectorAll('p.signature').forEach(p=>{const left=p.querySelector('.sig-left'),right=p.querySelector('.sig-right');if(!left||!right)return;const table=doc.createElement('table');table.className='signature-table';const row=table.insertRow(),l=row.insertCell(),r=row.insertCell();l.className='sig-left';r.className='sig-right';l.innerHTML=left.innerHTML;r.innerHTML=right.innerHTML;p.replaceWith(table)});
 function sanitize(node){
  [...node.children].forEach(el=>{if(blocked.has(el.tagName)){el.remove();return}sanitize(el);if(!allowed.has(el.tagName)){el.replaceWith(...el.childNodes);return}
   const cls=(el.getAttribute('class')||'').split(/\s+/),tag=el.tagName,kind=el.getAttribute('data-kind'),align=el.style.textAlign,href=el.getAttribute('href'),src=el.getAttribute('src'),id=el.getAttribute('id'),colSpan=el.getAttribute('colspan'),rowSpan=el.getAttribute('rowspan');[...el.attributes].forEach(a=>el.removeAttribute(a.name));
   if(tag==='P')el.className=cls.filter(x=>['h','signature','page-break','auto-added','docx-grid-row','docx-grid-heading','docx-columns-2','docx-columns-3','docx-columns-4'].includes(x)).join(' ');
   if(tag==='TABLE'&&cls.some(x=>['party-table','signature-table'].includes(x)))el.className=cls.find(x=>['party-table','signature-table'].includes(x));
   if(['TD','TH'].includes(tag)&&cls.some(x=>['party-label','party-colon','party-name','sig-left','sig-right'].includes(x)))el.className=cls.find(x=>['party-label','party-colon','party-name','sig-left','sig-right'].includes(x));
   if(tag==='SPAN'&&cls.some(x=>['fluid','sig-left','sig-right','party-label','party-colon','party-name'].includes(x)))el.className=cls.find(x=>['fluid','sig-left','sig-right','party-label','party-colon','party-name'].includes(x));
   if(tag==='P'&&['fact','ground','deponent','cause-title','counsel-signature','place-date','page-break'].includes(kind))el.dataset.kind=kind;
   if(tag==='P'&&['left','center','right','justify'].includes(align))el.style.textAlign=align;
   if(/^annex-[a-z0-9-]+$/i.test(id||''))el.id=id;
   if(['TD','TH'].includes(tag)){if(/^\d+$/.test(colSpan||'')&&+colSpan<=20)el.colSpan=+colSpan;if(/^\d+$/.test(rowSpan||'')&&+rowSpan<=20)el.rowSpan=+rowSpan}
   if(tag==='A'&&href&&(/^(https?:|mailto:)/i.test(href)||/^#annex-[a-z0-9-]+$/i.test(href)))el.setAttribute('href',href);
   if(tag==='IMG'){if(src&&/^data:image\/(?:png|jpeg|gif|webp);base64,[a-z0-9+/]+=*$/i.test(src))el.setAttribute('src',src);else el.remove()}
  });
 }
 sanitize(body);
 const cm=x=>x.toFixed(2)+'cm',g=sizes[paper],pt=x=>(x*28.3465).toFixed(1)+'pt',css=`@page WordSection1{size:${pt(g[0])} ${pt(g[1])};mso-page-orientation:portrait;margin:${cm(profile.T)} ${cm(profile.R)} ${cm(profile.B)} ${cm(profile.L)}}
div.WordSection1{page:WordSection1}body{font-family:"${font}","Mangal";font-size:${profile.size}pt}
p{margin:0 0 10pt;line-height:${Math.round(profile.lh*100)}%;text-align:justify}p.h{text-align:center;font-weight:bold;font-size:${profile.hd}pt}p.docx-grid-row{display:grid;gap:5px;align-items:start;text-align:left!important}p.docx-columns-2{grid-template-columns:minmax(120px,24%) minmax(0,1fr)}p.docx-columns-3{grid-template-columns:minmax(36px,10%) minmax(0,1fr) minmax(55px,18%)}p.docx-columns-4{grid-template-columns:minmax(34px,8%) minmax(0,1fr) minmax(55px,15%) minmax(55px,15%)}p.docx-grid-heading{font-weight:bold}
table{border-collapse:collapse;width:100%}td,th{border:1px solid #000;padding:3pt}table.party-table,table.signature-table{border:0;width:100%;margin:0 0 10pt}table.party-table td,table.signature-table td{border:0;padding:0 3pt;vertical-align:bottom}table.party-table .party-label{width:30%;font-weight:bold}table.party-table .party-colon{width:14px;text-align:center}table.party-table .party-name{text-align:right;white-space:pre-line}table.signature-table .sig-left{width:50%;white-space:pre-line}table.signature-table .sig-right{width:50%;white-space:pre-line;text-align:right}p.page-break{break-before:page;page-break-before:always;mso-break-type:page-break;display:block;height:1px;min-height:1px;line-height:1px;margin:0;padding:0;font-size:1pt;color:#fff}`;
 const escTitle=s=>String(s||'Draft').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const html='<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>'+escTitle(record.name)+'</title><style>'+css+'</style></head><body><div class="WordSection1">'+body.innerHTML+'</div></body></html>';
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob(['\ufeff'+html],{type:'application/msword'}));a.href=url;a.download=(record.name||'draft').replace(/[\\/:*?"<>|]/g,'_')+'.doc';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
function editorUrl(type,id){const base=ldb.PAGE[type]||ldb.PAGE.general;return base+(base.includes('?')?'&':'?')+'id='+encodeURIComponent(id)}
function render(){const all=ldb.all(),cnt=t=>all.filter(r=>r.type===t).length+priorDocuments.filter(r=>priorSummaryType(r)===t).length;
 const abbreviations={wps:'WPS',wpc:'WPC',pil:'PIL',whc:'WPHC',wpl:'WPL',wpt:'WPT',wpa227:'WP227',wpcr:'WPCR',writ_appeal:'WA',first_appeal:'FA',first_appeal_misc:'FAM',first_appeal_mat:'FAMAT',second_appeal:'SA',misc_appeal:'MA',mac:'MAC',civil_revision:'CR',review_petition:'REV',transfer_civil:'TPC',condonation:'IA',interim:'IA',mcc:'MCC',bail:'BAIL',abail:'ABA',bail_objection:'BAIL',covering_memo:'CM',criminal_appeal:'CRA',acquittal_appeal:'ACQ',criminal_revision:'CRR',crmp:'CRMP',transfer_criminal:'TPCR',criminal_reference:'CRREF',contempt_case:'CONT',contempt:'CONT',election_petition:'EP',tax_case:'TAX',company_petition:'COMP',arbitration_application:'ARB',arbitration_request:'ARB-R',arbitration_appeal:'ARB-A',misc_petition:'MP',civil_reference:'CVLREF',caveat:'CAV',affidavit:'AFF',vakalatnama:'VAK',general:'GEN'};
 const chip=$('#qCategory');chip.hidden=!st.q||st.t==='all';chip.textContent=abbreviations[st.t]||st.t.toUpperCase();chip.title=ldb.LABEL[st.t]||st.t;
 $('#nav2').innerHTML='<button data-t="all" class="'+(st.t==='all'?'on':'')+'"><span>All categories</span><span class="cnt">'+(all.length+priorDocuments.length)+'</span></button>'+ldb.TYPES.map(t=>'<button data-t="'+t+'" class="'+(st.t===t?'on':'')+'"><span>'+ldb.LABEL[t]+'</span><span class="cnt">'+cnt(t)+'</span></button>').join('');
 const typeSelect=$('#newType');if(!typeSelect.options.length)[...ldb.TYPES].sort((a,b)=>ldb.LABEL[a].localeCompare(ldb.LABEL[b])).forEach(t=>typeSelect.add(new Option(ldb.LABEL[t],t)));
 const q=st.q;let rows=all.filter(r=>(st.t==='all'||r.type===st.t)&&matchesKeywords(r,q));
 rows.sort(st.sort==='name'?(a,b)=>(a.name||'').localeCompare(b.name||''):(a,b)=>(b.updated||0)-(a.updated||0));
 $('#list').innerHTML=rows.length?rows.map(r=>'<article class="panel draft-card" data-t="'+esc(r.type)+'" data-id="'+esc(r.id)+'"><div class="draft-info"><span class="draft-name">'+esc(r.name||'Untitled')+'</span><div class="draft-meta">'+esc(ldb.LABEL[r.type]||r.type)+' · '+esc(r.pname||'No party entered')+(r.ref?' · '+esc(r.ref):'')+' · '+(r.updated?new Date(r.updated).toLocaleString('en-GB'):'Not yet saved')+'</div></div><div class="draft-actions"><button type="button" data-a="open">Open</button><button type="button" data-a="ren">Rename</button><button type="button" data-a="dup">Duplicate</button><button type="button" data-a="word">Word</button><button type="button" data-a="del">Delete</button></div></article>').join(''):'<div class="panel empty">'+(q?'No saved drafts match your search.':'No saved drafts here yet. Start one above.')+'</div>';renderPriorLibrary();document.querySelectorAll('button').forEach(b=>{if(!b.title)b.title=b.getAttribute('aria-label')||b.textContent.trim()})}
$('#createDraft').onclick=()=>{const type=$('#newType').value,name=$('#newName').value.trim(),base=ldb.PAGE[type]||ldb.PAGE.general,sep=base.includes('?')?'&':'?';location.href=base+sep+'name='+encodeURIComponent(name)};
$('#nav2').onclick=e=>{const b=e.target.closest('button');if(!b)return;st.t=b.dataset.t;location.hash=st.t;render();searchPrior(st.q)};
$('#q').value=st.q;$('#q').oninput=e=>{st.q=e.target.value;render();searchPrior(st.q)};$('#sort').onchange=e=>{st.sort=e.target.value;render()};
$('#priorResultsList').onclick=e=>{const b=e.target.closest('button[data-preview]');if(b)openPriorPreview(b.dataset.preview)};
$('#priorLibraryList').onclick=e=>{const b=e.target.closest('button[data-prior-open]');if(b)openPriorPreview(b.dataset.priorOpen)};
$('#closePreview').onclick=()=>$('#priorPreview').close();
$('#priorPreview').addEventListener('click',e=>{if(e.target===$('#priorPreview'))$('#priorPreview').close()});
$('#copyPriorCase').onclick=createEditableCopy;
$('#priorPreview').addEventListener('close',()=>{selectedPriorCase=null;$('#copyPriorCase').disabled=true});
$('#list').onclick=async e=>{const b=e.target.closest('button[data-a]');if(!b)return;const card=b.closest('[data-t][data-id]'),t=card.dataset.t,id=card.dataset.id,r=ldb.get(t,id);if(!r)return;const a=b.dataset.a;
 try{
  if(a==='open')location.href=editorUrl(t,id);
  if(a==='ren'){const n=prompt('Rename draft',r.name||'');if(n){r.name=n.trim().slice(0,120);r.updated=Date.now();await ldb.put(r);render()}}
  if(a==='dup'){const c=JSON.parse(JSON.stringify(r));c.id=ldb.newId();c.name=(r.name||'Draft')+' (copy)';c.created=c.updated=Date.now();await ldb.put(c);toast('Copy created. Review and replace all facts before use.');render()}
  if(a==='word')dlWord(r);
  if(a==='del'&&confirm('Delete “'+(r.name||'this draft')+'” permanently?')){await ldb.del(t,id);render()}
 }catch(error){console.error('Library operation failed',error);toast('Could not update the library: '+error.message)}};
$('#bkAll').onclick=()=>{const stores={};ldb.TYPES.forEach(t=>stores[t]=ldb.list(t));dl('legal-drafter-library-'+new Date().toISOString().slice(0,10)+'.json',{format:'legal-drafter-library',version:1,stores})};
$('#wordIn').onchange=async e=>{const files=[...e.target.files];if(!files.length)return;const input=e.target;input.disabled=true;toast('Importing selected Word documents…');try{await importWordFiles(files)}catch(error){toast(error.message)}finally{input.value='';input.disabled=false}};

function formatBytes(bytes){if(!bytes)return '0 bytes';const units=['bytes','KB','MB','GB'];let value=bytes,index=0;while(value>=1024&&index<units.length-1){value/=1024;index++}return value.toFixed(index?1:0)+' '+units[index]}
async function loadUsage(){const status=$('#usageStatus'),details=$('#usageDetails');status.textContent='Loading usage…';try{const response=await fetch('/api/usage',{credentials:'same-origin'});if(!response.ok)throw new Error('Usage details could not be loaded.');const usage=await response.json(),rows=[['Requests since restart',usage.totalRequests],['API requests since restart',usage.apiRequests],['Upload requests since restart',usage.uploadRequests],['Requests in the last hour',usage.requestsLastHour],['SQLite database size',formatBytes(usage.databaseBytes)],['Stored Word files',formatBytes(usage.storedWordFileBytes)],['Reference documents',usage.referenceDocuments],['Searchable passages',usage.searchablePassages],['Editor drafts',usage.editorDrafts],['Case drafts',usage.caseDrafts]];details.replaceChildren();for(const [label,value] of rows){const term=document.createElement('dt'),description=document.createElement('dd');term.textContent=label;description.textContent=value;details.append(term,description)}details.hidden=false;status.textContent='Counters since '+new Date(usage.since).toLocaleString()+' (reset on server restart).'}catch(error){status.textContent=error.message}}
$('#refreshUsage').onclick=loadUsage;
$('#bkIn').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const j=JSON.parse(await f.text());let n=0;
 if(j.format==='legal-drafter-library'){for(const t of Object.keys(j.stores||{}))for(const r of j.stores[t]||[])if(ldb.TYPES.includes(r.type)&&!ldb.get(r.type,r.id)){await ldb.put(r);n++}}
 else if(j.format==='legal-drafter-draft'){const v=j.values||{},candidate=v.documentType||v.ctype,t=candidate==='service'?'wps':ldb.TYPES.includes(candidate)?candidate:'general';await ldb.put({id:ldb.newId(),type:t,name:f.name.replace(/\.json$/i,''),pname:v.pname||'',ref:v.crime_no||'',created:Date.now(),updated:Date.now(),data:j});n=1}
 else throw new Error('Not a Legal Drafter file');toast(n+' draft(s) imported');render()}catch(x){toast('Import failed: '+x.message)}e.target.value=''};
ldb.ready.then(async()=>{await loadPriorLibrary();render();if(st.q)searchPrior(st.q);ldb.migrationWarnings.forEach(message=>toast(message))}).catch(error=>{console.error('Could not open the local draft database',error);$('#list').textContent='The local draft database could not be opened: '+error.message;toast('Draft database unavailable: '+error.message)});
