import { createServer } from 'node:http'
import { setTimeout as sleep } from 'node:timers/promises'
import { buildSubgraphSchema } from '@apollo/subgraph'
import { parse } from 'graphql'
import { createYoga } from 'graphql-yoga'

import { IDENTITY_SUBGRAPH_PORT, identitySubgraphSdl, TELEMETRY_SUBGRAPH_PORT, telemetrySubgraphSdl } from './schema.mjs'

const eventIntervalMs = Number(process.argv[2])
const deviceCount = Number(process.argv[3])
let entityRequests = 0

// The subscription emits a site reference with its live telemetry.
const telemetrySchema = buildSubgraphSchema([
  {
    typeDefs: parse(telemetrySubgraphSdl),
    resolvers: {
      Subscription: {
        siteTelemetryLive: {
          async *subscribe(_root, args) {
            for (;;) {
              await sleep(eventIntervalMs)
              yield {
                siteTelemetryLive: {
                  site: {
                    id: args.siteId,
                    telemetry: { activePower: Math.random() * 1000, soc: 55.5, timestamp: new Date().toISOString() },
                  },
                },
              }
            }
          },
        },
      },
    },
  },
])

// The other subgraph owns the rest of the site, so the gateway asks it on every event.
const identitySchema = buildSubgraphSchema([
  {
    typeDefs: parse(identitySubgraphSdl),
    resolvers: {
      Site: {
        __resolveReference(reference) {
          entityRequests++
          const devices = []
          for (let index = 0; index < deviceCount; index++) {
            devices.push({
              id: 'device-' + index,
              name: 'Inverter ' + index,
              model: 'INV-100K',
              serialNumber: 'SN-0000-' + index,
            })
          }
          return { id: reference.id, name: 'Site ' + reference.id, devices }
        },
      },
    },
  },
])

createServer(createYoga({ schema: telemetrySchema, logging: false })).listen(TELEMETRY_SUBGRAPH_PORT)
createServer(createYoga({ schema: identitySchema, logging: false })).listen(IDENTITY_SUBGRAPH_PORT)
setInterval(() => console.log('[subgraphs] entity requests so far', entityRequests), 20000).unref()
