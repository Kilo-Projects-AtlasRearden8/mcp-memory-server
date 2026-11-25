"use strict";

const { Server } = require("@modelcontextprotocol/sdk/server/index.js");
const { StdioServerTransport } = require("@modelcontextprotocol/sdk/server/stdio.js");
const {
  ListToolsRequestSchema,
  CallToolRequestSchema,
} = require("@modelcontextprotocol/sdk/types.js");

const {
  readMemories,
  writeMemories,
  normalizeMemory,
  validateMemory,
} = require("./storage.js");
const {
  MemoryInputSchema,
  RecallInputSchema,
  DeleteInputSchema,
  TOOLS,
} = require("./tools.js");

function findMemory(memories, key) {
  return memories.find((m) => m.key === key);
}

function filterMemories(memories, { key, category }) {
  return memories.filter((m) => {
    if (key && m.key !== key) return false;
    if (category && m.category !== category) return false;
    return true;
  });
}

function validationError(errors) {
  return {
    isError: true,
    content: [
      {
        type: "text",
        text: errors.join("; "),
      },
    ],
  };
}

async function main() {
  const server = new Server(
    {
      name: "mcp-memory-server",
      version: "1.0.0",
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  server.setRequestHandler(
    ListToolsRequestSchema,
    async () => ({
      tools: TOOLS,
    })
  );

  server.setRequestHandler(
    CallToolRequestSchema,
    async (request) => {
      const { name, arguments: args } = request.params;

      if (name === "store_memory") {
        const parsed = MemoryInputSchema.safeParse(args);
        if (!parsed.success) {
          return validationError(
            parsed.error.errors.map((e) => `Invalid input: ${e.message}`)
          );
        }
        const memories = readMemories();
        if (findMemory(memories, parsed.data.key)) {
          return validationError([
            `A memory with key "${parsed.data.key}" already exists. Use a different key or delete it first.`,
          ]);
        }
        const memory = normalizeMemory(parsed.data);
        const errors = validateMemory(memory);
        if (errors.length > 0) {
          return validationError(errors.map((e) => `Validation failed: ${e}`));
        }
        memories.push(memory);
        writeMemories(memories);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(
                {
                  stored: true,
                  memory,
                },
                null,
                2
              ),
            },
          ],
        };
      }

      if (name === "recall_memory") {
        const parsed = RecallInputSchema.safeParse(args);
        if (!parsed.success) {
          return validationError(
            parsed.error.errors.map((e) => `Invalid input: ${e.message}`)
          );
        }
        const memories = readMemories();
        const results = filterMemories(memories, parsed.data);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(
                {
                  count: results.length,
                  memories: results,
                },
                null,
                2
              ),
            },
          ],
        };
      }

      if (name === "list_memories") {
        const memories = readMemories();
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(
                {
                  count: memories.length,
                  memories,
                },
                null,
                2
              ),
            },
          ],
        };
      }

      if (name === "delete_memory") {
        const parsed = DeleteInputSchema.safeParse(args);
        if (!parsed.success) {
          return validationError(
            parsed.error.errors.map((e) => `Invalid input: ${e.message}`)
          );
        }
        const memories = readMemories();
        const index = memories.findIndex((m) => m.key === parsed.data.key);
        if (index === -1) {
          return validationError([
            `No memory found with key "${parsed.data.key}".`,
          ]);
        }
        const removed = memories.splice(index, 1);
        writeMemories(memories);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(
                {
                  deleted: true,
                  memory: removed[0],
                },
                null,
                2
              ),
            },
          ],
        };
      }

      return validationError([`Unknown tool: ${name}`]);
    }
  );

  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("mcp-memory-server running on stdio");
}

if (require.main === module) {
  main().catch((err) => {
    console.error("mcp-memory-server failed to start:", err);
    process.exit(1);
  });
}

module.exports = {
  findMemory,
  filterMemories,
  TOOLS,
  MemoryInputSchema,
  RecallInputSchema,
  DeleteInputSchema,
};
