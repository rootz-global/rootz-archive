---
description: Open your Rootz Archive dashboard (a page on this computer)
---
First, run this exact command with the Bash tool. Claude Code will ask the user to approve it; don't change it:

```
node "${CLAUDE_PLUGIN_ROOT}/dist/archive.mjs" dashboard
```

Then use its output as "the output" below.
Tell the user in one or two plain sentences what the output says: where the dashboard file is, and that it opened
in their browser (or the exact message if it is not archiving yet). Mention it is a local page: generated on this
computer, nothing sent to Rootz. Do not mention technical terms like vault, manifest, MCP, or SQLite.
