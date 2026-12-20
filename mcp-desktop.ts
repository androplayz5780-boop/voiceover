import 'dotenv/config';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createStudioMcpServer } from './mcpServer.ts';
import { sanitizePublicError } from './studioCatalog.ts';

async function main() {
  const rawApiUrl = process.env.STUDIO_API_URL?.trim() || 'http://127.0.0.1:3000';
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(rawApiUrl);
  } catch {
    throw new Error('STUDIO_API_URL must be a valid http:// or https:// URL.');
  }
  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    throw new Error('STUDIO_API_URL must use http:// or https://.');
  }

  const apiBaseUrl = parsedUrl.origin + parsedUrl.pathname.replace(/\/+$/, '');
  const authToken = process.env.MCP_AUTH_TOKEN?.trim() || undefined;

  const server = createStudioMcpServer({
    apiBaseUrl,
    authToken,
    publicBaseOrigin: apiBaseUrl,
  });

  const transport = new StdioServerTransport();
  await server.connect(transport);

  // Never log to stdout in stdio MCP transport; stdout is reserved for JSON-RPC frames.
  console.error(`Zaid Voiceover Studio MCP (stdio) connected → ${apiBaseUrl}`);
}

main().catch((err) => {
  console.error('Failed to start MCP stdio server:', sanitizePublicError(err));
  process.exit(1);
});
