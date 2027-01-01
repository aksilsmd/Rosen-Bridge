#!/usr/bin/env node
// Rosen Bridge MCP server (Model Context Protocol, stdio). Node 18+, no dependency, no network, no file writing.
import { createInterface } from 'node:readline';
import { call, tools } from './engine.mjs';

const VERSIONS = ['2025-06-18', '2025-03-26', '2024-11-05'];
const send = m => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', ...m }) + '\n');
const HELP = 'Scientific engine for wormholes, black holes, cosmology, impacts and forecasts. Every number you report must come from a tool. ' +
  'No wormhole has ever been observed and no known method leads to the past: label such results as hypotheses. Use sweep and optimize for studies.';

const handle = ({ id, method, params = {} }) => {
  if (method === 'initialize') return send({ id, result: {
    protocolVersion: VERSIONS.includes(params.protocolVersion) ? params.protocolVersion : VERSIONS[0],
    capabilities: { tools: {} }, serverInfo: { name: 'rosen-bridge', version: '1.1.0' }, instructions: HELP } });
  if (method === 'ping') return send({ id, result: {} });
  if (method === 'tools/list') return send({ id, result: { tools: tools() } });
  if (method === 'tools/call') {
    try { send({ id, result: { content: [{ type: 'text', text: JSON.stringify(call(params.name, params.arguments ?? {})) }] } }); }
    catch (e) { send({ id, result: { isError: true, content: [{ type: 'text', text: e.message }] } }); }
    return;
  }
  if (id !== undefined) send({ id, error: { code: -32601, message: 'Method not found: ' + method } });
};

createInterface({ input: process.stdin }).on('line', line => {
  if (!line.trim()) return;
  let m;
  try { m = JSON.parse(line); } catch { return send({ id: null, error: { code: -32700, message: 'Parse error' } }); }
  if (!m || typeof m !== 'object' || Array.isArray(m)) return send({ id: null, error: { code: -32600, message: 'Invalid request' } });
  handle(m);
});
