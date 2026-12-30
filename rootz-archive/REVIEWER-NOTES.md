# Notes for directory reviewers

## Policy 1.F ("must not query or extract Claude's memory, chat history or summaries")

**Rootz Archive keeps the user's own record of their own work, for the user, on the user's computer. It never leaves
that computer.** (Rootz's position, 2026-10-09.)

- **It's the user's data, kept for the user, not for us.** The files Rootz Archive copies (`~/.claude/projects`,
  `file-history`, `memory`, `history.jsonl`) are files Claude Code has already written to **the user's own disk**,
  containing **the user's own sessions**. Rootz Archive keeps an exact copy of them, so the user's record survives
  Claude Code's default 30-day cleanup.
- **Nothing is extracted from the user's machine.** There's no network code (a build gate enforces it; see
  PRIVACY.md), no telemetry and no account. Rootz receives nothing.
- **Nothing happens without the user's explicit act.** Capture starts only after the user runs
  `/rootz-archive:accept`. The user can pause it, exclude projects, or delete everything at any time (README, FORMAT.md).
- **It's the user's choice to keep a record of their own work.** Preventing a user from recording their own sessions
  isn't in the user's interest. It's the same principle as keeping one's own notes, email or files.
- **Reading, when it happens, is the user's own AI reading the user's own archive, at the user's request**, through the
  declared MCP server, inside the user's own session. Every answer is labelled "Source: Rootz Archive · this computer".

## Other expected questions
- **Background capture process:** at session start, if the archive isn't up to date, the plugin starts one detached
  capture of its own (`node dist/archive.mjs capture`). It copies local files, takes a lock so only one runs at a time,
  and exits. It may finish after the session ends. It never starts another program and makes no network connections.
- **`/rootz-archive:dashboard`** (user-typed only; Claude runs the one command through the Bash tool, and the user approves it): writes a self-contained
  `~/.rootz-archive/dashboard.html` (0600; no scripts, no external fonts, images or links) from local counts, then asks the
  OS to open it (`open` / `start` / `xdg-open`). Its Recall tile reads `~/.rootz-archive/recall.jsonl`, which the MCP
  server appends to on each archive-reading tool call: tool name and time only, never arguments or results.
- **Share with receipt** (`/rootz-archive:share`, user-typed; Claude runs the one command and the user approves it; and the `share_session` tool,
  annotated as a write): writes a folder under `~/.rootz-archive/shares/` (0700/0600) with the exact conversation file,
  a capture receipt in the open Rootz Receipts format, a readable copy and instructions. **It sends nothing**; the
  recipient checks the receipt in their browser at receipts.rootz.global/verify, which also uploads nothing. The device
  key is a local P-256 key (0600) or, where available, a Secure Enclave key; it is never a wallet key.
- **Shared database with Rootz Desktop:** `~/.rootz-desktop/archives.db` is the same file Rootz Desktop uses, by design,
  so a user who later installs Desktop keeps one archive. SQLite WAL mode allows both to use it safely.
- **The launcher file** (`~/.rootz-archive/bin/archive-free-mcp.mjs`) lets the user's other AI tools search the same
  archive. Uninstalling leaves the user's data and this launcher in place on purpose (data is never deleted for the
  user); README and FORMAT.md give the removal steps.
- **Secrets pasted into conversations** are copied as they are, because the archive is an exact record. The README and
  PRIVACY.md tell the user this, and how to delete a copy.

## Slash commands (0.9)
No command pre-approves a tool (`allowed-tools` is not used) and none runs inline shell. Each one tells Claude to run
one exact command, `node "${CLAUDE_PLUGIN_ROOT}/dist/archive.mjs" <subcommand>`, through the Bash tool, so the user
approves it in Claude Code's normal permission prompt.

## Automatic findings we believe are false positives (0.8.1 scan)
- **"Code the directory may not be able to read" (a dist chunk holding `src/archive/database.ts`).** The base64 there
  is data, not code. The search database stores each indexed conversation gzip-compressed and base64-encoded
  (`zlib.gzipSync(...).toString("base64")` when indexing; `Buffer.from(content, "base64")` then gunzip when reading).
  Nothing decoded is ever run. The file is plain UTF-8 JavaScript.
- **"Uses a credential from the user's machine" (MCP_FORWARDS_CREDENTIAL_ENV).** No user credential is read or sent:
  - Two of the flagged chunks are third-party libraries bundled by the MCP SDK: `fast-uri` (it parses the
    `user:password@` part of URIs) and `ajv` (JSON-schema validation). Neither reads anything from the machine.
  - The third reads Archive's own settings: `ROOTZ_ARCHIVE_HOME` and `ROOTZ_VAULT_DIR` (folders), and
    `ROOTZ_ARCHIVE_SE_HELPER` / `ROOTZ_SE_HELPER` (the path of the optional Secure Enclave helper). Its own device
    signing key is created by Archive for capture receipts (a P-256 key at `~/.rootz-archive/device-key.json`, 0600,
    or a Secure Enclave key), and never leaves the computer.
  - The plugin makes no network connections at all (an offline build gate fails on any network code), and its local
    MCP server has no `env` entries.
