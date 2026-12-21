import test from "node:test";
import assert from "node:assert/strict";
import {validateImage} from "../src/image.mjs";
const png=Uint8Array.from([137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82,0,0,0,1,0,0,0,1]);
test("PNG signature and dimensions",()=>assert.equal(validateImage(png,"scan.png"),"image/png"));
test("reject mismatched extension",()=>assert.throws(()=>validateImage(png,"scan.jpg")));
test("reject fake image",()=>assert.throws(()=>validateImage(new Uint8Array(100),"scan.png")));
test("reject huge image",()=>{const p=png.slice();p.set([0,0,39,17],16);assert.throws(()=>validateImage(p,"scan.png"));});
test("reject oversized bytes",()=>assert.throws(()=>validateImage(new Uint8Array(5*1024*1024+1),"scan.png")));
