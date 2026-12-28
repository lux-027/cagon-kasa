const http = require('http'), fs = require('fs'), path = require('path');
const root = __dirname;
const types = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.png':'image/png','.jpeg':'image/jpeg','.jpg':'image/jpeg','.svg':'image/svg+xml','.webp':'image/webp'};
http.createServer((req,res)=>{
  let p;
  try { p = decodeURIComponent(req.url.split('?')[0]); } catch(e){ p = req.url.split('?')[0]; }
  if (p === '/') p = '/index.html';
  const f = path.join(root, p);
  fs.readFile(f,(e,d)=>{
    if(e){ res.writeHead(404); res.end('404'); return; }
    res.writeHead(200,{'Content-Type': types[path.extname(f).toLowerCase()] || 'application/octet-stream'});
    res.end(d);
  });
}).listen(process.env.PORT || 3200, ()=> console.log('CAGON Kasa: http://localhost:' + (process.env.PORT || 3200)));
