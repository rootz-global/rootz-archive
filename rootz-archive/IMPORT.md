# Bringing what you already keep into Rootz Archive
**Written for an AI assistant** helping its user. Read all of it before you change anything. Rootz Archive 0.9+.
The user starts this with `/rootz-archive:import`. In the commands below, `archive.mjs` means
`node "${CLAUDE_PLUGIN_ROOT}/dist/archive.mjs"`.

## What an archive is, and why it works this way
Rootz Archive keeps **exact copies**: the bytes of each file as they were, never a summary or a cleaned-up version.
A summary is one reading of the record, made by one model at one time. The exact record can be read again, better,
by every later model. So the archive keeps the record and lets readings be made from it.

Four rules follow from that, and you must keep them:
1. **Never change the original.** Archive reads the user's files and copies them. It never moves, edits, renames or
   deletes anything outside `~/.rootz-archive/`.
2. **Append only.** Each version gets one manifest record. Nothing is rewritten. A changed file is a new version; a
   file that only grew is stored as the appended bytes.
3. **Every version is fingerprinted and receipted.** Its SHA-256 is checked daily. Each version gets a capture
   receipt signed by this computer.
   - **Be precise about what the receipt says:** these bytes were **captured into Archive** at that time, by this
     computer's clock.
   - For material the user already had, the receipt does **not** prove when it was originally made or by whom. The
     file's own modification time is kept, as a salted commitment, labelled as the file's claim.
   - In the receipt, an imported version's kind reads "other" and its source reads the name you give it. The kind
     you declare is kept in Archive's own manifest.
4. **Owner first.** Everything stays on the user's computer, owner-only. Nothing is sent anywhere. The user decides
   what goes in.

## What you are doing
The user already keeps things somewhere: backup folders, chat exports (ChatGPT, Claude.ai, Cursor and others),
notes, a docs folder, an old project's logs. You'll:
1. **Find out what they have.** Ask, then look. List candidate folders with file counts, total size, file types and
   date ranges. Open a few samples to recognise the scheme (for example "ChatGPT export: `conversations.json` plus
   attachments"). Don't read further into private content than you need to name the format.
2. **Flag what must not go in:**
   - credentials, keys, `.env` files, password-manager exports, browser profiles and cookies;
   - other people's private data the user isn't entitled to keep;
   - anything the user marks sensitive;
   - very large media they didn't ask for.
   Propose exclusions; don't decide them silently.
3. **Write the plan for the user, and wait for their yes.** For each source, give:
   - the name;
   - the folder;
   - what's included (patterns);
   - what's excluded;
   - the count and size;
   - how it will be classified.
4. **Declare the sources** by adding entries to `~/.rootz-archive/sources.json`. Keep any entries already there:
   ```json
   {"sources": [
     {"name": "chatgpt-export-2026-03", "root": "/path/to/Downloads/chatgpt-export",
      "include": ["conversations.json", "*.json"], "exclude": [], "kind": "conversation-export",
      "format": "chatgpt-export/v1", "note": "ChatGPT data export, March 2026"}
   ]}
   ```
   - `name`: lowercase, digits and dashes; unique; never `claude-code`.
   - `kind`: one of `conversation-export`, `document`, `notes`, `backup`, `log`, `other`.
   - `format`: your best name for the scheme, plus a version if you can tell it. It tells later readers, AI or human,
     how to parse it. Use `unknown` rather than guess.
   - `root`: an absolute path to the folder that holds the material. Archive refuses:
     - the home folder itself, a disk's root, or any folder that contains the home folder;
     - anything inside, or containing, `~/.rootz-archive` or `~/.claude`.
   - `include` / `exclude`: patterns. `*` matches within one folder, `**` across folders, `?` one character. A pattern
     without `/` matches the file name at any depth (`*.json`). No `include` means everything.
   - **Always left out, whatever the patterns say:**
     - `.env*`, `*.pem`, `*.key`, `*.p12`, `*.pfx`, `id_rsa*` and other SSH keys, password-manager files;
     - browser cookie and login stores;
     - `.ssh`, `.gnupg`, `.aws`, `.git` and `node_modules` folders.
     Symbolic links are never followed.
   Then run `archive.mjs sources check`. It validates the file and dry-runs every source:
   - what it would keep;
   - what your patterns leave out;
   - what is always left out.
   It writes nothing. An entry with any problem is never captured. Fix it and check again.
5. **Run a capture** (`archive.mjs capture`). The same code that keeps Claude Code conversations copies these sources:
   - exact bytes, with growth detection;
   - one manifest record per version, with `source` set to the name;
   - one receipt per version.
   Capture runs at every session end too, so the sources stay current.
6. **Check and report.** Run `archive.mjs health` (it has one line per imported source; `archive.mjs sources` lists them
   too). Tell the user:
   - how many versions were added per source, and their size;
   - that every one has a receipt;
   - what you excluded and why.

## Searching what you brought in
Today the search index reads Claude Code conversations. Imported files are **kept and verifiable** from the first
capture; they become **searchable** only when the index reads their format.
- For a known export format (`format` set), say so plainly: "kept now, searchable when Archive reads ChatGPT exports".
- Don't write converted or summarised copies into the vault yourself. A readable copy is a *reading*. If one is made
  later, it's stored as a derived record that points to the original by its SHA-256, and never replaces it.

## Keeping it up to date
A declared source is captured on every capture run, so new files in that folder are kept automatically. To stop, the
user removes the entry; what was already kept stays (Archive never deletes). For a one-off export, suggest a dated
name (`chatgpt-export-2026-03`), so the next export is a new source and not a change to this one.

## What to say, and what not to
- **Say:** "kept as an exact copy on this computer, with a receipt that it was captured on <date>".
- **Don't say** the receipt proves where an old file came from or when it was created. It proves capture, not origin.
- **Don't say** anything is backed up. Archive is a copy on the same computer. The user keeps their own backups.

The storage format is in FORMAT.md. Everything Archive writes is ordinary files in open formats.
