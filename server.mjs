import http from "node:http";
import { readFile } from "node:fs/promises";
const routes = new Map([
 ["/",["index.html","text/html; charset=utf-8"]],
 ["/app.mjs",["app.mjs","text/javascript; charset=utf-8"]],
 ["/src/analyze.mjs",["src/analyze.mjs","text/javascript; charset=utf-8"]],
 ["/style.css",["style.css","text/css; charset=utf-8"]]
]);
const port=8787;
http.createServer(async(req,res)=>{
 res.setHeader("Cache-Control","no-store");
 res.setHeader("X-Content-Type-Options","nosniff");
 res.setHeader("Referrer-Policy","no-referrer");
 res.setHeader("Content-Security-Policy","default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
 if(req.headers.host!=="127.0.0.1:"+port){res.writeHead(403);return res.end();}
 if(req.method!=="GET"){res.writeHead(405);return res.end();}
 const route=routes.get(req.url);
 if(!route){res.writeHead(404);return res.end();}
 try{const data=await readFile(new URL(route[0],import.meta.url));res.writeHead(200,{"Content-Type":route[1]});res.end(data);}
 catch{res.writeHead(500);res.end("Unable to load application.");}
}).listen(port,"127.0.0.1",()=>console.log("DOCUMIND: http://127.0.0.1:"+port));
