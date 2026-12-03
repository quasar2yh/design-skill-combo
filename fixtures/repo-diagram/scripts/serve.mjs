#!/usr/bin/env node
// Serve docs/ locally (the gallery fetches results/index.json, which file:// pages cannot do).
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { ROOT, parseArgs } from "./lib.mjs";

const DOCS = join(ROOT, "docs");
const port = Number(parseArgs(process.argv.slice(2)).port ?? 4173);
const TYPES = {
  ".html": "text/html; charset=utf-8", ".json": "application/json; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png",
  ".jpg": "image/jpeg", ".webp": "image/webp", ".md": "text/plain; charset=utf-8", ".jsonl": "text/plain; charset=utf-8",
  ".txt": "text/plain; charset=utf-8", ".woff2": "font/woff2",
};

createServer((req, res) => {
  let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([\\/])+/, "");
  if (p.includes("..")) { res.writeHead(400).end(); return; }
  let file = join(DOCS, p);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  if (!existsSync(file)) { res.writeHead(404).end("not found"); return; }
  res.writeHead(200, { "content-type": TYPES[extname(file).toLowerCase()] ?? "application/octet-stream" });
  res.end(readFileSync(file));
}).listen(port, () => console.log(`Gallery: http://localhost:${port}/`));
