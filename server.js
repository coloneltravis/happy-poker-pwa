const http=require("node:http"),fs=require("node:fs"),path=require("node:path");
const PORT=Number(process.env.PORT||8080),DIR=path.join(__dirname,"public");
const types={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8",".json":"application/manifest+json; charset=utf-8"};
http.createServer((req,res)=>{const pathname=decodeURIComponent(new URL(req.url,`http://${req.headers.host}`).pathname),requested=pathname==="/"?"/index.html":pathname,file=path.resolve(DIR,"."+requested);
if(!file.startsWith(DIR+path.sep)){res.writeHead(403);return res.end("Forbidden")}
fs.readFile(file,(err,data)=>{if(err){res.writeHead(404);return res.end("Not found")}res.writeHead(200,{"Content-Type":types[path.extname(file)]||"application/octet-stream","Cache-Control":"no-cache","X-Content-Type-Options":"nosniff"});res.end(data)})}).listen(PORT,"0..0.0",()=>console.log(`Happy Poker on ${PORT}`));