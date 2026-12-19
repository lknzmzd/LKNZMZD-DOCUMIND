export function syntheticPdf(pages){
 const objects=[null,"<< /Type /Catalog /Pages 2 0 R >>",null,"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"];
 const kids=[];
 for(const text of pages){
  const page=objects.length,stream=page+1;kids.push(page+" 0 R");
  const body=text.split("\n").filter(Boolean).map((line,i)=>"BT /F1 14 Tf 50 "+(750-i*22)+" Td ("+line.replace(/[()\\]/g,"\\$&")+") Tj ET").join("\n");
  objects.push("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents "+stream+" 0 R >>","<< /Length "+Buffer.byteLength(body)+" >>\nstream\n"+body+"\nendstream");
 }
 objects[2]="<< /Type /Pages /Count "+pages.length+" /Kids ["+kids.join(" ")+"] >>";
 let output="%PDF-1.4\n",offsets=[0];
 for(let i=1;i<objects.length;i++){offsets.push(Buffer.byteLength(output));output+=i+" 0 obj\n"+objects[i]+"\nendobj\n";}
 const start=Buffer.byteLength(output);
 output+="xref\n0 "+objects.length+"\n0000000000 65535 f \n"+offsets.slice(1).map(x=>String(x).padStart(10,"0")+" 00000 n \n").join("")+"trailer\n<< /Size "+objects.length+" /Root 1 0 R >>\nstartxref\n"+start+"\n%%EOF\n";
 return Buffer.from(output);
}

// Synthetic encrypted blank PDF (generated with pypdf for rejection testing).
export const encryptedPdf=()=>Buffer.from("JVBERi0xLjMKJeLjz9MKMSAwIG9iago8PAovUHJvZHVjZXIgPDUyNGJjMDM0YjE5YTkxOTUwZGEzYzQyOTY5YThiZmU2ZDgxNjY1MzI0MDlkNzQwMzMyZjBjNGE3YjdlN2FmZWY+Cj4+CmVuZG9iagoyIDAgb2JqCjw8Ci9UeXBlIC9QYWdlcwovQ291bnQgMQovS2lkcyBbIDQgMCBSIF0KPj4KZW5kb2JqCjMgMCBvYmoKPDwKL1R5cGUgL0NhdGFsb2cKL1BhZ2VzIDIgMCBSCj4+CmVuZG9iago0IDAgb2JqCjw8Ci9UeXBlIC9QYWdlCi9SZXNvdXJjZXMgPDwKPj4KL01lZGlhQm94IFsgMC4wIDAuMCA2MTIgNzkyIF0KL1BhcmVudCAyIDAgUgo+PgplbmRvYmoKNSAwIG9iago8PAovViA0Ci9SIDQKL0xlbmd0aCAxMjgKL1AgNDI5NDk2NzI5MgovRmlsdGVyIC9TdGFuZGFyZAovTyA8YWJhNjE5NGY5ODI5ZWRhOTM3MTk0NDJjMjE5NTUwMTU3ZWQwNTBjMDRhZjRiYWMyZTEwOTkyMzY2MDcyZGU0MD4KL1UgPDFhNDk2NzU4YTg3MzQ2YzY5ZTU2YjkxM2U0NjQxM2ZkMjhiZjRlNWU0ZTc1OGE0MTY0MDA0ZTU2ZmZmYTAxMDg+Ci9DRiA8PAovU3RkQ0YgPDwKL0F1dGhFdmVudCAvRG9jT3BlbgovQ0ZNIC9BRVNWMgovTGVuZ3RoIDE2Cj4+Cj4+Ci9TdG1GIC9TdGRDRgovU3RyRiAvU3RkQ0YKPj4KZW5kb2JqCnhyZWYKMCA2CjAwMDAwMDAwMDAgNjU1MzUgZiAKMDAwMDAwMDAxNSAwMDAwMCBuIAowMDAwMDAwMTEzIDAwMDAwIG4gCjAwMDAwMDAxNzIgMDAwMDAgbiAKMDAwMDAwMDIyMSAwMDAwMCBuIAowMDAwMDAwMzE1IDAwMDAwIG4gCnRyYWlsZXIKPDwKL1NpemUgNgovUm9vdCAzIDAgUgovSW5mbyAxIDAgUgovSUQgWyA8MzU2MTMxMzI2MjM3NjQzNzM4MzU2MTM2NjQzNTM1MzczNTM2Mzk2MjYyMzczMDY0MzIzNDMyMzI2MTM3MzAzOT4gPDM1NjEzMTMyNjIzNzY0MzczODM1NjEzNjY0MzUzNTM3MzUzNjM5NjI2MjM3MzA2NDMyMzQzMjMyNjEzNzMwMzk+IF0KL0VuY3J5cHQgNSAwIFIKPj4Kc3RhcnR4cmVmCjYyMgolJUVPRgo=","base64");
