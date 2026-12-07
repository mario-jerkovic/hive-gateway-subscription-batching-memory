#!/bin/bash
# usage: ./run.sh <on|off> [event interval ms] [devices per site] [seconds open]
# on/off is the batching of subgraph requests in the gateway.
cd "$(dirname "$0")"

node subgraphs.mjs "${2:-5}" "${3:-30}" &
SUBGRAPHS_PID=$!
BATCH_EXECUTION="$1" NODE_OPTIONS=--expose-gc ./node_modules/.bin/hive-gateway supergraph --config-path gateway.config.js &
GATEWAY_PID=$!
sleep 4

node client.mjs "${4:-60}"
echo "[run] the client closed its subscription, watching the gateway for 25 s more"
sleep 25
kill -9 $GATEWAY_PID $SUBGRAPHS_PID
