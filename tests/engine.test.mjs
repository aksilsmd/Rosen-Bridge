// node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { call, tools } from '../ai/engine.mjs';

test('every built-in scientific check passes', () => { const r = call('self_test', {}); assert.deepEqual(r.failed, []); assert.ok(r.total >= 52); });
test('Ellis wormhole needs the reference amount of exotic matter', () => assert.ok(Math.abs(call('analyze_wormhole', { r: 'sqrt(l^2+1)' }).exotic_vs_ellis - 1) < 1e-3));
test('exotic matter is never counted as negative', () => assert.ok(call('analyze_wormhole', { r: 'sqrt(l^2+1)*(1+2*exp(-3*l^2))' }).exotic_vs_ellis > 0));
test('flat space is not a wormhole', () => assert.throws(() => call('analyze_wormhole', { r: 'l' })));
test('dangerous or wrong input is refused', () => {
  for (const f of ['constructor', 'process.exit()', 'x=>x', '__proto__', '1;2', '']) assert.throws(() => call('evaluate', { formula: f }), f);
  assert.throws(() => call('__proto__', {})); assert.throws(() => call('impact', { diameter_m: -1 })); assert.throws(() => call('impact', { diameter_m: 10, extra: 1 }));
});
test('experiments run', () => {
  assert.equal(call('sweep', { tool: 'black_hole', arguments: { mass_solar: 1 }, parameter: 'spin', from: 0, to: .9, steps: 5, output: 'isco_km' }).points.length, 5);
  const o = call('optimize', { tool: 'analyze_wormhole', arguments: { r: 'sqrt(l^2+1)', phi: '-m/(1+l^2)' }, ranges: { m: [0, 1] }, output: 'exotic_vs_ellis' });
  assert.ok(Math.abs(o.best_value - 1 / Math.PI) < .02, 'exact minimum is 1/pi at m = 1');
});
test('anomaly is found', () => assert.deepEqual(call('forecast', { values: [12, 11, 10, 9, 3, 8, 7, 6], threshold: 2 }).anomalies.map(a => a.index), [4]));
test('the living Universe uses real orbits', () => {
  const a = call('sky_position', { object: 'Apophis', date: '2029-04-13' }); assert.ok(a.earth_distance_au < .01, 'Apophis passes close on 13 April 2029');
  assert.throws(() => call('sky_position', { object: 'Mars', date: 'tomorrow' }));
});
test('the world laboratory reacts', () => {
  const r = call('world_experiment', { sun_mass: 0, years: 1 }); assert.ok(r.orbits.filter(o => o.name !== 'Lune').every(o => !o.bound)); assert.ok(r.end.temperature_C < -40);
  const n = call('world_experiment', {}); assert.ok(Math.abs(n.start.temperature_C - 15) < 1.5 && Math.abs(n.energy_error) < 1e-5);
});
test('life reacts to gravity', () => { const r = call('life_experiment', { epoch: 2, gravity: 3.2, minutes: 2 }); assert.equal(r.after.Tyrannosaure, undefined); });
test('MCP server answers', async () => {
  const p = spawn(process.execPath, [fileURLToPath(new URL('../ai/mcp-server.mjs', import.meta.url))]); let out = '';
  p.stdout.on('data', d => out += d);
  const S = [{ id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18' } }, { method: 'notifications/initialized' }, { id: 2, method: 'tools/list' }, { id: 3, method: 'tools/call', params: { name: 'star', arguments: { mass_solar: 30 } } }, { id: 4, method: 'tools/call', params: { name: 'nope' } }, { id: 5, method: 'unknown' }];
  for (const m of S) p.stdin.write(JSON.stringify({ jsonrpc: '2.0', ...m }) + '\n'); p.stdin.write('not json\n'); p.stdin.end();
  await new Promise(r => p.on('close', r)); const R = out.trim().split('\n').map(JSON.parse);
  assert.equal(R.length, 6); assert.equal(R[1].result.tools.length, tools().length); assert.match(R[2].result.content[0].text, /Trou noir/); assert.ok(R[3].result.isError); assert.equal(R[4].error.code, -32601); assert.equal(R[5].error.code, -32700);
});
