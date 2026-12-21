import { analyzeDocument,LIMITS } from "./src/document.mjs";
const $=id=>document.getElementById(id);
const source=$("source"),status=$("status"),results=$("results"),file=$("file"),importStatus=$("import-status");
let pages=null, generation=0,controller=null,busy=false, imageUrl=null;
function el(tag,text,cls){const node=document.createElement(tag);node.textContent=text;if(cls)node.className=cls;return node;}
function resetReport(){
 results.replaceChildren(el("p","Analyze your document to see findings with source evidence.","hint"));
 for(const id of ["dateCount","actionCount","reviewCount"])$(id).textContent="0";
 status.textContent="";
}
function setBusy(next){busy=next;$("analyze").disabled=next;}
function cancel(){generation++;controller?.abort();controller=null;setBusy(false);}
function revokeImage(){if(imageUrl){URL.revokeObjectURL(imageUrl);imageUrl=null;}$("image-preview").hidden=true;$("image-preview").removeAttribute("src");}
function textMode(){
 pages=null;revokeImage();$("correction").hidden=true;$("pdf-mode").hidden=true;$("text-mode").hidden=false;
 $("filename").textContent="";$("preview").replaceChildren();$("page").replaceChildren();
 $("page-count").textContent=source.value.trim()?"Text document":"No document";
}
function clear(){
 cancel();source.value="";file.value="";importStatus.textContent="";textMode();resetReport();
}
function renderPage(number,highlight=null){
 if(!pages)return;
 $("page").value=String(number);
 $("previous").disabled=number===1;$("next").disabled=number===pages.length;
 const preview=$("preview");preview.replaceChildren();$("correction-text").value=pages[number-1].text;
 const text=pages[number-1].text;
 if(!text.trim()){preview.append(el("p","No extractable text on this page. Inspect the original PDF.","empty"));return;}
 const fragment=document.createDocumentFragment();
 text.split(/\r\n|\n|\r/).forEach((line,i)=>{
  const row=el("div","","source-line");row.id="line-"+(i+1);
  row.append(el("span",String(i+1),"line-num"),el("span",line,"line-text"));
  if(i+1===highlight)row.classList.add("highlight");fragment.append(row);
 });
 preview.append(fragment);
 if(highlight){const target=$("line-"+highlight);if(target){preview.scrollTop=target.offsetTop;preview.focus({preventScroll:true});}}
 else preview.scrollTop=0;
}
function pdfMode(filename,loaded){
 pages=loaded;source.value="";$("text-mode").hidden=true;$("pdf-mode").hidden=false;$("correction").hidden=false;
 $("filename").textContent=filename;$("page-count").textContent=pages.length+" pages";
 $("page").replaceChildren(...pages.map(p=>{const option=el("option","Page "+p.number);option.value=p.number;return option;}));
 renderPage(1);
}
function showEvidence(item){
 if(pages){renderPage(item.page,item.line);$("pdf-mode").scrollIntoView({block:"nearest"});}
 else{
  const lines=source.value.split(/(\r\n|\n|\r)/);let start=0;
  for(let i=0;i<2*(item.line-1);i++)start+=lines[i]?.length||0;
  source.focus();source.setSelectionRange(start,start+(lines[2*(item.line-1)]?.length||0));
 }
}
function group(title,items,describe){
 results.append(el("h3",title));
 if(!items.length){results.append(el("p","No matches detected; verify the original.","hint"));return;}
 const mount=(item)=>{
  const card=el("article","","result");
  const heading=el("strong",describe(item));card.append(heading);
  const evidence=el("button",(pages?"Page "+item.page+" · ":"")+(item.line?"Line "+item.line:"Inspect page"),"evidence-link");
  evidence.addEventListener("click",()=>showEvidence(item));card.append(evidence);
  if(item.source)card.append(el("p",item.source,"evidence"));
  results.insertBefore(card,more);
 };
 let shown=0;const more=el("button","","secondary");
 results.append(more);
 function appendBatch(){
  const end=Math.min(shown+100,items.length);
  for(;shown<end;shown++)mount(items[shown]);
  more.hidden=shown===items.length;
  more.textContent="Show more ("+(items.length-shown)+" remaining)";
 }
 more.addEventListener("click",appendBatch);appendBatch();
}
file.addEventListener("change",async()=>{
 const selected=file.files[0];if(!selected)return;
 cancel();const token=generation;controller=new AbortController();const signal=controller.signal;
 source.value="";textMode();resetReport();importStatus.textContent="Opening document…";setBusy(true);
 try{
  const name=selected.name.toLowerCase();
  if(name.endsWith(".pdf")){
   if(selected.size>LIMITS.pdfBytes||selected.size<5)throw Error("Choose a PDF up to 10 MiB.");
   const bytes=new Uint8Array(await selected.arrayBuffer());if(token!==generation)return;
   const {extractPdf}=await import("./src/pdf.mjs");if(token!==generation)return;
   const loaded=await extractPdf(bytes,{signal,onProgress:(n,total)=>{if(token===generation)importStatus.textContent="Extracting page "+n+" of "+total+"…";}});
   if(token!==generation)return;
   pdfMode(selected.name,loaded);
   const empty=loaded.filter(p=>!p.text.trim()).length;
   importStatus.textContent=empty?loaded.length+" pages loaded. "+empty+" page(s) have no extractable text; OCR is not available.":loaded.length+" pages loaded locally. Compare the extracted text with the original.";
  }else if(name.endsWith(".png")||name.endsWith(".jpg")||name.endsWith(".jpeg")){
   if(selected.size>5*1024*1024||selected.size<8)throw Error("Choose a JPG or PNG up to 5 MiB.");
   const bytes=new Uint8Array(await selected.arrayBuffer());if(token!==generation)return;
   const {validateImage}=await import("./src/image.mjs");const mime=validateImage(bytes,name);
   pdfMode(selected.name,[{number:1,text:"",needsTranscription:true}]);
   imageUrl=URL.createObjectURL(new Blob([bytes],{type:mime}));$("image-preview").src=imageUrl;$("image-preview").hidden=false;
   importStatus.textContent="Image loaded locally. OCR is not yet available; transcribe or paste the text in the correction editor, then apply it.";
  }else if(name.endsWith(".txt")){
   if(selected.size>LIMITS.textBytes)throw Error("Choose a TXT file up to 400 KB.");
   const value=new TextDecoder("utf-8",{fatal:true}).decode(await selected.arrayBuffer());if(token!==generation)return;
   if(value.length>LIMITS.characters||value.includes("\u0000"))throw Error("Text limit or unsupported encoding.");
   source.value=value;textMode();importStatus.textContent="Text loaded locally.";
  }else throw Error("Choose a PDF, JPG, PNG or UTF-8 TXT file.");
 }catch(error){if(token===generation){source.value="";textMode();file.value="";importStatus.textContent=error.message||"Unable to import document.";}}
 finally{if(token===generation){controller=null;setBusy(false);}}
});
source.addEventListener("input",()=>{cancel();file.value="";importStatus.textContent="";textMode();resetReport();});
$("order").addEventListener("change",resetReport);
$("apply-correction").addEventListener("click",()=>{
 if(!pages)return;
 const n=Number($("page").value),value=$("correction-text").value;
 if(value.includes("\\u0000")){importStatus.textContent="Unsupported control character.";return;}
 const updated=pages.map((p,i)=>i===n-1?{...p,text:value,manuallyCorrected:true}:p);
 const count=updated.reduce((sum,p)=>sum+p.text.length,0);
 const lines=updated.reduce((sum,p)=>sum+p.text.split(/\\r\\n|\\n|\\r/).length,0);
 if(count>LIMITS.characters||lines>LIMITS.lines){importStatus.textContent="Correction exceeds document limits.";return;}
 pages=updated;renderPage(n);resetReport();importStatus.textContent="Page "+n+" corrected locally. Run Analyze document again; manually transcribed text is unverified.";
});
$("clear").addEventListener("click",clear);
$("switch-text").addEventListener("click",clear);
$("page").addEventListener("change",()=>renderPage(Number($("page").value)));
$("previous").addEventListener("click",()=>renderPage(Number($("page").value)-1));
$("next").addEventListener("click",()=>renderPage(Number($("page").value)+1));
$("demo").addEventListener("click",()=>{
 clear();
 source.value="SYNTHETIC EXAMPLE — not a real document\nAusgestellt am 17.12.2026.\nRechnung: Bitte zahlen Sie bis zum 31.12.2026.\nPlease submit the requested documents within 14 days.\nReply no later than 2027-01-05.";textMode();
});
$("analyze").addEventListener("click",()=>{
 if(busy)return;resetReport();
 try{
  if(!pages&&!source.value.trim())throw Error("Enter or import document text first.");
  const report=analyzeDocument(pages??[{number:1,text:source.value}],$("order").value);
  $("dateCount").textContent=report.dates.length;$("actionCount").textContent=report.actions.length;$("reviewCount").textContent=report.review.length;
  results.replaceChildren();
  group("Possible document types",report.classification,x=>x.label);
  group("Date candidates",report.dates,x=>x.iso+" · "+x.kind);
  group("Action cues",report.actions,x=>x.label);
  group("Needs manual review",report.review,x=>x.reason+(x.expression?" ("+x.expression+")":""));
  status.textContent=report.notice;
 }catch(error){status.textContent=error.message;}
});
