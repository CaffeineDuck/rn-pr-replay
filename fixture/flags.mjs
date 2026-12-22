// The app's remote feature flags and its analytics sink, on this runner: every `:enable` flag on, every `:disable` flag off,
// the same for the base and the head. The app is built with these hosts, so no event of a test run leaves the runner. It also
// answers where the app is, so that the runner's own address does not matter.
import http from 'node:http'
import fs from 'node:fs'

const [port, ...typeFiles] = process.argv.slice(2)
const features = {}
for (const file of typeFiles)
  for (const [, key] of fs.readFileSync(file, 'utf8').matchAll(/= '([^']+:(?:enable|disable))'/g))
    features[key] = {defaultValue: key.endsWith(':enable')}
const answer = JSON.stringify({status: 200, features, dateUpdated: '2026-12-22T00:00:00.000Z'})
const seen = {}
http.createServer((req, res) => {
  const path = req.url.split('?')[0]
  seen[`${req.method} ${path}`] = (seen[`${req.method} ${path}`] || 0) + 1
  req.resume()
  res.writeHead(200, {'content-type': 'application/json'})
  res.end(path === '/seen' ? JSON.stringify(seen) : path.includes('/features/') ? answer :
    path === '/geolocation' ? '{"countryCode":"NZ","regionCode":"AUK","city":"Auckland"}' : '{}')
}).listen(Number(port), '127.0.0.1', () => console.log(`flags on ${port}: ${Object.keys(features).length}`))
