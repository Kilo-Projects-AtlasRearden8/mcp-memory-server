# STATUS

## What was built

`mcp-memory-server` — a local-first MCP (Model Context Protocol) server that stores and recalls notes, facts, and preferences for AI assistants over stdio.

Files:
- `src/storage.js` — local JSON storage layer (`data/memories.json`), memory normalization and validation
- `src/tools.js` — MCP tool definitions and zod input schemas (store_memory, recall_memory, list_memories, delete_memory)
- `src/server.js` — MCP stdio server using `@modelcontextprotocol/sdk`; exposes the four tools
- `test/index.js` — tests for storage layer and tool schemas (Node built-in test runner)
- `package.json` — scripts (`npm start`, `npm test`), dependency on `@modelcontextprotocol/sdk`
- `LICENSE` — MIT, Copyright (c) 2026 Asdale Dynamics, LLC
- `README.md` — quick start, tool reference, privacy notes, credit to Asdale Dynamics, LLC
- `.gitignore` — node_modules, data, logs
- `STATUS.md` — this file

Categories supported: `note`, `fact`, `preference`.

## How to run it

```bash
# install dependencies (already done)
npm install

# run the server on stdio
npm start
```

Add it to an MCP client (e.g. Claude Desktop) with an absolute path to `src/server.js`:

```json
{
  "mcpServers": {
    "memory": {
      "command": "node",
      "args": ["/absolute/path/to/mcp-memory-server/src/server.js"]
    }
  }
}
```

## Verification results

- `npm test`: 15/15 tests pass (storage layer + tool schemas + full store/recall/delete flow)
- End-to-end stdio MCP protocol check: `initialize` and `tools/list` both return correct responses; all four tools advertise proper input schemas
- `node src/server.js` starts cleanly and prints `mcp-memory-server running on stdio`

No lint/typecheck tool is configured (plain CommonJS Node project). No build step is required.

## Known gaps

- No persistent unique-id collision handling beyond `crypto.randomUUID()` (collisions are effectively impossible)
- `store_memory` rejects duplicate keys; there is no update/upsert tool (delete then store to change a value)
- No data size limits or rotation for `data/memories.json`
- No authentication or access control (intended for local, single-user use)
- No lint/typecheck scripts configured
- No `.github/workflows` files (intentionally omitted per project rules)
