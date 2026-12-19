import { LIMITS, textFromItems } from "./document.mjs";
import { getDocument, GlobalWorkerOptions } from "../vendor/pdfjs/pdf.mjs";
GlobalWorkerOptions.workerSrc=new URL("../vendor/pdfjs/pdf.worker.mjs",import.meta.url).href;
const asset=name=>new URL("../vendor/pdfjs/"+name+"/",import.meta.url).href;
export function validatePdf(bytes){
 if(!(bytes instanceof Uint8Array)||bytes.length<5||bytes.length>LIMITS.pdfBytes)throw Error("Choose a PDF up to 10 MiB.");
 const header=new TextDecoder().decode(bytes.subarray(0,Math.min(1024,bytes.length)));
 if(!/%PDF-\d\.\d/.test(header))throw Error("Not a recognized PDF file.");
}
export async function extractPdf(bytes,{signal,onProgress=()=>{},timeout=LIMITS.timeout}={}){
 validatePdf(bytes);
 if(signal?.aborted)throw new DOMException("Import cancelled.","AbortError");
 const task=getDocument({data:bytes, isEvalSupported:false, useWasm:false, disableFontFace:true,
  disableAutoFetch:true,disableStream:true,disableRange:true,cMapUrl:asset("cmaps"),cMapPacked:true,
  standardFontDataUrl:asset("standard_fonts"),iccUrl:asset("iccs"), stopAtErrors:true});
 let timer,abortListener;
 const interrupted=new Promise((_,reject)=>{
  timer=setTimeout(()=>reject(Error("PDF processing exceeded the time limit.")),timeout);
  abortListener=()=>reject(new DOMException("Import cancelled.","AbortError"));
  signal?.addEventListener("abort",abortListener,{once:true});
 });
 const extraction=async()=>{
  let doc;
  try{doc=await task.promise;}catch(err){
   if(err?.name==="PasswordException")throw Error("Password-protected PDF. Open or decrypt it yourself before importing.");
   throw Error("Unable to read PDF. It may be damaged or unsupported.");
  }
  if(doc.numPages<1||doc.numPages>LIMITS.pages)throw Error("PDF must contain 1–50 pages.");
  let total=0,lines=0;const pages=[];
  for(let n=1;n<=doc.numPages;n++){
   if(signal?.aborted)throw new DOMException("Import cancelled.","AbortError");
   const page=await doc.getPage(n);
   try {
    const content=await page.getTextContent();
    const text=textFromItems(content.items,LIMITS.characters-total);
    total+=text.length;
    lines+=text.split(/\r\n|\n|\r/).length;
    if(lines>LIMITS.lines)throw Error("Document exceeds the 10,000-line limit.");
    pages.push({number:n,text});
    onProgress(n,doc.numPages);
   }finally{page.cleanup();}
  }
  return pages;
 };
 try{return await Promise.race([extraction(),interrupted]);}
 finally{
  clearTimeout(timer);
  signal?.removeEventListener("abort",abortListener);
  // Terminate the dedicated PDF worker even on cancellation or timeout.
  void task.destroy().catch(()=>{});
 }
}
