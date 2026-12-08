// Story 8.1.10 (#916) — testing/bdd/features/mcp/mcp-setup-guides.feature
import { Then, When } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MCP_RATE_LIMITS } from '@/lib/mcp/rateLimit';
import { MCP_TOOLS } from '@/lib/mcp/tools';

const CLIENT_GUIDE = 'docs/guides/mcp-client-setup.md';
const HOSTING_GUIDE = 'docs/guides/mcp-self-hosting.md';

/** Public addresses the guides may name. Any other address must be on the placeholder host. */
const PUBLIC_URLS = ['https://modelcontextprotocol.io', 'https://www.npmjs.com/package/mcp-remote', 'http://localhost:3000'];
const PUBLIC_REPOSITORY = /^https:\/\/github\.com\/demeesterroeland\/sacred-fire-songs(\/|$)/;

const guides = new WeakMap<object, string>();
const guide = (world: object) => guides.get(world)!;

/** The text under the heading that starts with `title`, up to the next heading of the same or a higher level. */
function section(markdown: string, title: string): string {
  const lines = markdown.split('\n');
  const start = lines.findIndex((line) => /^#{2,3} /.test(line) && line.replace(/^#+ /, '').startsWith(title));
  assert.notEqual(start, -1, `no section "${title}"`);
  const level = lines[start].indexOf(' ');
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => /^#+ /.test(line) && line.indexOf(' ') <= level);
  return rest.slice(0, end === -1 ? undefined : end).join('\n');
}

const codeBlocks = (markdown: string) => [...markdown.matchAll(/```[a-z]*\n([\s\S]*?)```/g)].map((match) => match[1]);

When('a member opens the MCP client set-up guide', function () {
  guides.set(this, readFileSync(CLIENT_GUIDE, 'utf8'));
});

When('a self-hoster opens the MCP self-hosting guide', function () {
  guides.set(this, readFileSync(HOSTING_GUIDE, 'utf8'));
});

Then('it shows configuration examples for Claude Code, Cursor and Claude Desktop', function () {
  for (const client of ['Claude Code', 'Cursor', 'Claude Desktop']) {
    const examples = codeBlocks(section(guide(this), client)).join('\n');
    assert.match(examples, /https:\/\/<your-host>\/api\/mcp/, `${client}: no endpoint in an example`);
    assert.match(examples, /Bearer (sfs_pat_|\$\{)/, `${client}: no bearer token in an example`);
  }
});

Then('all URLs use a generic placeholder like {string}', function (placeholder: string) {
  const urls = [...guide(this).matchAll(/https?:\/\/[^\s"'`)|]+/g)].map((match) => match[0].replace(/[.,;:]+$/, ''));
  const own = urls.filter((url) => !PUBLIC_URLS.includes(url) && !PUBLIC_REPOSITORY.test(url));
  assert.ok(own.length > 0, 'no server address in the guide');
  for (const url of own) assert.equal(new URL(url.replace(placeholder, 'placeholder')).hostname, 'placeholder', url);
});

Then('its tool table names exactly the tools of the server', function () {
  const named = [...section(guide(this), 'What your assistant can do').matchAll(/^\| `([a-z_]+)` \|/gm)].map((m) => m[1]);
  assert.deepEqual(named.sort(), MCP_TOOLS.map((tool) => tool.name).sort());
});

Then('its token check calls the tool {string}', function (name: string) {
  assert.ok(MCP_TOOLS.some((tool) => tool.name === name), `the server has no tool "${name}"`);
  const withToken = codeBlocks(section(guide(this), 'Check it')).filter((block) => block.includes('Authorization: Bearer'));
  assert.equal(withToken.length, 1, 'no single example that checks a token');
  const body = JSON.parse(/-d '(\{.*\})'/.exec(withToken[0])?.[1] ?? 'null');
  assert.equal(body?.method, 'tools/call');
  assert.equal(body.params.name, name);
});

Then('it says that {string} in that answer can mean {string} is wrong', function (answer: string, setting: string) {
  const lines = section(guide(this), 'Check it').split('\n');
  assert.ok(
    lines.some((line) => ['isError', answer, setting].every((word) => line.includes(word))),
    `no line that ties isError and "${answer}" to ${setting}`
  );
});

Then('it names the scopes {string}, {string} and {string}', function (a: string, b: string, c: string) {
  for (const scope of [a, b, c]) assert.ok(guide(this).includes(`\`${scope}\``), `no scope ${scope}`);
});

Then(
  'it explains the settings {string}, {string}, {string}, {string} and {string}',
  function (a: string, b: string, c: string, d: string, e: string) {
    for (const name of [a, b, c, d, e]) assert.ok(guide(this).includes(`\`${name}`), `no setting ${name}`);
  }
);

Then('it says that without {string} the endpoint answers 404', function (setting: string) {
  assert.match(guide(this), new RegExp(`${setting}[^\\n]*404|404[^\\n]*${setting}`));
});

Then('its rate limit table has the numbers of the server', function () {
  const table = section(guide(this), 'Rate limits');
  for (const { limit, windowMs } of Object.values(MCP_RATE_LIMITS)) {
    assert.equal(windowMs, 60_000, 'the table counts per minute');
    assert.match(table, new RegExp(`\\| ${limit} per minute \\|`), `no limit of ${limit} per minute`);
  }
});

Then('it says that without {string} all callers share the limit for calls without a token', function (setting: string) {
  assert.match(section(guide(this), 'Rate limits'), new RegExp(`${setting}[\\s\\S]*everyone together`));
});
