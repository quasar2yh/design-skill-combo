#!/usr/bin/env node
// Clone each skill repo at its pinned commit into .cache/src/<id>, then expose it as a
// Claude Code plugin directory. With --codex, also register each skill in this repository.
import { cpSync, existsSync, mkdirSync, mkdtempSync, realpathSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { isAbsolute, join, relative, sep } from "node:path";
import { spawnSync } from "node:child_process";
import { PLUGIN_DIR, ROOT, SRC_DIR, loadConfig, parseArgs, list } from "./lib.mjs";
import { codexSkills, copyCodexSkills } from "./codex.mjs";

const args = parseArgs(process.argv.slice(2));
const config = loadConfig();
const { skills } = config;
const only = list(args.only);

function git(cwd, ...a) {
  const r = spawnSync("git", a, { cwd, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`git ${a.join(" ")} failed in ${cwd}:\n${r.stderr}`);
  return r.stdout.trim();
}

function removeGenerated(root, target) {
  if (!existsSync(target)) return;
  const path = relative(realpathSync(root), realpathSync(target));
  if (!path || isAbsolute(path) || path === ".." || path.startsWith(`..${sep}`)) {
    throw new Error(`Generated directory is outside ${root}: ${target}`);
  }
  rmSync(target, { recursive: true, force: true });
}

mkdirSync(SRC_DIR, { recursive: true });
mkdirSync(PLUGIN_DIR, { recursive: true });

for (const [id, s] of Object.entries(skills)) {
  if (only && !only.includes(id)) continue;
  const src = join(SRC_DIR, id);
  if (!existsSync(join(src, ".git"))) {
    mkdirSync(src, { recursive: true });
    git(src, "init", "-q");
    git(src, "remote", "add", "origin", s.repo);
  }
  const head = spawnSync("git", ["rev-parse", "HEAD"], { cwd: src, encoding: "utf8" }).stdout.trim();
  if (head !== s.commit) {
    process.stdout.write(`${id}: fetching ${s.commit.slice(0, 7)} … `);
    git(src, "fetch", "-q", "--depth", "1", "origin", s.commit);
    git(src, "checkout", "-q", "--force", "FETCH_HEAD");
    console.log("ok");
  } else {
    console.log(`${id}: ${s.commit.slice(0, 7)} already checked out`);
  }

  // Build the plugin directory. Repos that ship a plugin manifest are copied as-is;
  // repos that only ship SKILL.md folders get a minimal generated manifest.
  const dest = join(PLUGIN_DIR, id);
  removeGenerated(PLUGIN_DIR, dest);
  if (s.wrap) {
    mkdirSync(join(dest, ".claude-plugin"), { recursive: true });
    writeFileSync(
      join(dest, ".claude-plugin", "plugin.json"),
      JSON.stringify({ name: s.wrap.name, version: s.wrap.version, description: `${id} skills from ${s.repo} @ ${s.commit.slice(0, 7)}` }, null, 2),
    );
    for (const skill of s.wrap.skills) cpSync(join(src, skill), join(dest, "skills", skill), { recursive: true });
  } else {
    cpSync(join(src, s.pluginDir), dest, { recursive: true, filter: (p) => !/[\\/]\.git([\\/]|$)/.test(p) });
  }
  console.log(`  → plugin dir ${dest}`);
  if (args.codex) {
    const projectSkills = join(ROOT, ".agents", "skills", "design-skill-combo");
    mkdirSync(projectSkills, { recursive: true });
    if (relative(realpathSync(ROOT), realpathSync(projectSkills)) !== join(".agents", "skills", "design-skill-combo")) {
      throw new Error(`The Codex skills directory must be inside this repository: ${projectSkills}`);
    }
    const staged = mkdtempSync(join(PLUGIN_DIR, `codex-${id}-`));
    const skillDir = join(projectSkills, id);
    try {
      copyCodexSkills(codexSkills({ plugins: [id] }, config), staged);
      removeGenerated(projectSkills, skillDir);
      renameSync(staged, skillDir);
    } finally {
      removeGenerated(PLUGIN_DIR, staged);
    }
    console.log(`  → Codex project skills ${skillDir}`);
  }
}
