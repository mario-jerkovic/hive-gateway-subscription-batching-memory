export const telemetrySubgraphSdl = [
  'extend schema @link(url: "https://specs.apollo.dev/federation/v2.3", import: ["@key"])',
  'type Query { ping: String }',
  'type Subscription { siteTelemetryLive(siteId: ID!): SiteTelemetryLivePayload! }',
  'type SiteTelemetryLivePayload { site: Site! }',
  'type Site @key(fields: "id") { id: ID! telemetry: SiteTelemetry! }',
  'type SiteTelemetry { activePower: Float! soc: Float! timestamp: String! }',
].join('\n')

export const identitySubgraphSdl = [
  'extend schema @link(url: "https://specs.apollo.dev/federation/v2.3", import: ["@key"])',
  'type Query { pong: String }',
  'type Site @key(fields: "id") { id: ID! name: String! devices: [Device!]! }',
  'type Device { id: ID! name: String! model: String! serialNumber: String! }',
].join('\n')

export const GATEWAY_PORT = 4100
export const TELEMETRY_SUBGRAPH_PORT = 4101
export const IDENTITY_SUBGRAPH_PORT = 4102
