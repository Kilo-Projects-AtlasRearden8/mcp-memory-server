"use strict";

const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const { CATEGORIES } = require("./tools.js");

function dataDir() {
  return process.env.MCP_MEMORY_DATA_DIR
    ? path.resolve(process.env.MCP_MEMORY_DATA_DIR)
    : path.join(process.cwd(), "data");
}

function dataFile() {
  return path.join(dataDir(), "memories.json");
}

function ensureDataDir() {
  const dir = dataDir();
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function readMemories() {
  ensureDataDir();
  const file = dataFile();
  if (!fs.existsSync(file)) {
    return [];
  }
  try {
    const raw = fs.readFileSync(file, "utf8");
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed;
  } catch (err) {
    return [];
  }
}

function writeMemories(memories) {
  ensureDataDir();
  fs.writeFileSync(dataFile(), JSON.stringify(memories, null, 2), "utf8");
}

function normalizeMemory(input) {
  const now = new Date().toISOString();
  return {
    id: input.id || crypto.randomUUID(),
    category: input.category,
    key: input.key,
    value: input.value,
    tags: Array.isArray(input.tags) ? input.tags : [],
    created_at: input.created_at || now,
    updated_at: now,
  };
}

function validateMemory(memory) {
  const errors = [];
  if (!memory || typeof memory !== "object") {
    errors.push("memory must be an object");
    return errors;
  }
  if (!CATEGORIES.includes(memory.category)) {
    errors.push(`category must be one of: ${CATEGORIES.join(", ")}`);
  }
  if (typeof memory.key !== "string" || memory.key.trim() === "") {
    errors.push("key must be a non-empty string");
  }
  if (typeof memory.value !== "string" || memory.value.trim() === "") {
    errors.push("value must be a non-empty string");
  }
  if (!Array.isArray(memory.tags)) {
    errors.push("tags must be an array");
  }
  return errors;
}

module.exports = {
  dataDir,
  dataFile,
  CATEGORIES,
  readMemories,
  writeMemories,
  normalizeMemory,
  validateMemory,
};
