import http from "node:http";
import { readFile,readdir } from "node:fs/promises";
import {extname} from "node:path";
const root=new URL("./dist/",import.meta.url);
const routes=new Map();
async function index(dir,prefix=""){
 for(const entry of await readdir(dir,{withFileTypes:true})){
  const name=prefix+entry.name;
  if(entry.isDirectory())await index(new URL(entry.name+"/",dir),name+"/");
  else if(entry.isFile()&&entry.name!=="_headers")routes.set("/"+name,new URL(name,root));
 }
}
await index(root);
routes.set("/",new URL("index.html",root));
const types={".html":"text/html; charset=utf-8",".mjs":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".bcmap":"application/octet-stream",".pfb":"application/octet-stream",".icc":"application/octet-stream",".ttf":"font/ttf"};
const port=8787;
http.createServer(async(req,res)=>{
 res.setHeader("Cache-Control","no-store");
 res.setHeader("X-Content-Type-Options","nosniff");
 res.setHeader("Referrer-Policy","no-referrer");
 res.setHeader("Content-Security-Policy","default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; worker-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; object-src 'none'");
 if(req.headers.host!=="127.0.0.1:"+port){res.writeHead(403);return res.end();}
 if(req.method!=="GET"){res.writeHead(405);return res.end();}
 const route=routes.get(req.url);
 if(!route){res.writeHead(404);return res.end();}
 try{const data=await readFile(route);res.writeHead(200,{"Content-Type":types[extname(route.pathname)]||"application/octet-stream"});res.end(data);}
 catch{res.writeHead(500);res.end("Unable to load application.");}
}).listen(port,"127.0.0.1",()=>console.log("DOCUMIND: http://127.0.0.1:"+port));
