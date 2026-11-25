# mcp-memory-server

A local-first MCP (Model Context Protocol) server that stores and recalls notes, facts, and preferences for AI assistants. It speaks over stdio and keeps everything in a local JSON file — no API keys, no accounts, no cloud.

Built and maintained by [Asdale Dynamics, LLC](https://dylanasdale.github.io).

## Who this is for

This tool is for anyone who wants an AI assistant to remember things across conversations without sending their data to a cloud service. It fits especially well with:

- Beginner-friendly AI education and agent/MCP learning
- Local AI and free AI coding workflows
- Small-business and author tools (KDP, marketing, reselling, bookkeeping)
- Accessible life-admin helpers (paperwork, budgeting, low-energy productivity)
- Healthcare-worker AI aids (education only, never medical advice)
- Fun extras (FFXIV and chess tools)

If you're new to MCP, think of this server as a small, private notebook your AI assistant can read from and write to. You stay in control: the data lives in `data/memories.json` on your own machine.

## Features

- **Store** a note, fact, or preference with a key and optional tags
- **Recall** a memory by key, or filter by category (note / fact / preference)
- **List** all stored memories
- **Delete** a memory by key
- Local JSON storage in `data/memories.json`
- StdIO transport, so it works with any MCP client (Claude Desktop, Cursor, VS Code, etc.)
- No secrets, no API keys, no personal data collected

## Quick start

### 1. Install dependencies

```bash
npm install
```

### 2. Run the server

```bash
npm start
```

The server starts on stdio and prints `mcp-memory-server running on stdio` to stderr. It is meant to be launched by an MCP client, not used directly from a terminal.

### 3. Add it to your MCP client

Add this server to your MCP client configuration. For example, in Claude Desktop's `claude_desktop_config.json`:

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

Replace `/absolute/path/to/mcp-memory-server` with the real path on your machine. Use an absolute path so the server can find its `data/` folder no matter where you run it from.

## Available tools

| Tool | What it does |
|------|--------------|
| `store_memory` | Save a note, fact, or preference. Requires `category`, `key`, and `value`. Optional `tags`. |
| `recall_memory` | Get a memory by `key`, or filter by `category`. Omit both to get everything. |
| `list_memories` | List every stored memory. |
| `delete_memory` | Remove a memory by its `key`. |

Categories are: `note`, `fact`, `preference`.

## Data

All memories are stored in `data/memories.json` as a JSON array. Each memory looks like:

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "category": "fact",
  "key": "favorite-editor",
  "value": "VS Code",
  "tags": ["tools", "coding"],
  "created_at": "2026-11-25T19:00:00.000Z",
  "updated_at": "2026-11-25T19:00:00.000Z"
}
```

You can back up, edit, or delete this file by hand at any time. The server re-reads it on every call.

## Tests

The test suite covers the storage layer and the MCP tool schemas using Node's built-in test runner:

```bash
npm test
```

## Local-first, private by design

- No network calls are made by this server.
- No API keys or secrets are required or stored.
- Nothing is collected, telemetried, or sent to Asdale Dynamics, LLC.
- Your memories stay on your machine in `data/memories.json`.

## License

MIT License. Copyright (c) 2026 Asdale Dynamics, LLC. See [LICENSE](./LICENSE).

## About Asdale Dynamics, LLC

Asdale Dynamics, LLC (Indiana, formed October 2026) is founded by Dylan Asdale, a registered nurse turned AI author. His book *The Massive AI Manual* and hub site [dylanasdale.github.io](https://dylanasdale.github.io) explain AI "like a friend would": plain English, step by step, never condescending.

The LLC focuses on beginner-friendly AI education, books and guides, and practical open-source tools — like this MCP server — that it can publish or sell.

This project is part of that mission: clear, warm, polished, tested, local-first software with no secrets and no personal data.
