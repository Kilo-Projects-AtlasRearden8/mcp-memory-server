"use strict";

const { z } = require("zod");

const CATEGORIES = ["note", "fact", "preference"];

const MemoryInputSchema = z.object({
  category: z.enum(CATEGORIES),
  key: z.string().min(1, "key must be a non-empty string"),
  value: z.string().min(1, "value must be a non-empty string"),
  tags: z.array(z.string()).optional().default([]),
});

const RecallInputSchema = z.object({
  key: z.string().optional(),
  category: z.enum(CATEGORIES).optional(),
});

const DeleteInputSchema = z.object({
  key: z.string().min(1, "key must be a non-empty string"),
});

const TOOLS = [
  {
    name: "store_memory",
    description: "Store a note, fact, or preference in local JSON memory.",
    inputSchema: {
      type: "object",
      properties: {
        category: {
          type: "string",
          enum: CATEGORIES,
          description: 'One of: "note", "fact", or "preference".',
        },
        key: {
          type: "string",
          description: "Unique key used to recall this memory later.",
        },
        value: {
          type: "string",
          description: "The text content to store.",
        },
        tags: {
          type: "array",
          items: { type: "string" },
          description: "Optional tags for organizing memories.",
        },
      },
      required: ["category", "key", "value"],
      additionalProperties: false,
    },
  },
  {
    name: "recall_memory",
    description: "Recall stored memories by key and/or category.",
    inputSchema: {
      type: "object",
      properties: {
        key: {
          type: "string",
          description: "Optional key of a specific memory to recall.",
        },
        category: {
          type: "string",
          enum: CATEGORIES,
          description: 'Optional category filter: "note", "fact", or "preference".',
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "list_memories",
    description: "List all stored memories.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: "delete_memory",
    description: "Delete a stored memory by its key.",
    inputSchema: {
      type: "object",
      properties: {
        key: {
          type: "string",
          description: "Key of the memory to delete.",
        },
      },
      required: ["key"],
      additionalProperties: false,
    },
  },
];

module.exports = {
  CATEGORIES,
  MemoryInputSchema,
  RecallInputSchema,
  DeleteInputSchema,
  TOOLS,
};
