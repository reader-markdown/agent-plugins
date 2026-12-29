// Copy only the public runtime files, never the review package or its metadata.
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const source = process.argv[2];
assert(source, 'Usage: node scripts/sync-openai.mjs /path/to/plugins/chatgpt [--check]');
const check = process.argv.includes('--check');
const target = new URL('../plugins/openai/readermarkdown/', import.meta.url);
const input = name => readFile(resolve(source, name));
const json = async name => JSON.parse(await input(name));
const remote = 'dist/remote/plugins/readermarkdown-remote';
const manifest = await json('plugin.json');
const connection = await json(remote + '/mcp.json');
const icon = await input(remote + '/icon.png');
const info = manifest.extensions['com.openai'].interface;
const server = connection.mcpServers['readermarkdown-remote'];

assert.equal(manifest.name, 'readermarkdown');
assert.equal(manifest.version, (await json(remote + '/plugin.json')).version);
assert.equal(info.displayName, 'ReaderMarkdown');
assert.equal(info.logo, './icon.png');
assert.equal(icon.subarray(1, 4).toString(), 'PNG');
assert.deepEqual(server, {
  type: 'streamable-http',
  url: 'https://readermarkdown-mcp.pages.dev/mcp'
});
assert.deepEqual(Object.keys(connection.mcpServers), ['readermarkdown-remote']);
// The desktop file menu uses the remote server's label, not the catalog title.
const description = (await json('submission/metadata.json')).interface.longDescription;
info.longDescription = description.replace(
  'Choose ReaderMarkdown from the Open menu for each extension.',
  'In Settings → Viewers, choose ReaderMarkdown Remote for each extension.'
);
// Marketplace releases can fix packaging independently of the hosted viewer.
// Keep the portable MCP file unchanged. Desktop rejects the upload-only auth overlay.
manifest.version = '0.2.5';

if (!check) await mkdir(target, { recursive: true });
for (const [name, value] of Object.entries({ 'plugin.json': manifest, 'mcp.json': connection, 'icon.png': icon })) {
  const file = new URL(name, target);
  const bytes = Buffer.isBuffer(value) ? value : Buffer.from(JSON.stringify(value, null, 2) + '\n');
  if (check) assert(bytes.equals(await readFile(file)), name + ' is out of sync');
  else await writeFile(file, bytes);
}
console.log(check ? 'Verified' : 'Prepared', manifest.name, manifest.version);
