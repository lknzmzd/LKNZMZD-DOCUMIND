import { analyze } from "./analyze.mjs";
export const LIMITS=Object.freeze({pdfBytes:10*1024*1024,textBytes:400000,characters:100000,pages:50,lines:10000,timeout:30000});
const categories=[
 ["Invoice / payment", /\b(?:invoice|rechnung|zahlungsaufforderung|payment reminder|mahnung)\b/i],
 ["Insurance", /\b(?:insurance|versicherung|krankenkasse|versicherungsnummer)\b/i],
 ["Employment", /\b(?:employment contract|arbeitsvertrag|arbeitgeber|employer|payslip|lohnabrechnung)\b/i],
 ["Housing", /\b(?:rental agreement|tenancy|mietvertrag|vermieter|nebenkosten)\b/i],
 ["Administrative", /\b(?:authority|behörde|aufenthaltstitel|ausländerbehörde|bescheid|tax notice|steuerbescheid)\b/i]
];
export function textFromItems(items, maxCharacters=LIMITS.characters){
 let lines=[],line="",lastY=null,count=0;
 function add(s){count+=s.length;if(count>maxCharacters)throw Error("Extracted text exceeds the character limit.");line+=s;}
 function flush(){lines.push(line);line="";lastY=null;count++;if(count>maxCharacters+1)throw Error("Extracted text exceeds the character limit.");}
 for(const item of items){
  if(typeof item.str!=="string")continue;
  const y=item.transform?.[5];
  if(line&&Number.isFinite(y)&&Number.isFinite(lastY)&&Math.abs(y-lastY)>2)flush();
  if(line&&item.str&&!/\s$/.test(line)&&!/^\s|^[.,;:!?)]/.test(item.str))add(" ");
  add(item.str);
  lastY=y;
  if(item.hasEOL)flush();
 }
 if(line)flush();
 return lines.join("\n");
}
export function analyzeDocument(pages, dateOrder="DMY"){
 if(!["DMY","MDY"].includes(dateOrder))throw Error("Choose DMY or MDY.");
 if(!Array.isArray(pages)||!pages.length||pages.length>LIMITS.pages)throw Error("Invalid page count.");
 let count=0,lineCount=0, dates=[],actions=[],review=[],classification=[],emptyPages=[];
 for(let i=0;i<pages.length;i++){
  const page=pages[i],number=i+1;
  if(typeof page?.text!=="string"||page.number!==number)throw Error("Invalid page sequence.");
  count+=page.text.length;
  lineCount+=page.text.split(/\r\n|\n|\r/).length;
  if(lineCount>LIMITS.lines)throw Error("Document exceeds the 10,000-line limit.");
  if(count>LIMITS.characters)throw Error("Extracted text exceeds the character limit.");
  if(!page.text.trim()){
   emptyPages.push(number);
   review.push({page:number,line:null,source:"",reason:"No extractable text. This page may be scanned or blank; inspect the original.",expression:""});
   continue;
  }
  const r=analyze(page.text,dateOrder);
  for(const [target,key] of [[dates,"dates"],[actions,"actions"],[review,"review"]]){
   for(const hit of r[key])target.push({...hit,page:number});
  }
  for(const [label,pattern] of categories){
   const lines=page.text.split(/\r\n|\n|\r/);
   const at=lines.findIndex(s=>pattern.test(s));
   if(at>=0&&!classification.some(c=>c.label===label))classification.push({label,page:number,line:at+1,source:lines[at].trim()});
  }
 }
 return {dates,actions,review,classification,emptyPages,characters:count,pageCount:pages.length,
 notice:"Rule-based candidates only. Compare extracted text with the original. Missing results do not mean no obligations."};
}
