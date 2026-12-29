// Check the desktop host's actual MCP inventory. A plugin can install while its
// server definition is silently ignored. Never use the developer's plugin cache.
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

const cli = process.env.CODEX_BIN || 'codex';
const home = await mkdtemp(join(tmpdir(), 'reader-market-'));
const options = { cwd: home, env: { ...process.env, CODEX_HOME: home } };
const plugin = (...args) => JSON.parse(execFileSync(cli, ['plugin', ...args, '--json'], {
  ...options, timeout: 90000, encoding: 'utf8'
}));

async function verify() {
  const source = process.argv[2] || fileURLToPath(new URL('../', import.meta.url));
  const market = plugin('marketplace', 'add', source);
  assert.equal(market.marketplaceName, 'reader-markdown');
  const installed = plugin('add', 'readermarkdown@reader-markdown');
  const manifest = new URL('../plugins/openai/readermarkdown/plugin.json', import.meta.url);
  assert.equal(installed.version, JSON.parse(await readFile(manifest, 'utf8')).version);
  const proc = spawn(cli, ['app-server'], { ...options, stdio: ['pipe', 'pipe', 'inherit'] });
  const closed = once(proc, 'close');
  const timer = setTimeout(() => proc.kill(), 45000);
  try {
    const lines = createInterface({ input: proc.stdout })[Symbol.asyncIterator]();
    async function call(method, params, id) {
      proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', method, params, id }) + '\n');
      if (!id) return;
      while (true) {
        const line = await lines.next();
        assert(!line.done, 'Desktop host stopped before responding to ' + method);
        const response = JSON.parse(line.value);
        if (response.id !== id) continue;
        assert(!response.error, response.error?.message);
        return response.result;
      }
    }
    await call('initialize', { clientInfo: { name: 'reader-market-test', version: installed.version },
      capabilities: { experimentalApi: true } }, 1);
    await call('initialized', {});
    const { plugin: details } = await call('plugin/read', {
      marketplacePath: join(market.installedRoot, '.agents/plugins/marketplace.json'),
      pluginName: 'readermarkdown'
    }, 2);
    assert.deepEqual(details.mcpServers, ['readermarkdown-remote']);
    const { data } = await call('mcpServerStatus/list', {}, 3);
    const remote = data.find(server => server.name === 'readermarkdown-remote');
    const tool = remote?.tools.preview_markdown;
    assert(tool, 'Remote preview tool unavailable');
    assert.deepEqual(tool._meta['openai/ui'].entrypoints, [{ type: 'file', extensions: ['.md', '.markdown'] }]);
    assert.equal(tool._meta.ui.resourceUri, 'ui://readermarkdown-remote/viewer.html');
    console.log('Verified', installed.pluginId, installed.version, remote.name, tool.name);
  } finally {
    clearTimeout(timer);
    proc.kill();
    await closed;
  }
}

try {
  await verify();
} finally {
  await rm(home, { recursive: true, force: true });
}
