import {cp,mkdir,rm,readdir} from "node:fs/promises";
import {join} from "node:path";
const out=new URL("../dist/",import.meta.url);
await rm(out,{recursive:true,force:true});
await mkdir(new URL("vendor/pdfjs/",out),{recursive:true});
for(const name of ["index.html","app.mjs","style.css","src","_headers"]){
 await cp(new URL("../"+name,import.meta.url),new URL(name,out),{recursive:true});
}
const dep=new URL("../node_modules/pdfjs-dist/",import.meta.url);
const vendor=new URL("vendor/pdfjs/",out);
for(const [from,to] of [["build/pdf.mjs","pdf.mjs"],["build/pdf.worker.mjs","pdf.worker.mjs"],["LICENSE","LICENSE"],["cmaps","cmaps"],["standard_fonts","standard_fonts"],["iccs","iccs"]]){
 await cp(new URL(from,dep),new URL(to,vendor),{recursive:true});
}
console.log("Static app generated in dist/");
