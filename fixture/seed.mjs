// A fresh network of made-up accounts for one run of the flow: the app's own mock server (alice, bob, carla, follows, posts,
// a thread, a feed), then a few posts that carry what the app can show in a feed: a topic, a quote, a link, a long text.
const HOST = 'http://localhost:3000/xrpc/'
const post = async (nsid, body, token) => {
  const res = await fetch(HOST + nsid, {
    method: 'POST', headers: {'content-type': 'application/json', ...(token ? {authorization: `Bearer ${token}`} : {})},
    body: JSON.stringify(body)})
  const said = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(`${nsid}: ${res.status} ${JSON.stringify(said)}`)
  return said
}
const started = Date.now()
const up = await fetch('http://localhost:1986/?users&follows&posts&feeds&thread', {method: 'POST'})
if (!up.ok) throw new Error(`mock server: ${up.status} ${await up.text()}`)
const {accessJwt: token, did: repo} = await post('com.atproto.server.createSession', {identifier: 'bob.test', password: 'hunter2'})
const say = record => post('com.atproto.repo.createRecord', {repo, collection: 'app.bsky.feed.post',
  record: {$type: 'app.bsky.feed.post', langs: ['en'], createdAt: new Date().toISOString(), ...record}}, token)
const first = await say({text: 'The kettle is on. Tea in five minutes, bring your own mug.'})
await say({text: 'Quoting myself about tea', embed: {$type: 'app.bsky.embed.record', record: {uri: first.uri, cid: first.cid}}})
await say({text: 'A long post, so that the feed has one that wraps over several lines: the garden path was wet, the gate was open, and the dog had already decided where the walk would go before anyone found the lead.'})
await say({text: 'A post with a topic', topic: {$type: 'app.bsky.feed.post#topic', value: 'Gardening'}})
await new Promise(done => setTimeout(done, 2000))   // the mock AppView indexes in the background
console.log(`seeded in ${((Date.now() - started) / 1000).toFixed(1)} s`)
