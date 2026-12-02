import fs from "node:fs";
const worker = fs.readFileSync("worker.mjs","utf8");
const pages = Object.fromEntries(["account","admin"].map(name => [name,fs.readFileSync(name+".html","utf8")]));
fs.mkdirSync("dist/server",{recursive:true});
fs.writeFileSync("dist/server/index.js","const pages = "+JSON.stringify(pages)+";\n"+worker);