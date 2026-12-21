export function validateImage(bytes,name="") {
 if(!(bytes instanceof Uint8Array)||bytes.length<8||bytes.length>5*1024*1024)throw Error("Choose a JPG or PNG up to 5 MiB.");
 const png=bytes.length>=24&&[137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v);
 const jpg=bytes[0]===255&&bytes[1]===216&&bytes[2]===255&&bytes[bytes.length-2]===255&&bytes[bytes.length-1]===217;
 if(!png&&!jpg)throw Error("Invalid or unsupported image signature.");
 if(png){
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  const w=view.getUint32(16),h=view.getUint32(20);
  if(!w||!h||w>10000||h>10000||w*h>25_000_000)throw Error("Image dimensions exceed safety limits.");
 }
 if(jpg&&bytes.length<20)throw Error("Invalid JPEG image.");
 if((name.toLowerCase().endsWith(".png")&&!png)||(/\.jpe?g$/i.test(name)&&!jpg))throw Error("Image extension does not match content.");
 return png?"image/png":"image/jpeg";
}
