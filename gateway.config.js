import { defineConfig } from '@graphql-hive/gateway'
import { composeServices } from '@theguild/federation-composition'
import { parse } from 'graphql'

import { GATEWAY_PORT, IDENTITY_SUBGRAPH_PORT, identitySubgraphSdl, TELEMETRY_SUBGRAPH_PORT, telemetrySubgraphSdl } from './schema.mjs'

const composition = composeServices([
  { name: 'telemetry', typeDefs: parse(telemetrySubgraphSdl), url: 'http://localhost:' + TELEMETRY_SUBGRAPH_PORT + '/graphql' },
  { name: 'identity', typeDefs: parse(identitySubgraphSdl), url: 'http://localhost:' + IDENTITY_SUBGRAPH_PORT + '/graphql' },
])
if (composition.errors) {
  throw new Error(composition.errors.map((error) => error.message).join('; '))
}

export const gatewayConfig = defineConfig({
  port: GATEWAY_PORT,
  supergraph: composition.supergraphSdl,
  landingPage: false,
  transportEntries: {
    '*.http': { options: { subscriptions: { kind: 'http' } } },
  },
  // BATCH_EXECUTION=off turns the batching of subgraph requests off, which makes the growth go away.
  __experimental__batchExecution: process.env.BATCH_EXECUTION !== 'off',
})

const startedAt = Date.now()
setInterval(() => {
  global.gc()
  const usage = process.memoryUsage()
  console.log(
    '[gateway] t=' + Math.round((Date.now() - startedAt) / 1000) + 's',
    'heapUsed MiB ' + (usage.heapUsed / 1048576).toFixed(1),
    'rss MiB ' + (usage.rss / 1048576).toFixed(1),
  )
}, 10000)
