#!/usr/bin/env node
// Serve docs/ locally (the gallery fetches results/index.json, which file:// pages cannot do).
import { join } from "node:path";
import { ROOT, parseArgs, serveStatic } from "./lib.mjs";

const port = Number(parseArgs(process.argv.slice(2)).port ?? 4173);
const { url } = await serveStatic(join(ROOT, "docs"), port);
console.log(`Gallery: ${url}`);
