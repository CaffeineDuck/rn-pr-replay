// In front of the app's mock server: passes everything on, except a feed whose generator the local network does not have. The app
// always asks for Bluesky's own Discover feed to fill a short home timeline; the mock answers "Could not find repo" and the
// timeline shows an error. Here that feed is empty. The same for the base and the head.
import http from 'node:http'

const [port, to] = process.argv.slice(2).map(Number)
const ABSENT = /[?&](feed|feeds)=at%3A%2F%2Fdid%3Aplc%3Az72i7hdynmk6r22z27h6tvur/
const seen = {}
http.createServer((req, res) => {
  const path = req.url.split('?')[0]
  if (path === '/seen') return res.end(JSON.stringify(seen))
  if (path === '/xrpc/app.bsky.feed.getFeed' && ABSENT.test(req.url)) {
    seen['empty ' + path] = (seen['empty ' + path] || 0) + 1
    res.writeHead(200, {'content-type': 'application/json'})
    return res.end('{"feed":[]}')
  }
  const up = http.request({host: '127.0.0.1', port: to, path: req.url, method: req.method, headers: req.headers}, answer => {
    const key = `${answer.statusCode} ${path}`
    seen[key] = (seen[key] || 0) + 1
    res.writeHead(answer.statusCode, answer.headers)
    answer.pipe(res)
  })
  up.on('error', () => { res.writeHead(502); res.end() })
  req.pipe(up)
}).listen(port, '127.0.0.1', () => console.log(`backend ${port} -> ${to}`))
