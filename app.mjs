import { analyze } from "./src/analyze.mjs";
const $=id=>document.getElementById(id);
const source=$("source"),status=$("status"),results=$("results"),file=$("file");
function reset(){results.replaceChildren();for(const id of ["dateCount","actionCount","reviewCount"])$(id).textContent="0";status.textContent="";}
function el(tag,text,cls){const node=document.createElement(tag);node.textContent=text;if(cls)node.className=cls;return node;}
function group(title,items,describe){results.append(el("h3",title));if(!items.length){results.append(el("p","No matches detected; verify the original."));return;}for(const item of items){const card=el("article","","result");card.append(el("strong",describe(item)),el("p","Line "+item.line+": "+item.source,"evidence"));results.append(card);}}
let generation=0;
file.addEventListener("change",async()=>{const token=++generation;const selected=file.files[0];reset();source.value="";if(!selected)return;if(!selected.name.toLowerCase().endsWith(".txt")||selected.size>400000){status.textContent="Choose a .txt file up to 400 KB.";file.value="";return;}try{const content=await selected.text();if(token!==generation)return;if(content.length>100000||content.includes("\u0000"))throw Error("Text limit or unsupported encoding.");source.value=content;status.textContent="Text loaded locally.";}catch{if(token===generation)status.textContent="Unable to read text within the supported limits.";}});
source.addEventListener("input",()=>{generation++;file.value="";reset();});
$("order").addEventListener("change",reset);
$("clear").addEventListener("click",()=>{generation++;source.value="";file.value="";reset();});
$("demo").addEventListener("click",()=>{generation++;file.value="";source.value="SYNTHETIC EXAMPLE — not a real document\nAusgestellt am 17.12.2026.\nBitte zahlen Sie bis zum 31.12.2026.\nPlease submit the requested documents within 14 days.\nReply no later than 2027-01-05.";reset();});
$("analyze").addEventListener("click",()=>{reset();try{const report=analyze(source.value,$("order").value);$("dateCount").textContent=report.dates.length;$("actionCount").textContent=report.actions.length;$("reviewCount").textContent=report.review.length;group("Date candidates",report.dates,x=>x.iso+" · "+x.kind);group("Action cues",report.actions,x=>x.label);group("Needs manual review",report.review,x=>x.reason+(x.expression?" ("+x.expression+")":""));status.textContent=report.notice;}catch(error){status.textContent=error.message;}});
