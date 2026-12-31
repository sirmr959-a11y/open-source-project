const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const types = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.json':'application/json; charset=utf-8', '.svg':'image/svg+xml' };
http.createServer((req,res)=>{
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const target = path.resolve(root, '.' + pathname);
  if (!target.startsWith(root + path.sep) && target !== root) { res.writeHead(403); return res.end('Forbidden'); }
  fs.stat(target, (err,stat)=>{
    const file = err || stat.isDirectory() ? path.join(root,'index.html') : target;
    fs.readFile(file,(readErr,data)=>{
      if(readErr){res.writeHead(404);return res.end('Not found');}
      res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
      res.end(data);
    });
  });
}).listen(4173,'127.0.0.1');
