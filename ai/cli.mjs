#!/usr/bin/env node
// node ai/cli.mjs                          list the tools
// node ai/cli.mjs black_hole '{"mass_solar":10,"spin":0.9}'
import { call, tools } from './engine.mjs';
const [name, args] = process.argv.slice(2);
if (!name) for (const t of tools()) console.log(t.name.padEnd(18), t.description);
else try { console.log(JSON.stringify(call(name, args ? JSON.parse(args) : {}), null, 2)); }
catch (e) { console.error('Error:', e.message); process.exit(1); }
