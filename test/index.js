"use strict";

const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const test = require("node:test");
const assert = require("node:assert");

const {
  readMemories,
  writeMemories,
  normalizeMemory,
  validateMemory,
} = require("../src/storage.js");
const {
  TOOLS,
  MemoryInputSchema,
  RecallInputSchema,
  DeleteInputSchema,
} = require("../src/server.js");

const TMP_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "mcp-memory-test-"));
process.env.MCP_MEMORY_DATA_DIR = TMP_DIR;

test("storage.validateMemory accepts a valid memory", () => {
  const memory = {
    category: "note",
    key: "my-key",
    value: "my value",
    tags: ["a", "b"],
  };
  assert.deepStrictEqual(validateMemory(memory), []);
});

test("storage.validateMemory rejects invalid category", () => {
  const errors = validateMemory({
    category: "bogus",
    key: "k",
    value: "v",
  });
  assert.ok(errors.length > 0);
  assert.ok(errors.some((e) => e.includes("category")));
});

test("storage.validateMemory rejects empty key and value", () => {
  const errors = validateMemory({
    category: "note",
    key: "   ",
    value: "",
  });
  assert.ok(errors.some((e) => e.includes("key")));
  assert.ok(errors.some((e) => e.includes("value")));
});

test("storage.normalizeMemory fills defaults", () => {
  const memory = normalizeMemory({
    category: "fact",
    key: "k1",
    value: "v1",
  });
  assert.strictEqual(memory.category, "fact");
  assert.strictEqual(memory.key, "k1");
  assert.strictEqual(memory.value, "v1");
  assert.ok(memory.id);
  assert.ok(memory.created_at);
  assert.ok(memory.updated_at);
  assert.deepStrictEqual(memory.tags, []);
});

test("storage.read/write round trip", () => {
  const memories = [
    { id: "1", category: "note", key: "a", value: "va", tags: [], created_at: "t1", updated_at: "t1" },
  ];
  writeMemories(memories);
  const loaded = readMemories();
  assert.deepStrictEqual(loaded, memories);
});

test("storage.readMemories returns empty array when no file", () => {
  const emptyDir = fs.mkdtempSync(path.join(os.tmpdir(), "mcp-empty-"));
  const orig = process.env.MCP_MEMORY_DATA_DIR;
  process.env.MCP_MEMORY_DATA_DIR = emptyDir;
  try {
    assert.deepStrictEqual(readMemories(), []);
  } finally {
    process.env.MCP_MEMORY_DATA_DIR = orig;
    fs.rmSync(emptyDir, { recursive: true, force: true });
  }
});

test("tool schemas expose four tools", () => {
  const names = TOOLS.map((t) => t.name);
  assert.deepStrictEqual(names.sort(), [
    "delete_memory",
    "list_memories",
    "recall_memory",
    "store_memory",
  ]);
});

test("every tool inputSchema is a valid JSON schema object", () => {
  for (const tool of TOOLS) {
    assert.strictEqual(tool.inputSchema.type, "object");
    assert.ok(Array.isArray(tool.inputSchema.properties) === false);
    assert.ok(tool.inputSchema.additionalProperties === false);
  }
});

test("store_memory zod schema accepts valid input", () => {
  const result = MemoryInputSchema.safeParse({
    category: "preference",
    key: "theme",
    value: "dark",
    tags: ["ui"],
  });
  assert.strictEqual(result.success, true);
  assert.deepStrictEqual(result.data.tags, ["ui"]);
});

test("store_memory zod schema rejects missing required fields", () => {
  const result = MemoryInputSchema.safeParse({ category: "note" });
  assert.strictEqual(result.success, false);
});

test("store_memory zod schema rejects invalid category", () => {
  const result = MemoryInputSchema.safeParse({
    category: "bogus",
    key: "k",
    value: "v",
  });
  assert.strictEqual(result.success, false);
});

test("recall_memory zod schema accepts key and category", () => {
  const result = RecallInputSchema.safeParse({ key: "k", category: "fact" });
  assert.strictEqual(result.success, true);
});

test("recall_memory zod schema accepts empty input", () => {
  const result = RecallInputSchema.safeParse({});
  assert.strictEqual(result.success, true);
});

test("delete_memory zod schema requires key", () => {
  const ok = DeleteInputSchema.safeParse({ key: "k" });
  assert.strictEqual(ok.success, true);
  const bad = DeleteInputSchema.safeParse({});
  assert.strictEqual(bad.success, false);
});

test("full store -> recall -> delete flow", () => {
  writeMemories([]);
  const stored = MemoryInputSchema.safeParse({
    category: "note",
    key: "flow-key",
    value: "flow value",
    tags: ["test"],
  });
  assert.strictEqual(stored.success, true);
  const memory = normalizeMemory(stored.data);
  const errors = validateMemory(memory);
  assert.deepStrictEqual(errors, []);
  const memories = readMemories();
  memories.push(memory);
  writeMemories(memories);

  const loaded = readMemories();
  assert.strictEqual(loaded.length, 1);
  assert.strictEqual(loaded[0].key, "flow-key");

  const remaining = loaded.filter((m) => m.key !== "flow-key");
  writeMemories(remaining);
  assert.deepStrictEqual(readMemories(), []);
});

test.after(() => {
  fs.rmSync(TMP_DIR, { recursive: true, force: true });
});
