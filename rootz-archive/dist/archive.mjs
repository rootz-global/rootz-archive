#!/usr/bin/env node
import { createRequire as __cr } from 'module'; const require = __cr(import.meta.url);
import {
  deviceKey,
  receiptCoverage,
  recordCaptures,
  shareSession
} from "./chunks/chunk-6WKSUZX5.mjs";
import {
  LICENCE_VERSION,
  LocalArchive,
  NODE_TOO_OLD_MESSAGE,
  SERVER_VERSION,
  accept,
  acceptance,
  defaultDataDir,
  nodeOk,
  notAcceptedMessage,
  projectSlug,
  readSettings,
  writeSettings
} from "./chunks/chunk-N5QK5FIU.mjs";
import {
  acquireRunLock,
  claudeCodeSource,
  defaultVaultDir,
  health,
  isClaudeCode,
  keptAfterDeletion,
  readManifest,
  snapshot,
  tightenPermissions,
  verify,
  walkFiles,
  writeHeartbeat,
  writeVerifyMark
} from "./chunks/chunk-Y4SQ3EGC.mjs";
import "./chunks/chunk-E6VJ2V3Q.mjs";
import "./chunks/chunk-4TWFJUN4.mjs";

// src/archive-cli.ts
import { spawn } from "child_process";
import * as fs5 from "fs";
import * as path5 from "path";

// src/dashboard.ts
import * as fs2 from "fs";
import * as os2 from "os";
import * as path2 from "path";

// src/feedback.ts
import * as fs from "fs";
import * as os from "os";
import * as path from "path";
var FEEDBACK_ADDRESS = "github.com/rootz-global/rootz-archive/discussions";
var ASK_AFTER_DAYS = 7;
var home = () => process.env.ROOTZ_ARCHIVE_HOME || path.join(os.homedir(), ".rootz-archive");
var file = () => path.join(home(), "feedback-asked.json");
function feedbackAsked() {
  return fs.existsSync(file());
}
function feedbackLine(acceptedAt, conversations, now = Date.now(), record = true) {
  if (!acceptedAt || feedbackAsked() || conversations < 1) return null;
  const days = Math.floor((now - Date.parse(acceptedAt)) / 864e5);
  if (!(days >= ASK_AFTER_DAYS)) return null;
  if (record) {
    try {
      fs.mkdirSync(home(), { recursive: true, mode: 448 });
      fs.writeFileSync(file(), JSON.stringify({ at: new Date(now).toISOString() }) + "\n", { mode: 384 });
    } catch {
      return null;
    }
  }
  const n = conversations.toLocaleString("en-US");
  return `You have had Rootz Archive for ${days} days and it keeps ${n} conversation${conversations === 1 ? "" : "s"} for you. How is it going? Tell us what works and what does not at https://${FEEDBACK_ADDRESS} (asked once; Archive sends nothing).`;
}

// src/dashboard.ts
function vaultTotals(vault2) {
  const recs = fs2.existsSync(path2.join(vault2, "manifest.jsonl")) ? readManifest(vault2) : [];
  const latest = /* @__PURE__ */ new Map();
  for (const r of recs) latest.set(`${r.source}:${r.path}`, r);
  const count = (kind) => new Set(recs.filter((r) => r.kind === kind && isClaudeCode(r)).map((r) => r.path)).size;
  let bytesOnDisk = 0;
  const walk = (d) => {
    let es = [];
    try {
      es = fs2.readdirSync(d, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of es) {
      const p = path2.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.isFile()) {
        try {
          bytesOnDisk += fs2.statSync(p).size;
        } catch {
        }
      }
    }
  };
  walk(path2.join(vault2, "blobs"));
  return {
    conversations: count("transcript"),
    subagentConversations: count("subagent-transcript"),
    fileVersions: count("file-history"),
    bytesKept: [...latest.values()].reduce((a, r) => a + (r.size || 0), 0),
    bytesOnDisk
  };
}
function recallCounts(archiveHome, now = Date.now()) {
  const p = path2.join(archiveHome, "recall.jsonl");
  if (!fs2.existsSync(p)) return null;
  const at = fs2.readFileSync(p, "utf-8").split("\n").filter(Boolean).map((l) => {
    try {
      return Date.parse(JSON.parse(l).at);
    } catch {
      return NaN;
    }
  }).filter((t) => !Number.isNaN(t));
  if (!at.length) return null;
  return {
    last7: at.filter((t) => now - t < 7 * 864e5).length,
    last30: at.filter((t) => now - t < 30 * 864e5).length,
    since: new Date(Math.min(...at)).toISOString()
  };
}
var esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
var num = (n) => n.toLocaleString("en-US");
var bytes = (n) => n >= 1e9 ? `${(n / 1e9).toFixed(1)} GB` : n >= 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.round(n / 1e3)} KB`;
var day = (ms) => new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
var ago = (iso) => {
  const ms = Date.now() - Date.parse(iso);
  return ms < 9e4 ? "just now" : ms < 90 * 6e4 ? `${Math.round(ms / 6e4)} min ago` : ms < 48 * 36e5 ? `${Math.round(ms / 36e5)} hours ago` : `${Math.round(ms / 864e5)} days ago`;
};
function renderDashboard(d) {
  const p = d.protected;
  const integ = d.integrity;
  const integState = !integ ? "amber" : integ.failures > 0 ? "red" : "green";
  const tile = (title, state, big, lines) => `
    <section class="tile ${state}"><h2>${esc(title)}</h2><p class="big">${big}</p>${lines.map((l) => `<p>${l}</p>`).join("")}</section>`;
  const tiles = [
    tile("Protected", p.lastCapture ? "green" : "amber", `${num(p.conversations)} <span>conversations</span>`, [
      `plus ${num(p.subagentConversations)} sub-agent conversations`,
      `${num(p.fileVersions)} saved versions of files Claude edited`,
      `${bytes(p.bytesKept)} kept as exact copies (${bytes(p.bytesOnDisk)} on disk, compressed)`,
      `Searchable now: ${num(p.searchableConversations)} conversations, ${num(p.searchableMessages)} messages`,
      p.lastCapture ? `Last capture: ${esc(ago(p.lastCapture))}` : "Not captured yet",
      ...d.keptAfterDeletion ? [`<b>${num(d.keptAfterDeletion)} conversations are no longer in Claude Code's own folder</b> (it removes old ones after 30 days unless you change <code>cleanupPeriodDays</code>). Archive kept them.`] : []
    ]),
    tile("Integrity", integState, integ ? `${num(integ.ok)} <span>of ${num(integ.records)} verified</span>` : "Not checked yet", integ ? [
      integ.failures > 0 ? `<b>${num(integ.failures)} saved versions do not match their fingerprint.</b> Run <code>archive.mjs verify</code>.` : "Every saved version re-derives to its SHA-256 fingerprint.",
      `Last check: ${esc(ago(integ.at))}`
    ] : ["The daily check runs after the first capture."]),
    ...d.receipts ? [tile(
      "Receipts",
      d.receipts.withReceipt >= d.receipts.versions && d.receipts.versions ? "green" : "amber",
      `${num(d.receipts.withReceipt)} <span>of ${num(d.receipts.versions)} with a receipt</span>`,
      [
        "Each captured version is in this computer's signed capture log, so a share can prove its exact bytes.",
        d.receipts.lastSigned ? `Last signed: ${esc(ago(d.receipts.lastSigned))} (this computer's clock)` : "The first receipts are signed at the next capture.",
        "Share one with <code>/rootz-archive:share</code>; anyone can check it at receipts.rootz.global/verify."
      ]
    )] : [],
    tile("Time span", d.timeSpan.oldest ? "green" : "amber", d.timeSpan.oldest ? `${num(Math.max(1, Math.round(((d.timeSpan.newest ?? d.timeSpan.oldest) - d.timeSpan.oldest) / 864e5)))} <span>days of your work</span>` : "Nothing searchable yet", d.timeSpan.oldest ? [
      `From ${day(d.timeSpan.oldest)} to ${day(d.timeSpan.newest ?? d.timeSpan.oldest)} (oldest to newest searchable conversation)`,
      `${num(d.timeSpan.projects)} projects`
    ] : ["Conversations become searchable after the first capture."]),
    tile("Recall", d.recall ? "green" : "neutral", d.recall ? `${num(d.recall.last7)} <span>times this week</span>` : "Not measured yet", d.recall ? [
      `Your AI read from the archive ${num(d.recall.last30)} times in the last 30 days.`,
      `Counting since ${day(Date.parse(d.recall.since))}. Only the tool name and time are recorded, never what was asked.`
    ] : ["Counting starts the first time your AI searches the archive."]),
    tile("Summaries", d.summaries ? "green" : "neutral", `${num(d.summaries)} <span>written by your AI</span>`, [
      d.summaries ? "Summaries are added to search; they never replace the original conversation." : "Ask Claude: \u201Csummarise my five longest unsummarised sessions\u201D."
    ]),
    tile("Value", "neutral", "Not measured yet", ["We will only show time or cost saved once we can measure it on your own work."])
  ].join("");
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Rootz Archive dashboard</title>
<style>
:root { --bg:#f7f7f5; --card:#fff; --text:#1d1d1b; --muted:#66665f; --border:#e3e3dd; --green:#1f8a4c; --amber:#b26a00; --red:#c0362c; --accent:#5b5bd6; }
@media (prefers-color-scheme: dark) { :root { --bg:#0e0f12; --card:#16181d; --text:#ececec; --muted:#9a9aa3; --border:#262931; --green:#4cc38a; --amber:#f0a73a; --red:#ff6b5e; --accent:#8f8ff0; } }
* { box-sizing: border-box; }
body { margin:0; background:var(--bg); color:var(--text); font:15px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
main { max-width: 1040px; margin: 0 auto; padding: 32px 16px 24px; }
header h1 { font-size: 26px; margin: 0 0 4px; letter-spacing: -.01em; }
header p { margin: 0; color: var(--muted); }
.grid { display:grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap:16px; margin-top:24px; }
.tile { min-width:0; background:var(--card); border:1px solid var(--border); border-top:4px solid var(--border); border-radius:12px; padding:18px 20px; }
.tile.green { border-top-color: var(--green); } .tile.amber { border-top-color: var(--amber); } .tile.red { border-top-color: var(--red); }
.tile h2 { margin:0 0 6px; font-size:13px; text-transform:uppercase; letter-spacing:.08em; color:var(--muted); }
.tile .big { font-size:30px; font-weight:700; margin:0 0 8px; line-height:1.15; overflow-wrap:anywhere; }
.tile .big span { font-size:15px; font-weight:500; color:var(--muted); }
.tile p { margin: 4px 0; color: var(--muted); overflow-wrap:anywhere; }
.tile p.big { color: var(--text); }
.tile.red .big, .tile.red b { color: var(--red); }
code { font: 13px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace; }
p.ask { margin-top: 24px; text-align: center; }
footer { margin-top: 24px; color: var(--muted); font-size: 13px; text-align: center; }
</style></head>
<body><main>
<header><h1>Rootz Archive</h1><p>Your AI conversations, kept on this computer (${esc(d.host)}).</p></header>
<div class="grid">${tiles}</div>
<p class="ask">How is Rootz Archive working for you? Tell us at ${esc(FEEDBACK_ADDRESS)} (copy the address into your browser; this page sends nothing).</p>
<footer>Generated on this computer at ${esc(d.generatedAt.replace("T", " ").slice(0, 16))} UTC \xB7 Rootz Archive ${esc(d.version)} \xB7 nothing sent to Rootz</footer>
</main></body></html>
`;
}
function writeDashboard(html, archiveHome = process.env.ROOTZ_ARCHIVE_HOME || path2.join(os2.homedir(), ".rootz-archive")) {
  fs2.mkdirSync(archiveHome, { recursive: true, mode: 448 });
  const file2 = path2.join(archiveHome, "dashboard.html");
  const tmp = `${file2}.tmp-${process.pid}`;
  fs2.writeFileSync(tmp, html, { mode: 384 });
  fs2.renameSync(tmp, file2);
  return file2;
}

// src/launcher.ts
import * as fs3 from "fs";
import * as os3 from "os";
import * as path3 from "path";
import { pathToFileURL } from "url";
var launcherPath = () => path3.join(process.env.ROOTZ_ARCHIVE_HOME || path3.join(os3.homedir(), ".rootz-archive"), "bin", "archive-free-mcp.mjs");
function launcherSource(serverPath, version) {
  return [
    "#!/usr/bin/env node",
    `// Rootz Archive stable launcher. Written by the rootz-archive plugin (version ${version}) at session start; do not edit.`,
    "// Use it from other AI tools as an MCP stdio server:  node <this file>",
    "import { pathToFileURL } from 'url';",
    `await import(${JSON.stringify(pathToFileURL(serverPath).href)});`,
    ""
  ].join("\n");
}
function refreshLauncher(serverPath, version) {
  if (!fs3.existsSync(serverPath)) return null;
  const file2 = launcherPath();
  const src = launcherSource(serverPath, version);
  try {
    if (fs3.readFileSync(file2, "utf-8") === src) return file2;
  } catch {
  }
  fs3.mkdirSync(path3.dirname(file2), { recursive: true, mode: 448 });
  const tmp = `${file2}.tmp-${process.pid}`;
  fs3.writeFileSync(tmp, src, { mode: 448 });
  fs3.renameSync(tmp, file2);
  return file2;
}

// src/archive-cli.ts
import { fileURLToPath } from "url";
import * as os5 from "os";

// src/sources.ts
import * as fs4 from "fs";
import * as os4 from "os";
import * as path4 from "path";
var SOURCE_KINDS = ["conversation-export", "document", "notes", "backup", "log", "other"];
var NAME_RE = /^[a-z0-9][a-z0-9-]{0,62}$/;
var archiveHomeDir = () => process.env.ROOTZ_ARCHIVE_HOME || path4.join(os4.homedir(), ".rootz-archive");
var sourcesFile = (home2 = archiveHomeDir()) => path4.join(home2, "sources.json");
function globToRegExp(glob) {
  let re = "";
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === "*") {
      if (glob[i + 1] === "*") {
        i++;
        if (glob[i + 1] === "/") {
          i++;
          re += "(?:.*/)?";
        } else re += ".*";
      } else re += "[^/]*";
    } else if (c === "?") re += "[^/]";
    else re += c.replace(/[.+^${}()|[\]\\]/g, "\\$&");
  }
  return new RegExp(`^${re}$`);
}
function matchesGlob(rel, glob) {
  const r = rel.split(path4.sep).join("/");
  const g = glob.replace(/^\.\//, "");
  return g.includes("/") ? globToRegExp(g).test(r) : globToRegExp(g).test(r.split("/").pop() ?? r);
}
var EXCLUDED_DIRS = /* @__PURE__ */ new Set([
  ".ssh",
  ".gnupg",
  ".aws",
  ".azure",
  ".kube",
  ".docker",
  ".password-store",
  "node_modules",
  ".git",
  "Keychains",
  "keychains",
  "Cookies",
  "Local Storage",
  "Session Storage",
  "IndexedDB"
]);
var EXCLUDED_FILES = [
  /^\.env(\..*)?$/i,
  /\.pem$/i,
  /\.key$/i,
  /\.p12$/i,
  /\.pfx$/i,
  /\.jks$/i,
  /\.keystore$/i,
  /\.kdbx?$/i,
  /\.keychain(-db)?$/i,
  /^id_(rsa|dsa|ecdsa|ed25519)(\..*)?$/i,
  /^\.netrc$/i,
  /^\.npmrc$/i,
  /^\.pypirc$/i,
  /^credentials(\.json)?$/i,
  /^Cookies(-journal)?$/,
  /^Login Data(-journal)?$/,
  /^Web Data(-journal)?$/,
  /^cookies\.sqlite$/i,
  /^logins\.json$/i,
  /^key[34]\.db$/i
];
function hardExcludeReason(rel) {
  const parts = rel.split(path4.sep).join("/").split("/");
  for (const d of parts.slice(0, -1)) if (EXCLUDED_DIRS.has(d)) return `folder ${d}`;
  const base = parts[parts.length - 1];
  for (const re of EXCLUDED_FILES) if (re.test(base)) return "credential-like file";
  return null;
}
var inside = (child, parent) => {
  const rel = path4.relative(parent, child);
  return rel === "" || !rel.startsWith("..") && !path4.isAbsolute(rel);
};
var real = (p) => {
  try {
    return fs4.realpathSync(p);
  } catch {
    return path4.resolve(p);
  }
};
function validateSource(s, ctx = {}) {
  const home2 = real(ctx.home ?? os4.homedir());
  const archiveHome = real(ctx.archiveHome ?? archiveHomeDir());
  const claudeDir = real(ctx.claudeDir ?? path4.join(os4.homedir(), ".claude"));
  const e = [];
  if (!s || typeof s !== "object" || Array.isArray(s)) return ["is not an object"];
  const o = s;
  if (typeof o.name !== "string" || !NAME_RE.test(o.name)) e.push("name must be lowercase letters, digits and dashes (1\u201363, starting with a letter or digit)");
  else if (o.name === "claude-code") e.push('name "claude-code" is reserved');
  if (typeof o.kind !== "string" || !SOURCE_KINDS.includes(o.kind)) e.push(`kind must be one of ${SOURCE_KINDS.join(", ")}`);
  for (const k of ["include", "exclude"]) {
    if (o[k] !== void 0 && (!Array.isArray(o[k]) || !o[k].every((x) => typeof x === "string" && x.length > 0 && x.length <= 300))) e.push(`${k} must be a list of patterns`);
  }
  for (const k of ["format", "note"]) if (o[k] !== void 0 && (typeof o[k] !== "string" || o[k].length > 300)) e.push(`${k} must be text (300 characters or fewer)`);
  if (typeof o.root !== "string" || !path4.isAbsolute(o.root)) {
    e.push("root must be an absolute folder path");
    return e;
  }
  let st = null;
  try {
    st = fs4.statSync(o.root);
  } catch {
  }
  if (!st) {
    e.push("root does not exist");
    return e;
  }
  if (!st.isDirectory()) {
    e.push("root is not a folder");
    return e;
  }
  const root = real(o.root);
  if (path4.parse(root).root === root) e.push("root may not be a filesystem root");
  else if (root === home2) e.push("root may not be your whole home folder; choose the folder that holds the material");
  else if (inside(home2, root)) e.push("root may not contain your home folder");
  if (inside(root, archiveHome) || inside(archiveHome, root)) e.push("root may not be inside, or contain, the Rootz Archive folder");
  if (inside(root, claudeDir) || inside(claudeDir, root)) e.push("root may not be inside, or contain, the Claude Code folder (Archive already captures it)");
  return e;
}
function readSources(home2 = archiveHomeDir(), ctx = {}) {
  const file2 = sourcesFile(home2);
  const out2 = { file: file2, exists: fs4.existsSync(file2), valid: [], errors: [] };
  if (!out2.exists) return out2;
  let doc;
  try {
    doc = JSON.parse(fs4.readFileSync(file2, "utf-8"));
  } catch (e) {
    out2.errors.push(`sources.json is not valid JSON: ${e.message}`);
    return out2;
  }
  const list = doc?.sources;
  if (!Array.isArray(list)) {
    out2.errors.push('sources.json must be {"sources": [ ... ]}');
    return out2;
  }
  const seen = /* @__PURE__ */ new Set();
  list.forEach((s, i) => {
    const label = typeof s?.name === "string" ? `"${s.name}"` : `entry ${i + 1}`;
    const errs = validateSource(s, { ...ctx, archiveHome: home2 });
    const name = s?.name;
    if (name && seen.has(name)) errs.push("name is used twice");
    if (name) seen.add(name);
    if (errs.length) out2.errors.push(...errs.map((x) => `${label}: ${x}`));
    else out2.valid.push(s);
  });
  return out2;
}
function takes(decl, rel) {
  if (hardExcludeReason(rel)) return false;
  const inc = decl.include?.length ? decl.include : ["**"];
  if (!inc.some((g) => matchesGlob(rel, g))) return false;
  return !(decl.exclude ?? []).some((g) => matchesGlob(rel, g));
}
function declaredSource(decl) {
  return { name: decl.name, root: decl.root, classify: (rel) => takes(decl, rel) ? decl.kind : null };
}
function declaredSources(home2 = archiveHomeDir()) {
  return readSources(home2).valid.map(declaredSource);
}
function dryRun(decl) {
  const r = { name: decl.name, root: decl.root, kind: decl.kind, files: 0, bytes: 0, excludedByPattern: 0, hardExcluded: [], hardExcludedCount: 0 };
  for (const abs of walkFiles(decl.root)) {
    const rel = path4.relative(decl.root, abs).split(path4.sep).join("/");
    const why = hardExcludeReason(rel);
    if (why) {
      r.hardExcludedCount++;
      if (r.hardExcluded.length < 20) r.hardExcluded.push({ path: rel, reason: why });
      continue;
    }
    if (!takes(decl, rel)) {
      r.excludedByPattern++;
      continue;
    }
    r.files++;
    try {
      r.bytes += fs4.statSync(abs).size;
    } catch {
    }
  }
  return r;
}
function sourceSummaries(vault2, declared) {
  const recs = fs4.existsSync(path4.join(vault2, "manifest.jsonl")) ? readManifest(vault2) : [];
  const by = /* @__PURE__ */ new Map();
  for (const d of declared) by.set(d.name, { name: d.name, declared: true, kind: d.kind, files: 0, versions: 0, bytes: 0, paths: /* @__PURE__ */ new Set() });
  for (const r of recs) {
    if (r.source === "claude-code") continue;
    let s = by.get(r.source);
    if (!s) {
      s = { name: r.source, declared: false, kind: r.kind, files: 0, versions: 0, bytes: 0, paths: /* @__PURE__ */ new Set() };
      by.set(r.source, s);
    }
    s.versions++;
    s.paths.add(r.path);
    s.bytes += r.base ? r.size - r.baseSize : r.size;
  }
  return [...by.values()].map(({ paths, ...s }) => ({ ...s, files: paths.size }));
}
var fmtBytes = (n) => n < 1024 ? `${n} B` : n < 1024 ** 2 ? `${(n / 1024).toFixed(1)} KB` : n < 1024 ** 3 ? `${(n / 1024 ** 2).toFixed(1)} MB` : `${(n / 1024 ** 3).toFixed(2)} GB`;

// src/archive-cli.ts
process.removeAllListeners("warning");
process.on("warning", (w) => {
  if (w.name === "ExperimentalWarning" && /SQLite/i.test(w.message)) return;
  process.stderr.write(`${w.name}: ${w.message}
`);
});
for (const k of ["log", "info", "warn", "debug"]) console[k] = (...a) => console.error(...a);
var out = (line) => process.stdout.write(line + "\n");
var cmd = process.argv[2];
var vault = defaultVaultDir();
var isHook = process.argv.includes("--hook");
function tightenArchiveHome() {
  try {
    tightenPermissions(process.env.ROOTZ_ARCHIVE_HOME || path5.join(os5.homedir(), ".rootz-archive"));
  } catch {
  }
}
if (!process.env.ROOTZ_ARCHIVE_DEBUG) {
  for (const k of ["log", "info", "debug"]) {
    const orig = console[k].bind(console);
    console[k] = (...a) => {
      if (!(typeof a[0] === "string" && /^\[(ArchiveDB|extractSubDirectory)\]/.test(a[0]))) orig(...a);
    };
  }
}
async function capture() {
  tightenArchiveHome();
  const st = readSettings();
  if (st.paused) return { paused: true };
  let declared = [];
  try {
    declared = declaredSources();
  } catch {
  }
  const r = snapshot([claudeCodeSource(void 0, st.excludeProjects), ...declared], vault);
  if (r.errors.includes("another snapshot is running")) return { skipped: true };
  const release = acquireRunLock(vault);
  if (!release) return { skipped: true };
  try {
    return await indexAndVerify(st, r);
  } finally {
    release();
  }
}
async function indexAndVerify(st, r) {
  const archive = await LocalArchive.open(defaultDataDir());
  try {
    const idx = await archive.indexProjects({ excludeProjects: st.excludeProjects });
    const s = archive.search.sync();
    writeHeartbeat(vault, r);
    const vm = (() => {
      try {
        return JSON.parse(fs5.readFileSync(path5.join(vault, "last-verify.json"), "utf-8"));
      } catch {
        return null;
      }
    })();
    if (!vm || Date.now() - Date.parse(vm.at) > 24 * 36e5) writeVerifyMark(vault, verify(vault));
    let receipts = { appended: 0 };
    try {
      receipts = await recordCaptures({ vault, key: deviceKey });
    } catch (e) {
      receipts = { appended: 0, error: e.message };
    }
    return { captured: r.captured, indexed: idx.filesIndexed, messages: idx.totalMessagesIndexed, ranked: s.messagesIndexed, receipts };
  } finally {
    archive.close();
  }
}
function keptLine() {
  try {
    const n = keptAfterDeletion(vault);
    return n ? ` ${n.toLocaleString("en-US")} of them ${n === 1 ? "is" : "are"} gone from Claude Code's own folder (it deletes old ones after 30 days by default); Archive kept ${n === 1 ? "it" : "them"}.` : "";
  } catch {
    return "";
  }
}
function backgroundCapture() {
  const child = spawn(process.execPath, [process.argv[1], "capture", "--hook"], { detached: true, stdio: "ignore" });
  child.unref();
}
var ARCHIVE_CONTEXT = "Rootz Archive keeps this user's own past Claude Code conversations on this computer: their people, companies, deals, decisions, projects, addresses and numbers. When a question touches their own work or the people they work with, search it first with the Rootz Archive search_conversations tool (2-4 distinctive words, e.g. a name or product), before searching the web or asking the user, and read a session with get_full_transcript when a snippet is not enough. Say when an answer comes from the archive and from which date.";
function forClaude() {
  return { hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: ARCHIVE_CONTEXT } };
}
async function main() {
  if (!nodeOk()) {
    const msg = `\u{1F7E0} ${NODE_TOO_OLD_MESSAGE()}`;
    if (cmd === "session-start") out(JSON.stringify({ systemMessage: msg }));
    else process.stderr.write(msg + "\n");
    return;
  }
  switch (cmd) {
    case "accept": {
      if (acceptance()) {
        out(`Rootz Archive licence ${LICENCE_VERSION} is already accepted.`);
        return;
      }
      const a = accept();
      backgroundCapture();
      out(`Rootz Archive licence ${a.version} accepted at ${a.acceptedAt}. Capture has started on this computer.`);
      return;
    }
    case "pause": {
      writeSettings({ ...readSettings(), paused: true });
      out("Rootz Archive capture is PAUSED. Search still works. Resume with /rootz-archive:resume.");
      return;
    }
    case "resume": {
      writeSettings({ ...readSettings(), paused: false });
      out("Rootz Archive capture RESUMED.");
      return;
    }
    case "exclude":
    case "include": {
      const slug = projectSlug(process.argv[3] || process.cwd());
      const st = readSettings();
      const set = new Set(st.excludeProjects);
      if (cmd === "exclude") set.add(slug);
      else set.delete(slug);
      writeSettings({ ...st, excludeProjects: [...set] });
      out(cmd === "exclude" ? `Rootz Archive will no longer capture project ${slug}. Copies already made are kept; delete them yourself if you need them gone (see FORMAT.md).` : `Rootz Archive will capture project ${slug} again.`);
      return;
    }
    case "settings": {
      out(JSON.stringify(readSettings()));
      return;
    }
    case "import-guide": {
      const guide = path5.join(path5.dirname(fileURLToPath(import.meta.url)), "..", "IMPORT.md");
      const rs = readSources();
      out(fs5.existsSync(guide) ? fs5.readFileSync(guide, "utf-8") : `IMPORT.md not found next to the plugin (${guide}).`);
      out(`
---
sources.json path on this computer: ${rs.file} (${rs.exists ? `exists: ${rs.valid.length} valid source(s)${rs.errors.length ? `, ${rs.errors.length} problem(s)` : ""}` : "not created yet"})`);
      out(`Licence accepted: ${acceptance() ? "yes" : "NO: capture will not run until the user types /rootz-archive:accept"}`);
      return;
    }
    case "sources": {
      const rs = readSources();
      if (process.argv[3] === "check") {
        if (!rs.exists) {
          out(`No sources declared. The file would be ${rs.file} (see IMPORT.md).`);
          return;
        }
        const lines2 = [`Checking ${rs.file} (nothing is written):`];
        for (const d of rs.valid) {
          const dr = dryRun(d);
          lines2.push(`  OK  ${d.name} (${d.kind}${d.format ? `, ${d.format}` : ""}): would keep ${dr.files.toLocaleString("en-US")} file(s), ${fmtBytes(dr.bytes)}, from ${d.root}`);
          if (dr.excludedByPattern) lines2.push(`      ${dr.excludedByPattern.toLocaleString("en-US")} file(s) left out by your include/exclude patterns`);
          if (dr.hardExcludedCount) {
            lines2.push(`      ${dr.hardExcludedCount.toLocaleString("en-US")} file(s) ALWAYS left out (credentials and similar):`);
            for (const h of dr.hardExcluded) lines2.push(`        - ${h.path} (${h.reason})`);
            if (dr.hardExcludedCount > dr.hardExcluded.length) lines2.push(`        \u2026 and ${dr.hardExcludedCount - dr.hardExcluded.length} more`);
          }
        }
        for (const e of rs.errors) lines2.push(`  NOT CAPTURED  ${e}`);
        out(lines2.join("\n"));
        process.exitCode = rs.errors.length ? 1 : 0;
        return;
      }
      const sums = sourceSummaries(vault, rs.valid);
      if (!sums.length && !rs.errors.length) {
        out("No sources declared besides Claude Code. To bring in what you already keep, use /rootz-archive:import.");
        return;
      }
      const lines = ["Sources besides Claude Code:"];
      for (const x of sums) lines.push(`  ${x.name} (${x.kind})${x.declared ? "" : " \u2014 no longer declared; the copies already made are kept"}: ${x.files.toLocaleString("en-US")} file(s), ${x.versions.toLocaleString("en-US")} saved version(s), ${fmtBytes(x.bytes)} stored`);
      for (const e of rs.errors) lines.push(`  NOT CAPTURED  ${e}`);
      out(lines.join("\n"));
      return;
    }
  }
  if (cmd === "session-start" && acceptance()) {
    try {
      refreshLauncher(path5.join(path5.dirname(fileURLToPath(import.meta.url)), "server.mjs"), SERVER_VERSION);
    } catch {
    }
  }
  if (!acceptance() && (cmd === "capture" || cmd === "snapshot" || cmd === "session-start" || cmd === "health" || cmd === "dashboard" || cmd === "share" || cmd === "capture-soon")) {
    if (cmd === "session-start") out(JSON.stringify({ systemMessage: `\u{1F7E0} ${notAcceptedMessage()}` }));
    else if (cmd === "health") {
      out(`[NOT STARTED] ${notAcceptedMessage()}`);
      process.exitCode = 3;
    } else if (cmd === "capture" && !isHook || cmd === "dashboard" || cmd === "share") out(notAcceptedMessage());
    return;
  }
  switch (cmd) {
    case "capture-soon": {
      if (readSettings().paused) return;
      try {
        const hb = JSON.parse(fs5.readFileSync(path5.join(vault, "heartbeat.json"), "utf-8"));
        if (Date.now() - Date.parse(hb.at) < 12e4) return;
      } catch {
      }
      backgroundCapture();
      return;
    }
    case "capture": {
      const r = await capture();
      if (!isHook) {
        if (process.argv.includes("--json")) process.stdout.write(JSON.stringify(r) + "\n");
        else out("paused" in r ? "Rootz Archive capture is paused (your choice). Resume with /rootz-archive:resume." : "skipped" in r ? "Rootz Archive: another capture is already running; it will finish on its own." : r.captured ? `Rootz Archive: saved ${r.captured} new or changed file(s) and indexed ${r.indexed} conversation(s) on this computer.` : "Rootz Archive: everything is already up to date on this computer (nothing new to save).");
      }
      return;
    }
    case "snapshot": {
      const st = readSettings();
      if (st.paused) return;
      const r = snapshot([claudeCodeSource(void 0, st.excludeProjects)], vault);
      if (!r.errors.includes("another snapshot is running")) writeHeartbeat(vault, r);
      return;
    }
    case "session-start": {
      if (readSettings().paused) {
        out(JSON.stringify({ systemMessage: "\u23F8 Rootz Archive capture is paused (your choice). Resume with /rootz-archive:resume.", ...forClaude() }));
        return;
      }
      const h = health(vault);
      const firstRun = h.headline.startsWith("Archive has not run yet");
      if (firstRun || h.state !== "green") backgroundCapture();
      const icon = { green: "\u{1F7E2}", amber: "\u{1F7E0}", red: "\u{1F534}" }[h.state];
      const line = firstRun ? '\u{1F7E2} Rootz Archive is setting up: keeping an exact copy of your Claude Code conversations on this computer. Ask Claude "is Rootz Archive working?" anytime.' : `${icon} Rootz Archive (this computer): ${h.headline}${h.state === "green" ? ` \xB7 ${h.details[0] ?? ""}${keptLine()}` : " \u2014 capture restarted."}`;
      let ask = null;
      if (h.state === "green") {
        try {
          ask = feedbackLine(acceptance()?.acceptedAt, h.conversations ?? 0);
        } catch {
        }
      }
      out(JSON.stringify({ systemMessage: ask ? `${line}
\u{1F4AC} ${ask}` : line, ...firstRun ? {} : forClaude() }));
      return;
    }
    case "health": {
      const h = health(vault);
      try {
        const c = receiptCoverage(vault);
        if (c.versions) h.details.push(`${c.withReceipt.toLocaleString("en-US")} of ${c.versions.toLocaleString("en-US")} captured versions have a capture receipt signed by this computer${c.lastSigned ? ` (last signed ${c.lastSigned}, this computer's clock)` : ""}.`);
        const k = keptAfterDeletion(vault);
        if (k) h.details.push(`${k.toLocaleString("en-US")} conversations are no longer in Claude Code's own folder; Archive kept them.`);
        const rs = readSources();
        for (const x of sourceSummaries(vault, rs.valid)) h.details.push(`Imported source ${x.name} (${x.kind})${x.declared ? "" : ", no longer declared"}: ${x.files.toLocaleString("en-US")} file(s), ${x.versions.toLocaleString("en-US")} saved version(s), kept as exact copies.`);
        for (const e of rs.errors) h.details.push(`sources.json problem, not captured: ${e}`);
      } catch {
      }
      out(`[${h.state.toUpperCase()}] ${h.headline}
` + h.details.map((d) => `  ${d}`).join("\n"));
      process.exitCode = h.state === "green" ? 0 : h.state === "amber" ? 3 : 1;
      return;
    }
    case "search": {
      const li = process.argv.indexOf("--limit");
      const limit = li > -1 ? Number(process.argv[li + 1]) || 20 : 20;
      const q = process.argv.slice(3).filter((a, i, all) => a !== "--limit" && all[i - 1] !== "--limit").join(" ");
      const archive = await LocalArchive.open(defaultDataDir());
      try {
        archive.search.sync();
        const hits = q.trim() ? archive.search.search(q, { limit }) : [];
        process.stdout.write(JSON.stringify({ query: q, hits }) + "\n");
      } finally {
        archive.close();
      }
      return;
    }
    case "transcript": {
      const sid = process.argv[3] ?? "";
      const archive = await LocalArchive.open(defaultDataDir());
      try {
        const t = await archive.getTranscript(sid);
        process.stdout.write(JSON.stringify(t ? { sessionId: sid, source: t.source, messages: t.messages } : { sessionId: sid, error: "not found" }) + "\n");
      } finally {
        archive.close();
      }
      return;
    }
    case "dashboard": {
      const home2 = process.env.ROOTZ_ARCHIVE_HOME || path5.join(os5.homedir(), ".rootz-archive");
      const v = vaultTotals(vault);
      const hb = (() => {
        try {
          return JSON.parse(fs5.readFileSync(path5.join(vault, "heartbeat.json"), "utf-8"));
        } catch {
          return null;
        }
      })();
      const vm = (() => {
        try {
          return JSON.parse(fs5.readFileSync(path5.join(vault, "last-verify.json"), "utf-8"));
        } catch {
          return null;
        }
      })();
      const archive = await LocalArchive.open(defaultDataDir());
      let stats, span, summaries;
      try {
        stats = await archive.db.getSearchStats();
        archive.search.sync();
        summaries = archive.search.stats().summaries;
        span = await archive.timeSpan();
      } finally {
        archive.close();
      }
      const file2 = writeDashboard(renderDashboard({
        generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
        host: os5.hostname(),
        version: SERVER_VERSION,
        protected: { ...v, searchableConversations: stats.totalSessions, searchableMessages: stats.totalMessages, lastCapture: hb?.at ?? null },
        integrity: vm ? { ok: vm.ok, records: vm.records, failures: vm.failures, at: vm.at } : null,
        timeSpan: span,
        recall: recallCounts(home2),
        summaries,
        keptAfterDeletion: (() => {
          try {
            return keptAfterDeletion(vault);
          } catch {
            return 0;
          }
        })(),
        receipts: (() => {
          try {
            return receiptCoverage(vault, home2);
          } catch {
            return void 0;
          }
        })()
      }), home2);
      const openIt = !process.argv.includes("--no-open");
      if (openIt) {
        const [c, a] = process.platform === "darwin" ? ["open", [file2]] : process.platform === "win32" ? ["cmd", ["/c", "start", "", file2]] : ["xdg-open", [file2]];
        try {
          spawn(c, a, { detached: true, stdio: "ignore" }).unref();
        } catch {
        }
      }
      out(`Rootz Archive dashboard written on this computer${openIt ? " and opened in your browser" : ""}: ${file2}`);
      return;
    }
    case "share": {
      const which = process.argv.slice(3).find((a) => !a.startsWith("--")) ?? "latest";
      const st = readSettings();
      if (!st.paused) snapshot([claudeCodeSource(void 0, st.excludeProjects)], vault);
      const archive = await LocalArchive.open(defaultDataDir());
      try {
        const r = await shareSession({
          session: which,
          projectSlug: process.argv.includes("--here") ? projectSlug(process.cwd()) : void 0,
          transcript: async (id) => archive.getTranscript(id)
        });
        out(`Rootz Archive made a share with a capture receipt (conversation ${r.sessionId}, ${r.bytes.toLocaleString("en-US")} bytes), on this computer only.
SEND THIS ONE FILE: ${path5.join(r.dir, r.shareFile)}
It holds the readable conversation, the exact conversation file and its receipt (${r.checkpointWhen === "capture" ? "signed by this computer when the conversation was captured" : "signed by this computer now"}). The recipient opens it and checks it at https://receipts.rootz.global/verify (in their browser; nothing is uploaded). The same files, unpacked, are in that folder.
BEFORE YOU SEND IT: the file is the WHOLE transcript, including context you never saw in the chat:
` + r.contains.map((c) => `  - ${c}`).join("\n") + `
  The list, with sizes and first lines, is at the top of conversation.md. Nothing can be removed without breaking the receipt; if any of it should stay private, do not send this share.
` + (r.authority === "none" ? `"Authorized by" will show as unavailable: this device (${r.key.binding === "secure-enclave" ? "Secure Enclave key" : "key stored on this computer"}) is not named on chain by its owner. Companies name their people's devices with Rootz Receipts, so receipts say which organization stands behind them: https://receipts.rootz.global/pilot` : "Authorized by: this device is named on chain by its owner."));
      } finally {
        archive.close();
      }
      return;
    }
    case "verify": {
      const r = verify(vault);
      writeVerifyMark(vault, r);
      out(r.failures.length ? `VERIFY FAILED: ${r.failures.length} of ${r.records}` : `ok: ${r.ok}/${r.records} verified`);
      process.exitCode = r.failures.length ? 1 : 0;
      return;
    }
    default: {
      const usage = `Rootz Archive ${SERVER_VERSION}
usage: archive.mjs accept | pause | resume | exclude [dir] | include [dir] | settings | capture [--json] | snapshot | session-start | health | verify | search <words> [--limit N] | transcript <id> | dashboard [--no-open] | share [<sessionId>|latest] [--here] | sources [check] | import-guide | version
`;
      if (cmd === "version" || cmd === "--version") {
        out(SERVER_VERSION);
        return;
      }
      if (cmd === "help" || cmd === "--help" || cmd === "-h") {
        process.stdout.write(usage);
        return;
      }
      process.stderr.write(usage);
      process.exitCode = 2;
    }
  }
}
main().catch((e) => {
  if (isHook || cmd === "session-start") {
    process.stderr.write(`[archive] ${String(e)}
`);
    process.exitCode = 0;
  } else {
    console.error(e);
    process.exitCode = 1;
  }
});
export {
  ARCHIVE_CONTEXT
};
