import { GATEWAY_PORT } from './schema.mjs'

const openSeconds = Number(process.argv[2])
const controller = new AbortController()
const response = await fetch('http://localhost:' + GATEWAY_PORT + '/graphql', {
  method: 'POST',
  headers: { 'content-type': 'application/json', accept: 'text/event-stream' },
  body: JSON.stringify({
    query:
      'subscription SiteTelemetryLive { siteTelemetryLive(siteId: "site-1") { site { id name telemetry { activePower soc timestamp } devices { id name model serialNumber } } } }',
  }),
  signal: controller.signal,
})
console.log('[client] subscription opened, status', response.status)

const decoder = new TextDecoder()
let events = 0
let bytes = 0
const closeTimer = setTimeout(() => controller.abort(), openSeconds * 1000)
try {
  for await (const chunk of response.body) {
    bytes += chunk.length
    events += decoder.decode(chunk, { stream: true }).split('event: next').length - 1
  }
} catch {
  // The client closed the subscription itself.
}
clearTimeout(closeTimer)
console.log('[client] subscription closed after ' + openSeconds + 's,', events, 'events,', Math.round(bytes / events), 'bytes per event')
