---
description: Accept the Rootz Archive use licence and start archiving
---
The user typed /rootz-archive:accept. That is their act of accepting the Rootz Archive Use Licence (LICENSE.md in the plugin folder). The acceptance is recorded when the command below runs, after the user approves it.

First, run this exact command with the Bash tool. Claude Code will ask the user to approve it; don't change it:

```
node "${CLAUDE_PLUGIN_ROOT}/dist/archive.mjs" accept
```

Then use its output as "the output" below.
Tell the user, in two plain sentences, what the output says (accepted, or already accepted). Remind them that they keep their own backups (licence §9). If the output shows an error instead, say so plainly and suggest checking `node --version` (22.13 or newer is needed).
