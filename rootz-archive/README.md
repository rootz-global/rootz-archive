# Rootz Archive (Claude Code plugin)

Lets Claude search everything you've done with it: every Claude Code conversation, and every file Claude edits, kept as
exact copies on your own computer. Each copy carries a capture receipt signed by your computer, so a conversation you
share can be checked byte for byte. **Free for individual users**, under the [Rootz Archive Use Licence](LICENSE.md). Needs Node.js
22.13+.

## Install
In Claude Code (2.1.275 or later):
```
/plugin install rootz-archive --marketplace rootz-global/rootz-archive
```
On older versions: `claude plugin marketplace add rootz-global/rootz-archive`, then
`claude plugin install rootz-archive@rootz`. Then start a new session and type `/rootz-archive:accept`. Nothing is
captured until you do.

## What this plugin runs, sends and stores
**In short: it runs locally, makes no network connections, and stores everything on your own computer.**

### Runs
- **Hooks (Claude Code):**
  - `SessionStart` prints a one-line status and keeps the stable launcher current.
  - `PreCompact` takes an exact-copy snapshot before Claude compacts.
  - `Stop` (after each reply) starts a background capture, at most once every 2 minutes.
  - `SessionEnd` captures and indexes.
  - Every hook runs `node dist/archive.mjs …`.
  - **Nothing is captured until you type `/rootz-archive:accept`.**
- **MCP server `archive-free`** (`node dist/server.mjs` plus its `dist/chunks/`, stdio; readable, unminified, every file ≤ 256 KiB): 13 tools: search, recall, summaries and
  status. None of them can accept the licence; only you can.
- **Commands:**
  - `/rootz-archive:accept` (the only way to start capture; it runs the plugin's own accept step);
  - `/rootz-archive:archive` (status);
  - `/rootz-archive:dashboard` (writes a local page, `~/.rootz-archive/dashboard.html`, and opens it in your browser);
  - `/rootz-archive:share` (makes a share of this project's latest conversation with a capture receipt: one
    `.share.html` file on your computer that you send yourself; or ask Claude to share any other conversation, through
    the `share_session` tool);
  - `/rootz-archive:pause` and `/rootz-archive:resume`;
  - `/rootz-archive:exclude-project` and `/rootz-archive:include-project` (for the current folder's project);
  - `/rootz-archive:import` (0.9): Claude helps you bring in what you already keep elsewhere. It follows
    [IMPORT.md](IMPORT.md): it asks, looks, shows you a plan, and writes `~/.rootz-archive/sources.json` only after you
    say yes.
- **Background capture:** at session start, if the archive isn't up to date, the plugin starts one capture of its own
  in the background (`node dist/archive.mjs capture`). It copies local files, never runs twice at once, and exits. It
  may finish after the session ends.

### Sends
**Nothing to Rootz.** The bundle contains no network client (a build gate checks this). When your AI calls a search
tool, the result goes to your AI provider as part of your conversation, as with anything else you show your AI.

### Stores (all on your computer)
- `~/.rootz-archive/vault/`: exact, byte-for-byte copies (gzip, named by SHA-256) of `~/.claude/projects/**`
  (transcripts, sub-agent transcripts, tool results, memory), `~/.claude/file-history/**` and `~/.claude/history.jsonl`.
  It never copies settings, credentials or caches. It never deletes anything itself.
  - **Plus, from 0.9, the folders you declared** in `~/.rootz-archive/sources.json`, the same way. A declared folder may
    not be your home folder, a disk root, or contain `~/.claude` or `~/.rootz-archive`.
  - Credential-like files are always left out: `.env*`, keys and certificates, SSH keys, password-manager and browser
    login stores, and `.ssh`, `.gnupg`, `.aws`, `.git`, `node_modules`.
  - Archive only reads declared folders, never changes them.
  - `archive.mjs sources check` shows what would be kept, and writes nothing.
- `~/.rootz-desktop/archives.db` + `search.db` (on Windows `%APPDATA%\.rootz-desktop\`): the searchable index
  (SQLite). This is shared with Rootz Desktop if you install it.
- `~/.rootz-archive/licence-accepted.json`: the licence version you accepted, and when.
- `~/.rootz-archive/sources.json` (0.9, yours): the extra folders you chose to keep. Delete an entry to stop; copies
  already made are kept.
- `~/.rootz-archive/bin/archive-free-mcp.mjs`: a launcher for using the archive from other AI tools.
- `~/.rootz-archive/recall.jsonl`: when your AI read from the archive (tool name and time only, never what it asked),
  for the dashboard's Recall count.
- `~/.rootz-archive/dashboard.html`: the dashboard page, written only when you run `/rootz-archive:dashboard`.
- `~/.rootz-archive/shares/<date>-<id>/`: a share, written only when you ask for one. `<id>.share.html` is the one
  file to send: a readable copy plus the exact conversation file and its receipt inside it. The folder also holds the
  same things unpacked (`<id>.jsonl`, `receipt.json`, `conversation.md`, `HOW-TO-CHECK.txt`). It is sent nowhere; you
  choose whom to send it to.
- `~/.rootz-archive/device-key.json`: this computer's signing key for capture receipts (P-256, 0600), made at the first
  capture (on a Mac with the Rootz Secure Enclave helper, the key stays in the Secure Enclave instead).
- `~/.rootz-archive/receipts/`: this computer's signed capture log (0.8+). Every captured version gets an entry, which
  holds its SHA-256 and size plus salted commitments to its path, host and time; the salts, and which path is which
  entry, stay in this folder. Each capture run that adds entries signs one checkpoint. About 1 KB per captured version.
  `authority.json` (optional, yours): on-chain evidence naming this device, so a share shows "Authorized by: verified".

Formats and deletion: [FORMAT.md](FORMAT.md). Privacy: [PRIVACY.md](PRIVACY.md). Open-source components: [THIRD_PARTY_NOTICES.txt](THIRD_PARTY_NOTICES.txt).
Not affiliated with Anthropic.

## Try it
After `/rootz-archive:accept`, ask Claude:
1. "Is Rootz Archive working?"
2. "Search my archive for what we decided about the login flow."
3. "Show me the full transcript of yesterday's session on the payment bug."

**Trying it without your real history:** point it at a test folder first. Set `ROOTZ_ARCHIVE_HOME`, `ROOTZ_VAULT_DIR`
and `ROOTZ_ARCHIVE_DIR` to empty directories before starting Claude Code; the plugin then reads and writes only there
(your `~/.claude` transcripts are still the source).

## Troubleshooting
- **"NOT archiving yet":** type `/rootz-archive:accept`. Nothing is read or captured before that.
- **"could not start its status check" / "needs Node.js":** run `node --version`. Rootz Archive needs **22.13 or
  newer**; install it from https://nodejs.org (Windows, macOS and Linux installers), then start a new session.
- **Status 🟠 "Not captured for …":** start a new session (capture runs at session start and end), or check
  `/rootz-archive:pause` isn't on.
- **Status 🔴 "do not match their fingerprint":** a saved copy changed on disk. Run
  `node ~/.claude/plugins/cache/rootz/rootz-archive/<version>/dist/archive.mjs verify` to list them, and
  open an issue.
- **Search finds nothing:** new sessions are indexed when a session ends. Ask Claude to run `index_local_sessions` to
  index now.
