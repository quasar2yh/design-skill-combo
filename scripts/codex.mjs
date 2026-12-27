import { spawnSync } from "node:child_process";
import { cpSync, existsSync, readFileSync, readdirSync, realpathSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, join } from "node:path";
import { CACHE, PLUGIN_DIR, RESULTS_DIR, ROOT, SRC_DIR } from "./lib.mjs";

const slash = (path) => path.replaceAll("\\", "/");

export function codexShellEnv() {
  const pwsh = join(CACHE, "powershell-7", "pwsh.exe");
  return process.platform === "win32" && existsSync(pwsh) ? { CODEX_POWERSHELL_PATH: pwsh } : {};
}

export function findCodex() {
  const windows = process.platform === "win32";
  const lookup = (name) => (spawnSync(windows ? "where.exe" : "which", [name], { encoding: "utf8" }).stdout ?? "")
    .trim().split(/\r?\n/).filter(Boolean);
  const candidates = process.env.CODEX_BIN ? [process.env.CODEX_BIN] : lookup(windows ? "codex.exe" : "codex");
  if (windows && !process.env.CODEX_BIN) {
    const arch = process.arch === "arm64" ? "aarch64" : "x86_64";
    const nativeBin = (...parts) => join(...parts, "node_modules", "@openai", `codex-win32-${process.arch}`, "vendor", `${arch}-pc-windows-msvc`, "bin", "codex.exe");
    const local = nativeBin(CACHE, "codex-cli");
    if (existsSync(local)) candidates.unshift(local);
    for (const shim of lookup("codex.cmd")) {
      candidates.push(nativeBin(dirname(shim), "node_modules", "@openai", "codex"), nativeBin(dirname(shim)));
    }
    const extensions = join(homedir(), ".vscode", "extensions");
    if (existsSync(extensions)) {
      const installs = readdirSync(extensions)
        .filter((name) => name.startsWith("openai.chatgpt-"))
        .sort((a, b) => b.localeCompare(a, "en", { numeric: true }));
      for (const install of installs) candidates.push(join(extensions, install, "bin", `windows-${arch}`, "codex.exe"));
    }
  }
  for (const bin of candidates) {
    const result = spawnSync(bin, ["--version"], { encoding: "utf8" });
    const match = /^codex-cli (\d+)\.(\d+)\.(\d+)\S*/.exec(result.stdout ?? "");
    if (!match || (Number(match[1]) === 0 && Number(match[2]) < 176)) continue;
    return { bin, version: match[0].slice("codex-cli ".length) };
  }
  throw new Error("Codex CLI 0.176.0 or later is required. Update Codex or set CODEX_BIN to its executable path.");
}

function personalSkills(dir, seen = new Set()) {
  if (!existsSync(dir)) return [];
  const real = realpathSync(dir);
  if (seen.has(real)) return [];
  seen.add(real);
  const file = join(dir, "SKILL.md");
  if (existsSync(file)) return [...new Set([file, realpathSync(file)])];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory() || (entry.isSymbolicLink() && existsSync(path) && statSync(path).isDirectory())) {
      return personalSkills(path, seen);
    }
    return [];
  });
}

export function codexIsolation() {
  const codexHome = process.env.CODEX_HOME || join(homedir(), ".codex");
  const roots = [join(homedir(), ".agents", "skills"), join(codexHome, "skills")];
  if (process.platform !== "win32") roots.push("/etc/codex/skills");
  const paths = new Set(roots.flatMap((root) => personalSkills(root)));
  const disabled = [...paths].map((path) => `{ path = ${JSON.stringify(slash(path))}, enabled = false }`);
  // --ignore-user-config also drops the Windows sandbox implementation configured at login.
  const windowsSandbox = process.platform === "win32"
    ? ["-c", `windows.sandbox=${JSON.stringify(process.env.BENCH_CODEX_WINDOWS_SANDBOX ?? "elevated")}`]
    : [];
  const blocked = [...roots, join(codexHome, "plugins"), join(ROOT, ".agents", "skills"), PLUGIN_DIR, SRC_DIR, RESULTS_DIR];
  const deny = [...new Set(blocked.map(slash))].map((path) => `${JSON.stringify(path)} = "deny"`);
  return [
    "--ignore-user-config", "--disable", "plugins", "--disable", "apps", "--disable", "hooks",
    ...windowsSandbox,
    "-c", 'default_permissions="design-skill-bench"',
    "-c", `permissions.design-skill-bench = { extends = ":workspace", filesystem = { ${deny.join(", ")} } }`,
    "-c", "project_root_markers=[]", "-c", "project_doc_max_bytes=0",
    "-c", "skills.bundled.enabled=false", "-c", `skills.config=[${disabled.join(", ")}]`,
    "-c", "shell_environment_policy.ignore_default_excludes=false",
  ];
}

export function codexSkills(variant, config) {
  return variant.plugins.flatMap((id) => {
    const pkg = join(PLUGIN_DIR, id);
    const dir = join(pkg, "skills");
    const sources = existsSync(dir)
      ? readdirSync(dir).map((entry) => join(dir, entry)).filter((path) => existsSync(join(path, "SKILL.md")))
      : [pkg].filter((path) => existsSync(join(path, "SKILL.md")));
    if (!sources.length) throw new Error(`No SKILL.md found for ${id}. Run: npm run setup`);
    return sources.map((source) => {
      const file = readFileSync(join(source, "SKILL.md"), "utf8");
      const frontMatter = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(file)?.[1];
      const name = /^name:\s*["']?([\w-]+)["']?\s*$/m.exec(frontMatter ?? "")?.[1];
      if (!name) throw new Error(`Missing skill name in ${join(source, "SKILL.md")}`);
      return { source, name, id, plugin: config.skills[id].pluginName };
    });
  });
}

export function copyCodexSkills(skills, destination) {
  const seen = new Set();
  for (const { source, name } of skills) {
    if (seen.has(name)) throw new Error(`Duplicate Codex skill name: ${name}`);
    seen.add(name);
    cpSync(source, join(destination, name), {
      recursive: true,
      filter: (path) => !slash(path).includes("/.claude-plugin/") && !slash(path).endsWith("/.claude-plugin"),
    });
  }
}

/** How a message (scripts/fss.mjs) names its skill to Codex, which has no slash commands. The skills are staged in `work`; a command file it names is copied there. */
export function codexInstruction(message, skills, work) {
  if (!message.skill) return { instruction: "", invocation: null };

  const [plugin, name] = message.skill.split(":");
  const selected = skills.find((s) => s.plugin === plugin && (s.name === name || basename(s.source) === name));
  const args = message.args ? ` Arguments: ${message.args}.` : "";
  if (selected) {
    const invocation = `$${selected.name}`;
    return {
      instruction: `Use ${invocation} at .agents/skills/${selected.name}/SKILL.md for the task below.${args}`,
      invocation,
    };
  }
  // Claude slash commands can reference the plugin's skills with relative paths.
  const pluginId = skills.find((s) => s.plugin === plugin)?.id;
  const command = pluginId && join(PLUGIN_DIR, pluginId, "commands", `${name}.md`);
  if (!command || !existsSync(command)) throw new Error(`No Codex skill or command source for ${message.skill}`);
  const target = join(".agents", "commands", `${name}.md`);
  cpSync(command, join(work, target));
  return { instruction: `Read and follow ${slash(target)} for the task below.${args}`, invocation: name };
}

/** A message as Codex gets it: how to use its skill in front. */
export const codexText = (message, skills, work) => [codexInstruction(message, skills, work).instruction, message.text].filter(Boolean).join("\n\n");

/** Where Codex saved a conversation, or null. It keeps them in one folder per day. */
export function codexSession(id) {
  const sessions = join(process.env.CODEX_HOME || join(homedir(), ".codex"), "sessions");
  if (!existsSync(sessions)) return null;
  const file = readdirSync(sessions, { recursive: true }).find((f) => f.includes(id));
  return file ? join(sessions, file) : null;
}

/** The arguments of one `codex exec`, which reads its prompt from stdin. `thread` continues that conversation. */
export function buildCodexArgs(cell, config, isolation, thread = null) {
  const instructions = [
    config.run.appendSystemPrompt,
    "For this benchmark, use only skills staged in .agents/skills in the current working directory. If it has no skills, complete the task from your own knowledge. Skills named by any other context are outside the experiment. Start with the task and the current workspace.",
    "Save text deliverables as UTF-8 and verify non-ASCII text survives writing. If using legacy Windows PowerShell, set its output encoding to UTF-8 before piping non-ASCII text to another program.",
  ].join("\n\n");
  return [
    "exec", "--json", "--skip-git-repo-check", "--color", "never",
    ...isolation, "--model", config.models[cell.model],
    "-c", "approval_policy=\"never\"", "-c", `model_reasoning_effort=${JSON.stringify(cell.effort)}`,
    "-c", `developer_instructions=${JSON.stringify(instructions)}`,
    ...(thread ? ["resume", thread] : []),
    "-",
  ];
}

/** Reads the events of a Codex run. Each message is a process of its own; run.mjs marks where each one starts and ends. */
export function codexEvents(meta, count = 1) {
  let at = 0;
  let output = 0;
  let completed = false;
  let error = "";
  let thread = null;
  const reads = new Set();
  const answers = Array(count).fill("");
  const steps = answers.map(() => ({ durationMs: 0, output: 0 }));
  return {
    at: () => at,
    session: () => thread,
    answers: () => answers,
    steps: () => steps,
    handle(ev) {
      if (ev.type === "bench") {
        if (ev.ms != null) { steps[at].durationMs += ev.ms; return; }
        at = ev.at;
        completed = false;
        error = "";
        return;
      }
      if (ev.type === "thread.started") thread = ev.thread_id ?? thread;
      if (ev.type === "error") error = ev.message ?? error;
      if (ev.type === "turn.failed") error = ev.error?.message ?? error;
      if (ev.type === "turn.completed") {
        completed = true;
        const u = ev.usage; // counts the whole conversation, earlier processes included
        if (u) meta.usage = {
          input: u.input_tokens, output: u.output_tokens,
          cacheRead: u.cached_input_tokens, cacheWrite: u.cache_write_input_tokens,
          reasoningOutput: u.reasoning_output_tokens,
        };
        steps[at].output += (u?.output_tokens ?? output) - output;
        output = u?.output_tokens ?? output;
      }
      if (ev.type !== "item.completed") return;
      const item = ev.item;
      if (item.type === "agent_message") answers[at] = item.text;
      const tool = item.type === "tool_call" ? item.tool : item.type;
      if (item.type === "tool_call" || ["command_execution", "file_change", "mcp_tool_call", "web_search"].includes(item.type)) {
        if (tool) meta.toolCounts[tool] = (meta.toolCounts[tool] ?? 0) + 1;
      }
      if (item.type === "command_execution" && item.exit_code === 0) {
        const command = slash(item.command).replace(/\/{2,}/g, "/");
        for (const name of meta.skillsAvailable) {
          if (command.includes(`.agents/skills/${name}/SKILL.md`)) reads.add(name);
        }
      }
    },
    finish(code, stderr) {
      const limit = !completed && /usage[ _-]+limit|insufficient_quota|quota(?:\s+has\s+been)?\s+exceeded/i.test(`${error}\n${stderr}`);
      if (limit) {
        meta.rateLimited = true;
        meta.limit = { type: "usage", resetsAt: null };
      }
      meta.skillReads = [...reads];
      return { ok: completed && code === 0, error };
    },
  };
}

export function cleanCodexEvent(ev) {
  if (ev.type === "thread.started") return { type: ev.type };
  if (ev.item?.type === "reasoning") return null;
  if (typeof ev.item?.aggregated_output === "string") ev.item.aggregated_output = ev.item.aggregated_output.slice(0, 8000);
  return ev;
}
