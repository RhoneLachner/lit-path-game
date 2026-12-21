import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { build } from './build.mjs';

const file = build();
const port = Number(process.env.PORT || 4173);
const server = createServer((req, res) => {
  const path = req.url.split('?')[0];
  if (!['/', '/index.html'].includes(path)) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Length': statSync(file).size,
    'Cache-Control': 'no-store'
  });
  if (req.method === 'HEAD') res.end();
  else createReadStream(file).on('error', err => res.destroy(err)).pipe(res);
});
server.listen(port, '127.0.0.1', () => {
  console.log('Play at http://127.0.0.1:' + server.address().port + '/');
});
