---
id: REQ14
guid: e8480b11-fbd2-4e96-9cba-a5eaf55697c0
---

# REQ14 - Registration keeps the consumer's instructions file intact

When `kaal init` or `kaal install` registers a link in the consumer's agent instructions, the text already there stays byte for byte, the registration is one Markdown list item on its own line at the end of the file, and the file keeps its line ending (LF or CRLF, never a mix) and its file mode. An instructions file that does not exist yet is created holding the registration. Registering the same link again changes nothing.
