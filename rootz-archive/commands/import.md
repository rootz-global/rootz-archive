---
description: Bring what you already keep (chat exports, notes, backup folders) into Rootz Archive, with your approval
---
First, run this exact command with the Bash tool. Claude Code will ask the user to approve it; don't change it:

```
node "${CLAUDE_PLUGIN_ROOT}/dist/archive.mjs" import-guide
```

Then use its output as "the output" below.
The output is Rootz Archive's guide for bringing in what this user already keeps, and where things stand on this computer.
Follow it exactly, in order:

1. Ask the user what they already keep and where (chat exports, notes, a docs or backup folder). Then look, reading
   only file names, sizes, dates and a few samples to recognise each format.
2. Flag what must stay out (credentials, keys, other people's private data, anything they call sensitive).
3. Show the plan: for each source, its name, folder, include and exclude patterns, kind, format, and file count and size.
   **Stop and wait for the user's explicit yes.** Don't write anything before it.
4. After the yes, write the entries to the sources.json path shown above, keeping any entries already there. Then run
   `node "${CLAUDE_PLUGIN_ROOT}/dist/archive.mjs" sources check` and show the user its result. If it reports a problem,
   fix the entry (with the user) and check again.
5. Run `node "${CLAUDE_PLUGIN_ROOT}/dist/archive.mjs" capture`, then `node "${CLAUDE_PLUGIN_ROOT}/dist/archive.mjs" health`,
   and tell the user in plain sentences:
   - what was kept from each source;
   - that every version has a receipt that it was captured today;
   - what was left out, and why.

If the licence is not accepted yet, say that nothing is captured until they type /rootz-archive:accept. Don't accept it
for them. Never move, edit or delete the user's files. Say "kept as an exact copy on this computer", never "backed up".
Don't use technical terms like vault, manifest or checkpoint.
