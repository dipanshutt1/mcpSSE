#!/usr/bin/env node
/**
 * Minimal MCP client: spawns the UserDB stdio server and calls tools.
 * Use this pattern in apps so user data is only retrieved via MCP.
 */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const serverEntry = join(__dirname, 'server.js');

async function main() {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [serverEntry],
    cwd: join(__dirname, '..'),
    stderr: 'inherit',
  });

  const client = new Client({ name: 'userdb-cli', version: '1.0.0' });
  await client.connect(transport);

  const tools = await client.listTools();
  console.log('Tools:', tools.tools.map((t) => t.name).join(', '));

  const listed = await client.callTool({
    name: 'userdb_list_users',
    arguments: { businessUnit: 'M&E - Tech' },
  });
  console.log('\nuserdb_list_users (businessUnit=M&E - Tech):');
  console.log(listed.content?.[0]?.type === 'text' ? listed.content[0].text : listed);

  const one = await client.callTool({
    name: 'userdb_get_user',
    arguments: { newerID: '3320' },
  });
  console.log('\nuserdb_get_user (newerID=3320):');
  console.log(one.content?.[0]?.type === 'text' ? one.content[0].text : one);

  const search = await client.callTool({
    name: 'userdb_search_users',
    arguments: { q: 'lead' },
  });
  console.log('\nuserdb_search_users (q=lead):');
  console.log(search.content?.[0]?.type === 'text' ? search.content[0].text : search);

  await transport.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
