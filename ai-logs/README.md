# AI Logs

This folder holds the Claude Code session transcripts (`.jsonl`) from building this app — one file per session, each line a JSON record of a message or tool call.

These were cleaned before publication. Automated search-and-replace removed, wherever they appeared:

- API keys, passwords and tokens, including this project's course-specific reporting tokens (`cs124hook_…`, `cs124lesson_…`)
- The contents of any `.env` files
- The local computer's home-folder path and username, in file paths
- Email addresses
- Phone numbers
- Street addresses

Each removed item was replaced with a short `[bracketed placeholder]` saying what was taken out, in place, so every line is still valid JSON. Nothing else in the transcripts was changed.

What this cleaning does **not** cover: other people's names, personal details, text pasted in from elsewhere, and real data used while testing were left as-is and reviewed separately by hand before publishing, since those need human judgment rather than a pattern match.
