#!/usr/bin/env node
// Rebuilds the index table of notes/history.md from its "## date · area · title" headings, between <!-- toc --> and
// <!-- /toc -->. Anchors follow GitHub's heading slugs so the links work on GitHub and in VS Code's preview.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "./lib.mjs";

const file = join(ROOT, "notes", "history.md");
const src = readFileSync(file, "utf8");
const eol = src.includes("\r\n") ? "\r\n" : "\n";
const text = src.replace(/\r\n/g, "\n");

const seen = new Map();
const slug = (h) => {
  const base = h.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, "").replace(/ /g, "-");
  const n = seen.get(base) ?? 0;
  seen.set(base, n + 1);
  return n ? `${base}-${n}` : base;
};

const rows = [];
for (const m of text.matchAll(/^## (.+)$/gm)) {
  const heading = m[1].trim();
  const id = slug(heading);
  const parts = heading.split(" · ");
  if (parts.length < 3 || !/^\d{4}-\d{2}-\d{2}$/.test(parts[0])) continue;
  rows.push(`| ${parts[0]} | ${parts[1]} | [${parts.slice(2).join(" · ")}](#${id}) |`);
}

const table = ["<!-- toc -->", "| 날짜 | 분야 | 항목 |", "|---|---|---|", ...rows, "<!-- /toc -->"].join("\n");
const out = text.replace(/<!-- toc -->[\s\S]*?<!-- \/toc -->/, table);
if (out === text && !text.includes("<!-- toc -->")) throw new Error("notes/history.md has no <!-- toc --> marker");
writeFileSync(file, out.replace(/\n/g, eol));
console.log(`notes/history.md: ${rows.length} entries`);
