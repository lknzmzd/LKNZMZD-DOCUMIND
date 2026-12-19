import test from "node:test";
import assert from "node:assert/strict";
import {analyzeDocument,textFromItems,LIMITS} from "../src/document.mjs";
const page=(number,text)=>({number,text});
test("date, action and classification point to PDF-local line",()=>{
 const r=analyzeDocument([page(1,"Header"),page(2,"Invoice\nPlease pay by 2027-01-05.")]);
 assert.deepEqual(r.dates.map(x=>[x.page,x.line,x.iso]),[[2,2,"2027-01-05"]]);
 assert.deepEqual(r.actions.map(x=>[x.page,x.line]),[[2,2]]);
 assert.equal(r.classification[0].page,2);
 assert.equal(r.classification[0].source,"Invoice");
});
test("blank pages retain their original page number",()=>{
 const r=analyzeDocument([page(1,""),page(2,"  "),page(3,"Due 2027-01-01")]);
 assert.deepEqual(r.emptyPages,[1,2]);
 assert.equal(r.review.length,2);
 assert.equal(r.dates[0].page,3);
});
test("all blank pages are flagged, not treated as clear",()=>{
 const r=analyzeDocument([page(1,"")]);assert.equal(r.review[0].line,null);assert.equal(r.dates.length,0);
});
test("no cross-page cue/date join",()=>{
 const r=analyzeDocument([page(1,"Reply by"),page(2,"2027-01-01")]);
 assert.equal(r.dates[0].kind,"Date reference — verify");
 assert.equal(r.review[0].page,1);
});
test("ambiguous dates retain evidence",()=>{
 const r=analyzeDocument([page(1,"Payment due 03/04/2027")],"MDY");
 assert.equal(r.dates[0].iso,"2027-03-04");assert.equal(r.dates[0].ambiguous,true);
 assert.equal(r.review[0].page,1);
});
test("classification is deduplicated and source backed",()=>{
 const r=analyzeDocument([page(1,"Invoice"),page(2,"Invoice\nMietvertrag")]);
 assert.deepEqual(r.classification.map(v=>[v.label,v.page]),[["Invoice / payment",1],["Housing",2]]);
});
test("no categories invented",()=>assert.deepEqual(analyzeDocument([page(1,"Hello")]).classification,[]));
test("invalid sequence, count and type rejected",()=>{
 for(const pages of [[],[page(2,"Hello")],[page(1,5)],Array.from({length:51},(_,i)=>page(i+1,"x"))])assert.throws(()=>analyzeDocument(pages));
});
test("total length cannot exceed limit across pages",()=>assert.throws(()=>analyzeDocument([page(1,"a".repeat(90000)),page(2,"b".repeat(10001))])));
test("invalid date order rejected even for blank pages",()=>assert.throws(()=>analyzeDocument([page(1,"")],"bad")));
test("PDF item reconstruction respects EOL and y changes",()=>{
 assert.equal(textFromItems([{str:"Payment",transform:[1,0,0,1,1,10]},{str:"due",transform:[1,0,0,1,10,10],hasEOL:true},{str:"2027-01-01",transform:[1,0,0,1,1,0]}]),"Payment due\n2027-01-01");
 assert.equal(textFromItems([{str:"One",transform:[1,0,0,1,1,10]},{str:"Two",transform:[1,0,0,1,1,0]}]),"One\nTwo");
});
test("empty items, exact character limit, and overflow",()=>{
 assert.equal(textFromItems([]),"");assert.equal(textFromItems([{str:"abc"}],3),"abc");
 assert.throws(()=>textFromItems([{str:"abcd"}],3));
});
test("line count limit prevents excessive result rendering",()=>assert.throws(()=>analyzeDocument([page(1,"a\n".repeat(10001))]),/line limit/));
