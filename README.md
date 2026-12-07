# Hive Gateway keeps every batched subgraph request of a subscription in memory

Two small federated subgraphs, Hive Gateway 3.0.1 in front of them and one SSE client.

`telemetry` has a subscription that emits a `Site` reference every 5 ms. `identity` owns `Site.name` and
`Site.devices`, so the gateway fetches from it on every event. While the subscription is open the gateway's heap
keeps growing. It drops back once the client disconnects.

## Run it

```sh
npm install
./run.sh on    # subgraph requests are batched (the default)
./run.sh off   # __experimental__batchExecution: false
```

The gateway prints its heap after a forced GC every 10 seconds. The client keeps the subscription open for 60
seconds, then the script watches the gateway for 25 seconds more.

## What I get

Node 26.14 on macOS (arm64), about 11,000 events in 60 seconds, 2.8 kB per event.

|       | heap used while the subscription is open | after the client disconnects |
| ----- | ---------------------------------------- | ---------------------------- |
| `on`  | 112 → 230 MiB                            | 90 MiB                       |
| `off` | 91 → 95 MiB                              | 87 MiB                       |

## Where it comes from

`getBatchingExecutor(context, executor)` in `@graphql-tools/batch-execute` creates one `DataLoader` per context, and
`createBatchingExecutor` creates it with DataLoader's default `cache: true`. The cache key is the request object
itself, so every request and its result stay in the loader. The context of a subscription lives until the
subscription ends, and so does everything the loader collected for it.
